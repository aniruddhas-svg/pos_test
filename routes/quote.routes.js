const express = require("express");
const router = express.Router();

const createCart = require("../static-data/createCart.json");
// const getCart = require("../static-data/getCart.json");
// const addProductToCart = require("../static-data/addProductToCart.json");
const updateQuantity = require("../static-data/updateQuantity.json");
const deleteProduct = require("../static-data/deleteProduct.json");
const {verifyToken}=require("../middleware/auth.middleware");

const {getCart, addProductToCart, clearCart, duplicateItem, removeItem}=require("../controllers/quote.controller");


router.post("/", (req, res) => {
  res.json(createCart);
});

// router.get("/active", (req, res) => {
//   res.json(getCart);
// });
router.get("/active",verifyToken, getCart);

router.post("/:id/items",verifyToken, addProductToCart);

// router.post("/:id/reset", resetDemo);
router.post("/:id/items/:itemId/duplicate",verifyToken, duplicateItem);

router.delete("/:id/items",verifyToken, clearCart);

router.patch("/:id/items/:itemId", (req, res) => {
  res.json(updateQuantity);
});

router.delete("/:id/items/:itemId",verifyToken, removeItem);

module.exports = router;
