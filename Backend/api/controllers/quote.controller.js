// const resetData=require("../static-data/resetDemo.json");
// const duplicateData=require("../static-data/duplicateItem.json");
// const clearCart=require("../static-data/clearCart.json");
const errorData=require("../static-data/errorMessage.json");
const products=require("../models/product.Model");
const pool = require("../config/db");
const customers = require("../static-data/getAllCustomer.json").customerData;


const cartData=require("../models/quote.Model")

// POST /api/quote
const createCart = async (req, res) => {
  try {
    const { customer_id } = req.body;
    const user_id = req.user.user_id;

    // Validate customer_id
    if (!Number.isInteger(Number(customer_id)) || Number(customer_id) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid customer_id is required"
      });
    }

    // Check whether customer exists
    const customer = customers.find(
      (item) => item.id === Number(customer_id)
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    // Insert cart into MySQL
    const [result] = await pool.query(
      "INSERT INTO quotes (user_id, customer_id) VALUES (?, ?)",
      [user_id, Number(customer_id)]
    );

    return res.status(201).json({
      success: true,
      message: "Cart created successfully",
      user_id,
      customer_id: Number(customer_id),
      quote_id: result.insertId
    });

  } catch (error) {
    console.error("createCart error:", error);
    return res.status(500).json(errorData);
  }
};


// GET /api/quote/active
const getCart = async (req, res) => {
  try {
    // Get logged-in user's ID from JWT
    const user_id = req.user.user_id;

    // Find the latest active quote belonging to this user
    const [quotes] = await pool.query(
      `SELECT * FROM quotes
       WHERE user_id = ? AND status = 'active'
       ORDER BY quote_id DESC
       LIMIT 1`,
      [user_id]
    );

    // Check whether an active quote exists
    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active cart found"
      });
    }

    const quote = quotes[0];

    // Fetch cart items from MySQL
    const [items] = await pool.query(
      "SELECT * FROM quote_items WHERE quote_id = ?",
      [quote.quote_id]
    );

    // Combine database items with product details
    const cartItems = items.map((item) => {
      const productDetails = products.find(
        (p) => p.id === item.product_id
      );

      return {
        ...productDetails,
        quantity: item.quantity,
        price: Number(item.price)
      };
    });

    // Calculate total price
    const total_price = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      quote_id: quote.quote_id,
      user_id: quote.user_id,
      customer_id: quote.customer_id,
      total_price,
      cartItems
    });

  } catch (error) {
    console.error("getCart error:", error);
    return res.status(500).json(errorData);
  }
};


//POST /api/quote/:id/items

