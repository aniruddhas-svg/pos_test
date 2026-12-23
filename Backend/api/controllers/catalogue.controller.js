const errorData = require("../static-data/errorMessage.json");
const products = require("../models/product.Model.js");

const normalize = (str) => str.toLowerCase().replace(/[\s-]+/g, "").trim();

// GET ALL PRODUCTS
const getCatalogue = (req, res) => {
  try {
    const { category } = req.query;

    if (!category || normalize(category) === "allitems") {
      return res.status(200).json({
        success: true,
        products: products
      });
    }

    const filteredProducts = products.filter(
      (item) => normalize(item.category) === normalize(category)
    );

    return res.status(200).json({
      success: true,
      category: category,
      products: filteredProducts
    });
  } catch (error) {
    return res.status(500).json(errorData);
  }
};

// GET PRODUCT BY ID
const getProductById = (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(404).json(errorData);
    }

    const product = products.find((item) => item.id === id);

    if (!product) {
      return res.status(404).json(errorData);
    }

    return res.status(200).json({
      success: true,
      message: "Product Fetched Successfully",
      ...product
    });
  } catch (error) {
    return res.status(500).json(errorData);
  }
};

module.exports = {
  getCatalogue,
  getProductById
};
