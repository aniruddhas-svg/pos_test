const pool = require("../config/db");
const calculateBillSummary=require("../utils/billHelper")


//convert an active draft quote into a completed order inside a transaction
const completeQuoteToOrder = async ({
  quote,
  items,
  store, 
  paymentMethod,
  comment,
  subtotal,
  gst_amount,
  totalPrice,
  createdBy
}) => {
  //grab a dedicated connection from the pool for the transaction
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    //calculate total item count (sum of quantities)
    const totalItems = items.reduce((sum, item) => sum + Number(item.quantity), 0);

    //generate a unique order number
    const orderNo = `ORD-${Date.now()}`;

    //insert order header into orders (reusing quote.quote_no as order_no)
    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        order_no,
        quote_id,
        user_id,
        customer_id,
        store,
        total_items,
        subtotal,
        gst_amount,
        payment_method,
        comment,
        total_price,
        order_status,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Completed', ?)`,
      [
        orderNo,
        quote.quote_id,
        quote.user_id,
        quote.customer_id,
        store,
        totalItems,
        subtotal,
        gst_amount,
        paymentMethod,
        comment || null,
        totalPrice,
        createdBy
      ]
    );

    const newOrderId = orderResult.insertId;        //.insertId to get orderId generated due to auto increment

    //orepare bulk values for order_items (with product name & price snapshots)  //looping insert queries for each order item row will take time
    const orderItemValues = items.map((item) => [
      newOrderId,
      item.product_id,
      item.product_name || item.name, //snapshot of product name
      Number(item.quantity),
      Number(item.price),
      Number(item.price) * Number(item.quantity), //subtotal
      createdBy
    ]);

    //bulk insert all items into order_items in a single query 
    await connection.query(
      `INSERT INTO order_items (
        order_id,
        product_id,
        product_name,
        quantity,
        price,
        subtotal,
        created_by
      ) VALUES ?`,
      [orderItemValues]
    );

    //close/archive the original draft quote so it no longer appears in drafts
    await connection.query(
      "UPDATE quote SET status = 0, updated_by = ? WHERE quote_id = ?",
      [createdBy, quote.quote_id]
    );
    //making status in quote_items table 0 too.
    await connection.query(
      "UPDATE quote_items SET status = 0, updated_by = ? WHERE quote_id = ? AND status = 1",
      [createdBy, quote.quote_id]
    );

    //commit all 3 changes permanently
    await connection.commit();

    //fetch and return the newly created order + its line items
    const [orderRows] = await pool.query(
      "SELECT * FROM orders WHERE order_id = ?",
      [newOrderId]
    );
    const [savedItems] = await pool.query(
      "SELECT * FROM order_items WHERE order_id = ? AND status = 1",
      [newOrderId]
    );

    return {
      ...orderRows[0],
      items: savedItems
    };
  } catch (error) {
    //undo everything (orders insert, order_items insert, quote update) if any step fails
    await connection.rollback();
    throw error;
  } finally {
    //release the dedicated connection back to the pool
    connection.release();
  }
};



// Add this function to models/order.Model.js
const getPaginatedOrders = async ({ userId, status = "all", limit = 8, offset = 0 }) => {
  const normalizedStatus = status.toLowerCase();

  //subquery for active Drafts (from quote + quote_items + customers)
  const draftSelect = `
    SELECT
      q.quote_id AS id,
      q.quote_no AS order_no,
      q.customer_id,
      CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
      'Vashi Store' AS store,
      COALESCE(SUM(qi.quantity), 0) AS total_items,
      ROUND(COALESCE(SUM(qi.quantity * qi.price), 0) * 1.18) AS total_price,
      'Draft' AS order_status,
      q.created_on as created_at
    FROM quote q
    LEFT JOIN customers c ON q.customer_id = c.customer_id
    LEFT JOIN quote_items qi ON q.quote_id = qi.quote_id AND qi.status = 1
    WHERE q.user_id = ? AND q.status = 1
    GROUP BY q.quote_id, q.quote_no, q.customer_id, c.first_name, c.last_name, q.created_on
  `;

  //subquery for Completed / Cancelled orders (from orders + customers)
  const ordersSelect = `
    SELECT
      o.order_id AS id,
      o.order_no,
      o.customer_id,
      CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
      o.store,
      o.total_items,
      o.total_price,
      o.order_status,
      o.created_at
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.customer_id
    WHERE o.user_id = ?
  `;

  //switching based on the 4 filter tabs, counting totalItems, and slicing LIMIT/OFFSET
  let baseQuery = "";
  let queryParams = [];

  //switch SQL query based on the active filter tab
  if (normalizedStatus === "drafts" || normalizedStatus === "draft") {
    baseQuery = draftSelect;
    queryParams = [userId];
  } else if (normalizedStatus === "completed") {
    baseQuery = `${ordersSelect} AND o.order_status = 'Completed'`;
    queryParams = [userId];
  } else if (normalizedStatus === "cancelled") {
    baseQuery = `${ordersSelect} AND o.order_status = 'Cancelled'`;
    queryParams = [userId];
  } else {
    // 'all' tab: combine active Drafts + Completed/Cancelled orders
    baseQuery = `${draftSelect} UNION ALL ${ordersSelect}`;
    queryParams = [userId, userId];
  }

  //count total matching rows before slicing
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM (${baseQuery}) AS combined_orders`,
    queryParams
  );
  const totalItems = countRows[0].total;

  //fetch the paginated slice sorted newest first  (since latest order should be showed first)
  const [rows] = await pool.query(
    `SELECT * FROM (${baseQuery}) AS combined_orders ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...queryParams, Number(limit), Number(offset)]
  );

  return {
    orders: rows,
    totalItems
  };
};





// Fetch a single order header + its line items by order_id
const getOrderById = async (orderId) => {
  const [orderRows, itemRows] = await Promise.all([
    pool.query(
      `SELECT
        o.*,
        CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.customer_id
      WHERE o.order_id = ?`,
      [orderId]
    ),
    pool.query(
      "SELECT * FROM order_items WHERE order_id = ? AND status = 1",
      [orderId]
    )
  ]);

  const order = orderRows[0][0];
  if (!order) return null;

  return {
    ...order,
    items: itemRows[0]
  };
};

module.exports = {
  completeQuoteToOrder,
  getPaginatedOrders,
  getOrderById
};
