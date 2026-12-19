const express = require("express");
const router = express.Router();

const getAllProducts = require("../static-data/getAllProducts.json");
const getProduct = require("../static-data/getProduct.json");
const productCategory=require("../controllers/catalogue.controller");


router.get("/", productCategory.getCatalogue);

router.get("/:id", (req, res) => {
  res.json(getProduct);
});

module.exports = router;
