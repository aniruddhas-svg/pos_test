const errorData = require("../static-data/errorMessage.json");
const ProductModel = require("../models/product.Model.js");


const normalize = (str) =>
  str.toLowerCase().replace(/[\s-]+/g, "").trim();

// GET ALL PRODUCTS
const getCatalogue = async (req, res) => {
  try {
    const { category } = req.query;

    let products = await ProductModel.getAllProducts();


    if (category && normalize(category) !== "allitems") {
      products = products.filter(
        (item) => normalize(item.category) === normalize(category)
      );
    }

    return res.status(200).json({
      success: true,
      ...(category ? { category } : {}),
      products
    });

  } catch (error) {
    console.error("Catalogue Error:", error);
    return res.status(500).json(errorData);
  }
};

// GET PRODUCT BY ID
const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(404).json(errorData);
    }

    const product = await ProductModel.getProductById(id);

    if (!product) {
      return res.status(404).json(errorData);
    }

    return res.status(200).json({
      success: true,
      message: "Product Fetched Successfully",
      ...product
    });

  } catch (error) {
    console.error("Product Fetch Error:", error);
    return res.status(500).json(errorData);
  }
};

module.exports = {
  getCatalogue,
  getProductById
};