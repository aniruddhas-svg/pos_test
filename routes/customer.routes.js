const express = require("express");
const router = express.Router();

const {getAllCustomers, getCustomerById} =require("../controllers/customer.controller")
const errorData=require("../static-data/errorMessage.json");

const {verifyToken}=require("../middleware/auth.middleware")

//for all customers
router.get("/all", verifyToken, getAllCustomers);

//if no customer_id is passed
router.get("/", (req, res) => {
    res.json(errorData);
})

//for a particular customer with id
router.get('/:id', verifyToken, getCustomerById);

module.exports = router;
