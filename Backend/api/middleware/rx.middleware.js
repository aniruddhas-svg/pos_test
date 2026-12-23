const CustomerModel = require("../models/customer.Model");
const RxModel = require("../models/rx.Model");
const errorData = require("../static-data/errorMessage.json");

const ALLOWED_USAGES = [
  "Distance + Computer",
  "Single Vision Distance",
  "Progressive / Multifocal"
];

//shared helper to validate eyes array and usage ENUM
const validateEyesAndUsage = (eyes, usage) => {
  if (eyes !== undefined) {
    if (!Array.isArray(eyes) || eyes.length === 0 || eyes.length > 2) {
      return "eyes array with 1 or 2 entries ('OD' and/or 'OS') is required";
    }

    for (const row of eyes) {
      if (row.eye !== "OD" && row.eye !== "OS") {
        return "Each eye entry must have eye set to 'OD' or 'OS'";
      }

      if (row.axis !== undefined && (Number(row.axis) < 0 || Number(row.axis) > 180)) {
        return "axis must be between 0 and 180";
      }
    }
  }
  if (usage !== undefined && !ALLOWED_USAGES.includes(usage)) {
    return `Invalid usage. Allowed values: ${ALLOWED_USAGES.join(", ")}`;
  }

  return null; // No validation errors
};

//middleware for GET /api/rx
const validateGetRx = (req, res, next) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.max(1, Number(req.query.limit) || 8);

  req.rxPagination = {
    page,
    limit,
    offset: (page - 1) * limit
  };

  next();
};

//middleware for POST /api/rx/:customerId (Create New Prescription)
const validateCreateRx = async (req, res, next) => {
  try {
    const customerId = Number(req.params.customerId);
    const { eyes, usage } = req.body || {};

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({ success: false, message: "Valid customerId is required" });
    }

    //for POST, eyes array is mandatory  (sent as req body from frontend)
    if (!eyes) {
      return res.status(400).json({ success: false, message: "eyes array is required" });
    }

    const validationError = validateEyesAndUsage(eyes, usage);      //using helper function- validateEyesAndUsage
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    //check customer exists and check if they already have an Rx in parallel
    const [customer, existingRx] = await Promise.all([        //promise.all for concurrent operation (practice learned from titaneye codebase)
      CustomerModel.getCustomerById(customerId),
      RxModel.getCustomerRxById(customerId)
    ]);

    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    if (existingRx.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Prescription already exists for this customer. Use PATCH to update."
      });
    }

    req.customer = customer;
    next();
  } catch (error) {
    console.error("validateCreateRx error:", error);
    return res.status(500).json(errorData);
  }
};

//middleware for PATCH /api/rx/:customerId (Partial Update Existing Prescription)
const validatePatchRx = async (req, res, next) => {
  try {
    const customerId = Number(req.params.customerId);
    const { eyes, optometrist, usage } = req.body || {};

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({ success: false, message: "Valid customerId is required" });
    }

    //must send at least ONE field to update
    if (eyes === undefined && optometrist === undefined && usage === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update (eyes, optometrist, or usage)"
      });
    }

    const validationError = validateEyesAndUsage(eyes, usage);    //using helper function
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    //verify customer exists and already has an active prescription to update
    const [customer, existingRx] = await Promise.all([
      CustomerModel.getCustomerById(customerId),
      RxModel.getCustomerRxById(customerId)
    ]);

    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    if (existingRx.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No existing prescription found for this customer. Use POST to create one first."
      });
    }

    req.customer = customer;
    next();
  } catch (error) {
    console.error("validatePatchRx error:", error);
    return res.status(500).json(errorData);
  }
};

module.exports = {
  validateGetRx,
  validateCreateRx,
  validatePatchRx
};
