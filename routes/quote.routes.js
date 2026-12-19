const express = require("express");
const router = express.Router();

// const createCart = require("../static-data/createCart.json");
// const getCart = require("../static-data/getCart.json");
// const addProductToCart = require("../static-data/addProductToCart.json");
// const updateQuantity = require("../static-data/updateQuantity.json");
// const deleteProduct = require("../static-data/deleteProduct.json");
const {verifyToken}=require("../middleware/auth.middleware");

const {getCart, createCart, addProductToCart, updateQuantity, removeItem, clearCart, duplicateItem}=require("../controllers/quote.controller");


router.post("/", verifyToken, createCart);


router.get("/active/:customerId",verifyToken, getCart);

router.post("/:id/items",verifyToken, addProductToCart);


router.post("/:id/items/:itemId/duplicate",verifyToken, duplicateItem);

router.delete("/:id/items",verifyToken, clearCart);

router.patch("/:id/items/:itemId", verifyToken, updateQuantity);

router.delete("/:id/items/:itemId",verifyToken, removeItem);

// router.post("/:id/reset", resetDemo);
module.exports = router;
