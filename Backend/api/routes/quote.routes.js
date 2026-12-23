
const express = require("express");
const router = express.Router();

const {
  createCart,
  getCart,
  addProductToCart,
  clearCart,
  updateQuantity,
  duplicateItem,
  removeItem
} = require("../controllers/quote.controller");

const { verifyToken } = require("../middleware/auth.middleware");

// Create Cart
router.post("/", verifyToken, createCart);

// Get Active Cart
router.get("/active", verifyToken, getCart);

// Add Product
router.post("/:id/items", verifyToken, addProductToCart);

// Duplicate Product
router.post("/:id/items/:itemId/duplicate", verifyToken, duplicateItem);

// Clear Cart
router.delete("/:id/items", verifyToken, clearCart);

// Update Quantity
router.patch("/:id/items/:itemId", verifyToken, updateQuantity);

// Delete Product
router.delete("/:id/items/:itemId", verifyToken, removeItem);

module.exports = router;
