const pool = require("../config/db");

// Fetch all active products
const getAllProducts = async () => {
  const [rows] = await pool.query(
    `SELECT
      product_id AS id,
      sku,
      product_name,
      category,
      price,
      stock,
      image,
      material,
      height,
      width,
      temple_length,
      color
    FROM catalogue
    WHERE status = 1
    ORDER BY product_id ASC`
  );

  return rows;
};

// Fetch one active product by ID
const getProductById = async (productId) => {
  const [rows] = await pool.query(
    `SELECT
      product_id AS id,
      sku,
      product_name,
      category,
      price,
      stock,
      image,
      material,
      height,
      width,
      temple_length,
      color
    FROM catalogue
    WHERE product_id = ? AND status = 1
    LIMIT 1`,
    [productId]
  );

  return rows[0] || null;
};

module.exports = {
  getAllProducts,
  getProductById
};