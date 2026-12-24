const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/auth.middleware");
const productCategory = require("../controllers/catalogue.controller");

router.get("/", verifyToken, productCategory.getCatalogue);

router.get("/:id", verifyToken, productCategory.getProductById);

module.exports = router;