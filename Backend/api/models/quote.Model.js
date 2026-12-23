// const defaultDemoItems = [
//   {
//     id: 1,
//     sku: "FT1716MFP10MWHV",
//     product_name: "Tees By Fastrack White Wayfarer",
//     category: "Eyeglasses",
//     price: 420,
//     quantity: 1,
//     stock: 10,
//     image: "tees_image",
//     material: "TR90",
//     height: "54",
//     width: "36",
//     temple_length: "142",
//     color: "White"
//   },
//   {
//     id: 2,
//     sku: "RB5228-2000",
//     product_name: "Ray-Ban RX5228",
//     category: "Eyeglasses",
//     price: 8500,
//     quantity: 1,
//     stock: 15,
//     image: "RayBan_image",
//     material: "Acetate",
//     height: "53",
//     width: "17",
//     temple_length: "140",
//     color: "Black"
//   }
// ];

// //Array of quotes separated by user_id (cashier) and customer_id
// const quotes = [
//   {
//     quote_id: 1,
//     user_id: 1,      //(aniruddha)
//     customer_id: 1,  // Customer 1
//     status: 1,       // 1 = Active/Draft, 0 = Completed
//     items: defaultDemoItems.map((item) => ({ ...item }))
//   }
// ];

// module.exports = {
//   quotes,
//   defaultDemoItems
// };




const pool = require("../config/db");
const { createCart, getCart } = require("../controllers/quote.controller");

//get active quote with corresponding customer_id and user_id
const findActiveQuote = async (userId, customerId) => {
  const [rows] = await pool.query(
    `select * from quote
     where user_id = ? and customer_id = ? and status = 1
     order by quote_id desc limit 1`,
    [userId, customerId]
  );
  return rows[0] || null;
}

//create new active row
const createQuote = async ({ userId, customerId, quoteNo, createdBy }) => {
  const [result] = await pool.query(
    `insert into quote (user_id, customer_id, quote_no, status, created_by, updated_by)
     values (?, ?, ?, 1, ?, ?)`,
    [userId, customerId, quoteNo, createdBy, createdBy]   //one for createdBy and one for updatedBy(initially both are same)
  );
  return getQuoteById(result.insertId);
};

//fetch quote by quote_id
const getQuoteById = async (quoteId) => {
  const [rows] = await pool.query(
    "select * from quote where quote_id = ? and status = 1",
    [quoteId]
  );
  return rows[0] || null;
};


//fetch all items in quote joined with product details from catalogue table
const getQuoteItems = async (quoteId) => {
  const [rows] = await pool.query(
    `select 
       qi.quote_item_id,
       qi.quote_id,
       qi.product_id,
       qi.quantity,
       qi.price,
       c.sku,
       c.product_name,
       c.category,
       c.stock,
       c.image,
       c.material,
       c.height,
       c.width,
       c.temple_length,
       c.color
     from quote_items qi
     inner join catalogue c ON qi.product_id = c.product_id
     where qi.quote_id = ? AND qi.status = 1
     order by qi.quote_item_id ASC`,
    [quoteId]
  );
  return rows;
};


//find a specific item row by quote_item_id   (helper function)
const getQuoteItemById = async (quoteId, quoteItemId) => {
  const [rows] = await pool.query(
    "select * from quote_items where quote_id = ? AND quote_item_id = ? AND status = 1",
    [quoteId, quoteItemId]
  );
  return rows[0] || null;
};

//Add product to quote_items (increments quantity if product_id already exists in quote)
const addOrIncrementQuoteItem = async ({ quoteId, productId, quantity, price, createdBy }) => {
  const [existing] = await pool.query(
    "SELECT quote_id, product_id, quantity, quote_item_id  FROM quote_items WHERE quote_id = ? AND product_id = ? AND status = 1 LIMIT 1",
    [quoteId, productId]
  );

  if (existing.length > 0) {
    //existing[0]
    const existingProduct=existing[0];
    const newQty = existingProduct.quantity + Number(quantity);
    await pool.query(
      "UPDATE quote_items SET quantity = ?, updated_by = ? WHERE quote_item_id = ?",
      [newQty, createdBy, existingProduct.quote_item_id]
    );
    return existingProduct.quote_item_id;
  }

  const [result] = await pool.query(
    `INSERT INTO quote_items (quote_id, product_id, quantity, price, status, created_by, updated_by)
     VALUES (?, ?, ?, ?, 1, ?, ?)`,
    [quoteId, productId, Number(quantity), price, createdBy, createdBy]
  );
  return result.insertId;
};

//Update item quantity (deletes if quantity <= 0)
const updateQuoteItemQuantity = async ({ quoteId, quoteItemId, quantity, updatedBy }) => {
  if (Number(quantity) <= 0) {
    return deleteQuoteItem({ quoteId, quoteItemId, updatedBy });
  }
  const [result] = await pool.query(
    "UPDATE quote_items SET quantity = ?, updated_by = ? WHERE quote_id = ? AND quote_item_id = ? AND status = 1",
    [Number(quantity), updatedBy, quoteId, quoteItemId]
  );
  return result.affectedRows > 0;
};

//delete a single item row by quote_item_id
const deleteQuoteItem = async ({ quoteId, quoteItemId, updatedBy }) => {
  const [result] = await pool.query(
    "UPDATE quote_items SET status = 0, updated_by = ? WHERE quote_id = ? AND quote_item_id = ? AND status = 1",
    [updatedBy, quoteId, quoteItemId]
  );
  return result.affectedRows > 0;
};

//Clear all items in a quote
const clearQuoteItems = async ({ quoteId, updatedBy }) => {
  await pool.query(
    "UPDATE quote_items SET status = 0, updated_by = ? WHERE quote_id = ? AND status = 1",
    [updatedBy, quoteId]
  );
};

//Duplicate an existing item row as a new row with its own quote_item_id
const duplicateQuoteItem = async ({ quoteId, quoteItemId, createdBy }) => {
  const item = await getQuoteItemById(quoteId, quoteItemId);
  if (!item) return null;

  const [result] = await pool.query(
    `INSERT INTO quote_items (quote_id, product_id, quantity, price, status, created_by, updated_by)
     VALUES (?, ?, ?, ?, 1, ?, ?)`,
    [quoteId, item.product_id, item.quantity, item.price, createdBy, createdBy]
  );
  return result.insertId;
};


module.exports = { findActiveQuote, createQuote, getQuoteById, getQuoteItems,
  getQuoteItemById, 
  addOrIncrementQuoteItem, 
  updateQuoteItemQuantity,
  deleteQuoteItem,
  clearQuoteItems,
  duplicateQuoteItem,
  createCart,
  getCart
 };
