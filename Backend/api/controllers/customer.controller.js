const getAllCustomer = require("../static-data/getAllCustomer.json");
const errorData = require("../static-data/errorMessage.json");

const getCustomerById = (req, res) => {
  const { id } = req.params;

  if (!id || id.trim() === "") {
    return res.json(errorData);
  }

  const customer = getAllCustomer.customerData.find(
    (item) => item.id === Number(id)
  );

  if (customer) {
    return res.json({
      success: true,
      message: "Customer Fetched Successfully",
      customer
    });
  }

  return res.json(errorData);
};

module.exports = { getCustomerById };