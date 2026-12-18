const express = require("express");
const router = express.Router();

const { getCatalogue, getSingleProduct } = require("../controllers/catalogue.controller");

router.get("/", getCatalogue);
router.get("/:id", getSingleProduct);

module.exports = router;
