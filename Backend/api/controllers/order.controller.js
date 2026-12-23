const OrderModel = require("../models/order.Model");
const errorData = require("../static-data/errorMessage.json");
const {calculateBillSummary} = require("../utils/billHelper");
const completeOrder = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote, cartItems, storeName } = req;
    const { payment_method, comment } = req.body;
    
    const { subtotal, gst_amount, total_price } = calculateBillSummary(cartItems);

    //calculate final total from verified cart items
    const totalPrice = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    //convert quote -> order inside transaction
    const completedOrder = await OrderModel.completeQuoteToOrder({
      quote,
      items: cartItems,
      store: storeName,
      paymentMethod: payment_method,
      comment,
      subtotal,
      gst_amount:gst_amount,
      totalPrice,
      createdBy: username
    });

    return res.status(201).json({
      success: true,
      message: "Order completed successfully",
      data: completedOrder
    });
  } catch (error) {
    //handle duplicate order_no if quote was already completed
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This quote has already been completed as an order"
      });
    }
    console.error("completeOrder error:", error);
    return res.status(500).json(errorData);
  }
};



const getOrders = async (req, res) => {
  try {
    //identify the logged-in cashier from authMiddleware
    const userId = req.user.user_id;

    //unpack clean, pre-validated filter & pagination values attached by validateGetOrders
    const { status, page, limit, offset } = req.orderFilters;

    //query MySQL via the model (returns only 1 page of rows + the true total count)
    const { orders, totalItems } = await OrderModel.getPaginatedOrders({
      userId,
      status,
      limit,
      offset
    });

    //calculate total pages (rounds up so leftover items get their own page)
    const totalPages = Math.ceil(totalItems / limit);

    //snd the standardized paginated JSON envelope
    return res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error("getOrders error:", error);
    return res.status(500).json(errorData);
  }
};





const getOrderById = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: req.order
    });
  } catch (error) {
    console.error("getOrderById error:", error);
    return res.status(500).json(errorData);
  }
};

module.exports = {
  completeOrder,
  getOrders,
  getOrderById
};

