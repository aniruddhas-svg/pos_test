const QuoteModel = require("../models/quote.Model");
const errorData = require("../static-data/errorMessage.json");
const OrderModel= require("../models/order.Model")

const validateCompleteOrder = async (req, res, next) => {
  try {
    const userId = req.user.user_id;
    const quoteId = Number(req.body?.quote_id);
    const { payment_method, store } = req.body || {};

    //validate required fields
    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid quote_id is required"
      });
    }

    if (!payment_method || typeof payment_method !== "string") {
      return res.status(400).json({
        success: false,
        message: "payment_method is required"
      });
    }

    //fetch quote & cart items in parallel     (learning from titaneye codebase, using promise fetches both concurrently ,thus saves time) 
    const [quote, items] = await Promise.all([
      QuoteModel.getQuoteById(quoteId),
      QuoteModel.getQuoteItems(quoteId)
    ]);

    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot complete order with an empty cart"
      });
    }

    //attach verified data to req for the controller
    req.quote = quote;
    req.cartItems = items;
    req.storeName = store || "Vashi Store";

    next();
  } catch (error) {
    console.error("validateCompleteOrder error:", error);
    return res.status(500).json(errorData);
  }
};




const ALLOWED_STATUSES = ["all", "draft", "drafts", "completed", "cancelled"];

const validateGetOrders = (req, res, next) => {
  const status = (req.query.status || "all").toLowerCase();

  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status filter. Allowed values: all, drafts, completed, cancelled"
    });
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 8);

  // Attach clean pagination & filter values to req
  req.orderFilters = {
    status,
    page,
    limit,
    offset: (page - 1) * limit
  };

  next();
};






const validateOrderOwnership = async (req, res, next) => {
  try {
    const userId = req.user.user_id;
    const orderId = Number(req.params.order_id);

    //validate URL param format
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid order_id is required"
      });
    }

    //fetch order + items and verify ownership
    const order = await OrderModel.getOrderById(orderId);
    if (!order || order.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Order not found for this user"
      });
    }

    //attach verified order (with items) to req for the controller
    req.order = order;
    next();
  } catch (error) {
    console.error("validateOrderOwnership error:", error);
    return res.status(500).json(errorData);
  }
};

module.exports = {
  validateCompleteOrder,
  validateGetOrders,
  validateOrderOwnership
};
