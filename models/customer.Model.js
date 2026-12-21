const pool=require("../config/db");


//fetch all customers
const getAllCustomers = async() => {
  const [rows] = await pool.query(
    "select * from customers where status = 1"
  );
  return rows;
};


//fetch a particular customer
const getCustomerById = async(customerId) =>{
    const [rows]=await pool.query(
        "select * from customers where customer_id = ? and status=1",
        [customerId]
    );
    return rows[0];
}

module.exports={getAllCustomers, getCustomerById}