const successData = require("../static-data/getCustomer.json");
const errorData = require("../static-data/errorMessage.json");

const getCustomerById = (req, res) => {
    const {id} = req.params;

    if(!id || id.trim()===""){
        return res.json(errorData);
    }
    if(id==1){
        return res.json(successData);
    }else{
        return res.json(errorData);
    }
};

module.exports = { getCustomerById };
