
const express = require("express");
const router = express.Router();

const productCategory = require("../controllers/catalogue.controller");

router.get("/", productCategory.getCatalogue);

router.get("/:id", productCategory.getProductById);

module.exports = router;
