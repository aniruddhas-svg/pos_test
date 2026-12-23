const express = require("express");
const router = express.Router();
const {verifyToken} = require("../middleware/auth.middleware");
const { validateGetRx, validateCreateRx, validatePatchRx } = require("../middleware/rx.middleware");
const rxController = require("../controllers/rx.controller");

router.get("/", verifyToken, validateGetRx, rxController.getRxRecords);
router.post("/:customerId", verifyToken, validateCreateRx, rxController.createCustomerRx);
router.patch("/:customerId", verifyToken, validatePatchRx, rxController.updateCustomerRx)

module.exports = router;
