const CustomerModel= require("../models/customer.Model");
const errorData = require("../static-data/errorMessage.json");

//GET /api/customers
const getAllCustomers = async(req, res) => {
    try{
        const customers=await CustomerModel.getAllCustomers();
        return res.status(200).json({
            success:true,
            customers
        });
    }catch(error){
        console.error("getAllCustomers error:", error);
        return res.status(500).json(errorData);
    }
};

//GET /api/customer/:id
const getCustomerById = async(req,res) => {
    try{
        const customer_id=Number(req.params.id);
        const customer=await CustomerModel.getCustomerById(customer_id);

        if(!customer){
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }
        return res.status(200).json({
            success:true,
            customer
        });
    }catch(error){
        console.error("getCustomer error:", error);
        return res.status(500).json(errorData);
    }
}


module.exports = {getCustomerById, getAllCustomers};
