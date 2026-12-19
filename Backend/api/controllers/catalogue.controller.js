const errorData=require("../static-data/errorMessage.json");
const products=require("../models/product.Model.js")
const normalize = (str) => str.toLowerCase().replace(/[\s-]+/g, "").trim();

const getCatalogue=(req,res) => {
    try{
        const {category} =req.query;
        if(!category || normalize(category) == "allitems"){
            return res.status(200).json({
                success:true,
                products:products
            });
        }
        const filteredProducts=products.filter(
            (item)=> normalize(item.category)=== normalize(category)
        );
        return res.status(200).json({
            success:true,
            category:category,
            products: filteredProducts
        });
    }
    catch(error){
        return res.status(500).json(errorData);
    }

}
module.exports={getCatalogue};