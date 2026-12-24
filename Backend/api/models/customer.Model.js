
const pool = require("../config/db");

// Fetch one customer by customer_id
const getCustomerById = async (customerId) => {
  const [rows] = await pool.query(
    `SELECT
      customer_id,
      mobile_no,
      first_name,
      last_name,
      status
     FROM customers
     WHERE customer_id = ? AND status = 1
     LIMIT 1`,
    [customerId]
  );

  return rows.length > 0 ? rows[0] : null;
};

module.exports = {
  getCustomerById
};
