const RxModel = require("../models/rx.Model");
const errorData = require("../static-data/errorMessage.json");

//GET /api/rx ΓÇö List paginated customers with saved Rx records
const getRxRecords = async (req, res) => {
  try {
    const { page, limit, offset } = req.rxPagination;

    const { records, totalItems } = await RxModel.getPaginatedRxRecords({
      limit,
      offset
    });

    const totalPages = Math.ceil(totalItems / limit);

    return res.status(200).json({
      success: true,
      data: records,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error("getRxRecords error:", error);
    return res.status(500).json(errorData);
  }
};

//POST /api/rx/:customerId ΓÇö Create brand-new od/os prescription
const createCustomerRx = async (req, res) => {
  try {
    const username = req.user.username;
    const { customer } = req;       //from middleware
    const { eyes, optometrist, usage } = req.body;

    const createdRx = await RxModel.createCustomerRx({
      customerId: customer.customer_id,
      eyes,
      optometrist,
      usage,
      createdBy: username
    });

    return res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: {
        customer_id: customer.customer_id,
        customer_name: `${customer.first_name || ""} ${customer.last_name || ""}`.trim(),
        rx: createdRx
      }
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {        //in case two requests hit at the exact same moment
      return res.status(409).json({
        success: false,
        message: "Prescription already exists for this customer. Use PATCH to update."
      });
    }
    console.error("createCustomerRx error:", error);
    return res.status(500).json(errorData);
  }
};

//PATCH /api/rx/:customerId ΓÇö Partially update existing prescription fields
const updateCustomerRx = async (req, res) => {
  try {
    const username = req.user.username;
    const { customer } = req;
    const { eyes, optometrist, usage } = req.body;

    const updatedRx = await RxModel.updateCustomerRx({
      customerId: customer.customer_id,
      eyes,
      optometrist,
      usage,
      updatedBy: username
    });

    return res.status(200).json({
      success: true,
      message: "Prescription updated successfully",
      data: {
        customer_id: customer.customer_id,
        customer_name: `${customer.first_name || ""} ${customer.last_name || ""}`.trim(),
        rx: updatedRx
      }
    });
  } catch (error) {
    console.error("updateCustomerRx error:", error);
    return res.status(500).json(errorData);
  }
};

module.exports = {
  getRxRecords,
  createCustomerRx,
  updateCustomerRx
};
