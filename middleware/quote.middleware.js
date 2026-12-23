const errorData = require("../static-data/errorMessage.json");
const ProductModel = require("../models/product.Model");
const QuoteModel = require("../models/quote.Model");
const CustomerModel = require("../models/customer.Model"); 

const validateAddToCart = async (req, res, next) => {
  try {
    const userId = req.user.user_id;
    const quoteId = Number(req.params.id);
    const productId = Number(req.body?.product_id);
    const quantity = Number(req.body?.quantity ?? 1); //defaults to 1 if omittedb 
    //validate format of quoteId, product_id, and quantity
    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid quote_id is required"
      });
    }
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: errorData.INVALID_PRODUCT_ID || "Valid product_id is required"
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }
    //run quote & product lookups in parallel(saves DB round-trip time)
    const [quote, product] = await Promise.all([
      QuoteModel.getQuoteById(quoteId),
      ProductModel.getProductById(productId)
    ]);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: errorData.PRODUCT_NOT_FOUND || "Product not found"
      });
    }

    //attach verified objects to req so the controller doesn't query again
    req.quote = quote;
    req.product = product;
    next();
  } catch (error) {
    console.error("validateAddToCart error:", error);
    return res.status(500).json(errorData);
  }
};



const validateQuoteOwnership = async (req, res, next) => {
  try {
    const userId = req.user.user_id;
    const quoteId = Number(req.params.id);

    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid quote_id is required"
      });
    }

    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    req.quote = quote; // Available in getCart, clearCart, updateQuantity, etc
    next();
  } catch (error) {
    console.error("validateQuoteOwnership error:", error);
    return res.status(500).json(errorData);
  }
};




const validateCustomer = async (req, res, next) => {
  try {
    const customerId = Number(req.params.customerId);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid customer_id is required"
      });
    }

    const customer = await CustomerModel.getCustomerById(customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    req.customer = customer; // Available in getCart without querying again!
    next();
  } catch (error) {
    console.error("validateCustomer error:", error);
    return res.status(500).json(errorData);
  }
};


const validateUpdateQuantity = async (req, res, next) => {
  try {
    const quoteItemId = Number(req.params.itemId);
    const { action } = req.body || {};

    //validate URL param and body action
    if (!Number.isInteger(quoteItemId) || quoteItemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid itemId is required"
      });
    }

    if (action !== "increment" && action !== "decrement") {
      return res.status(400).json({
        success: false,
        message: "action must be 'increment' or 'decrement'"
      });
    }

    //verify item exists in this quote and attach it to req
    const existingItem = await QuoteModel.getQuoteItemById(req.quote.quote_id, quoteItemId);
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in this quote"
      });
    }

    req.existingItem = existingItem;
    next();
  } catch (error) {
    console.error("validateUpdateQuantity error:", error);
    return res.status(500).json(errorData);
  }
};



const validateQuoteItemId = async (req, res, next) => {
  try {
    const quoteItemId = Number(req.params.itemId);

    if (!Number.isInteger(quoteItemId) || quoteItemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid itemId is required"
      });
    }

    const existingItem = await QuoteModel.getQuoteItemById(req.quote.quote_id, quoteItemId);
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in this quote"
      });
    }

    req.existingItem = existingItem; //available in both removeItem and duplicateItems
    next();
  } catch (error) {
    console.error("validateQuoteItemId error:", error);
    return res.status(500).json(errorData);
  }
};




module.exports = { validateAddToCart, validateQuoteOwnership, validateCustomer, validateUpdateQuantity, validateQuoteItemId};
