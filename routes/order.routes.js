const express = require("express");
const router = express.Router();
const {verifyToken} = require("../middleware/auth.middleware");
const { validateCompleteOrder, validateGetOrders, validateOrderOwnership} = require("../middleware/order.middleware");
const orderController = require("../controllers/order.controller");

router.post("/complete", verifyToken, validateCompleteOrder, orderController.completeOrder);
router.get("/", verifyToken, validateGetOrders, orderController.getOrders);
router.get("/:order_id", verifyToken, validateOrderOwnership, orderController.getOrderById);

module.exports = router;