const addProductToCart = async (req, res) => {
  try {
    const quoteId = Number(req.params.id);
    const { product_id, quantity = 1 } = req.body;

    // Validate product ID and quantity
    if (
      !Number.isInteger(Number(product_id)) ||
      Number(product_id) <= 0 ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid product_id and quantity are required"
      });
    }

    // Check whether quote exists in MySQL
    const [quotes] = await pool.query(
      "SELECT * FROM quotes WHERE quote_id = ?",
      [quoteId]
    );

    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Quote not found"
      });
    }

    // Find product in existing JavaScript product model
    const product = products.find(
      (p) => p.id === Number(product_id)
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Check whether product already exists in this quote
    const [existingItems] = await pool.query(
      `SELECT * FROM quote_items
       WHERE quote_id = ? AND product_id = ?`,
      [quoteId, Number(product_id)]
    );

    if (existingItems.length > 0) {
      // Update existing product quantity
      await pool.query(
        `UPDATE quote_items
         SET quantity = quantity + ?
         WHERE quote_id = ? AND product_id = ?`,
        [Number(quantity), quoteId, Number(product_id)]
      );
    } else {
      // Insert new product into MySQL
      await pool.query(
        `INSERT INTO quote_items
         (quote_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [quoteId, Number(product_id), Number(quantity), product.price]
      );
    }

    // Fetch updated cart items
    const [items] = await pool.query(
      "SELECT * FROM quote_items WHERE quote_id = ?",
      [quoteId]
    );

    // Combine database records with existing product details
    const cartItems = items.map((item) => {
      const productDetails = products.find(
        (p) => p.id === item.product_id
      );

      return {
        ...productDetails,
        quantity: item.quantity,
        price: Number(item.price)
      };
    });

    // Calculate total price
    const total_price = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Product added successfully",
      quote_id: quoteId,
      customer_id: quotes[0].customer_id,
      total_price,
      cartItems
    });

  } catch (error) {
    console.error("addProductToCart error:", error);
    return res.status(500).json(errorData);
  }
};


const updateQuantity = async (req, res) => {
  try {
    const quoteId = Number(req.params.id);
    const productId = Number(req.params.itemId);
    const { quantity } = req.body;

    console.log("QUOTE ID:", quoteId);
    console.log("PRODUCT ID:", productId);
    console.log("REQUEST BODY:", req.body);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid quantity is required"
      });
    }

    const [quotes] = await pool.query(
      "SELECT * FROM quotes WHERE quote_id = ?",
      [quoteId]
    );

    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Quote not found"
      });
    }

    const [items] = await pool.query(
      `SELECT * FROM quote_items
       WHERE quote_id = ? AND product_id = ?`,
      [quoteId, productId]
    );

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    await pool.query(
      `UPDATE quote_items
       SET quantity = ?
       WHERE quote_id = ? AND product_id = ?`,
      [quantity, quoteId, productId]
    );

    const product = products.find(
      (item) => item.id === productId
    );

    return res.status(200).json({
      success: true,
      message: "Quantity updated successfully",
      data: {
        product_id: productId,
        sku: product.sku,
        current_quantity: quantity
      }
    });

  } catch (error) {
    console.error("updateQuantity error:", error);

    return res.status(500).json(errorData);
  }
};


// DELETE /api/quote/:id/items
const clearCart = async (req, res) => {
try {
  const quoteId = Number(req.params.id);

  // Check whether quote exists in MySQL
  const [quotes] = await pool.query(
    "SELECT * FROM quotes WHERE quote_id = ?",
    [quoteId]
  );

  if (quotes.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Quote not found"
    });
  }

  // Delete all items belonging to this quote
  await pool.query(
    "DELETE FROM quote_items WHERE quote_id = ?",
    [quoteId]
  );

  return res.status(200).json({
    success: true,
    message: "Cart cleared successfully",
    quote_id: quoteId,
    total_price: 0,
    cartItems: []
  });

} catch (error) {
  console.error("clearCart error:", error);
  return res.status(500).json(errorData);
}
};

 

//POST /api/quote/:id/items/:itemId/duplicate

const duplicateItem = async (req, res) => {
  try {
    const quoteId = Number(req.params.id);
    const productId = Number(req.params.itemId);
    const userId = req.user.user_id;

    // Verify quote belongs to logged-in user
    const [quotes] = await pool.query(
      `SELECT * FROM quotes
       WHERE quote_id = ? AND user_id = ? AND status = 'active'`,
      [quoteId, userId]
    );

    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Quote not found"
      });
    }

    // Find product in MySQL cart
    const [items] = await pool.query(
      `SELECT * FROM quote_items
       WHERE quote_id = ? AND product_id = ?
       LIMIT 1`,
      [quoteId, productId]
    );

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    const originalItem = items[0];

    // Duplicate the existing quantity
    const newQuantity = originalItem.quantity * 2;

    await pool.query(
      `UPDATE quote_items
       SET quantity = ?
       WHERE quote_item_id = ?`,
      [newQuantity, originalItem.quote_item_id]
    );

    const product = products.find(
      (item) => item.id === productId
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product details not found"
      });
    }

    const [cartItems] = await pool.query(
      `SELECT * FROM quote_items WHERE quote_id = ?`,
      [quoteId]
    );

    const formattedItems = cartItems.map((item) => {
      const productDetails = products.find(
        (product) => product.id === item.product_id
      );

      return {
        ...productDetails,
        quantity: item.quantity
      };
    });

    const total_price = formattedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Item duplicated successfully",
      quote_id: quoteId,
      total_price,
      cartItems: formattedItems
    });

  } catch (error) {
    console.error("duplicateItem error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to duplicate item"
    });
  }
};


//DELETE /api/quote/:id/items/:itemId

const removeItem = async (req, res) => {
  try {

    console.log("REMOVE ITEM API CALLED");
    console.log("Quote ID:", req.params.id);
    console.log("Product ID:", req.params.itemId);

    const quoteId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    // Check whether the quote exists
    const [quotes] = await pool.query(
      "SELECT * FROM quotes WHERE quote_id = ?",
      [quoteId]
    );

    if (quotes.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Quote not found"
      });
    }

    // Check whether the product exists in this cart
    // Check whether the product exists in this cart
    const [items] = await pool.query(
      `SELECT * FROM quote_items
      WHERE quote_id = ? AND product_id = ?`,
      [quoteId, itemId]
    );

    console.log("DATABASE ITEMS FOUND:", items);

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    // Delete the product from MySQL
    await pool.query(
      `DELETE FROM quote_items
       WHERE quote_id = ? AND product_id = ?`,
      [quoteId, itemId]
    );

    // Fetch remaining cart items
    const [remainingItems] = await pool.query(
      "SELECT * FROM quote_items WHERE quote_id = ?",
      [quoteId]
    );

    // Attach product details
    const cartItems = remainingItems.map((item) => {
      const productDetails = products.find(
        (product) => product.id === item.product_id
      );

      return {
        ...productDetails,
        quantity: item.quantity,
        price: Number(item.price)
      };
    });

    // Calculate updated total
    const total_price = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Item removed successfully",
      quote_id: quoteId,
      total_price,
      cartItems
    });

  } catch (error) {
    console.error("removeItem error:", error);
    return res.status(500).json(errorData);
  }
};



module.exports = {
  createCart,
  getCart,
  addProductToCart,
  updateQuantity,
  clearCart,
  duplicateItem,
  removeItem
};
