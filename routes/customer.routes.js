const express = require("express");
const router = express.Router();

const getAllCustomer = require("../static-data/getAllCustomer.json");
const errorData=require("../static-data/errorMessage.json");
// const getCustomer = require("../static-data/getCustomer.json");

const customerId = require("../controllers/customer.controller");

router.get("/all", (req, res) => {
  res.json(getAllCustomer);
});
  
router.get("/", (req, res) => {
    res.json(errorData);
})

router.get('/:id', customerId.getCustomerById);

module.exports = router;
