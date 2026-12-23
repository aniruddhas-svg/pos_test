const express = require("express");
const router = express.Router();

// const createCart = require("../static-data/createCart.json");
// const getCart = require("../static-data/getCart.json");
// const addProductToCart = require("../static-data/addProductToCart.json");
// const updateQuantity = require("../static-data/updateQuantity.json");
// const deleteProduct = require("../static-data/deleteProduct.json");
const {verifyToken}=require("../middleware/auth.middleware");

const {getCart, createCart, addProductToCart, updateQuantity, removeItem, clearCart, duplicateItem}=require("../controllers/quote.controller");
const {validateAddToCart, validateCustomer, validateQuoteOwnership, validateUpdateQuantity, validateQuoteItemId} =require("../middleware/quote.middleware")

router.post("/", verifyToken, createCart);


router.get("/active/:customerId",verifyToken,validateCustomer, getCart);

router.post("/:id/items",verifyToken,validateAddToCart, addProductToCart);


router.post("/:id/items/:itemId/duplicate",verifyToken,validateQuoteOwnership, validateQuoteItemId, duplicateItem);

router.delete("/:id/items",verifyToken,validateQuoteOwnership, clearCart);

router.patch("/:id/items/:itemId", verifyToken, validateQuoteOwnership, validateUpdateQuantity, updateQuantity);

router.delete("/:id/items/:itemId",verifyToken,validateQuoteOwnership, validateQuoteItemId, removeItem);

// router.post("/:id/reset", resetDemo);
module.exports = router;
