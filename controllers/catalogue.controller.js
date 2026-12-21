// const errorData=require("../static-data/errorMessage.json");
// const products=require("../models/product.Model.js")
// const normalize = (str) => str.toLowerCase().replace(/[\s-]+/g, "").trim();

// const getCatalogue=(req,res) => {
//     try{
//         const {category} =req.query;
//         if(!category || normalize(category) == "allitems"){
//             return res.status(200).json({
//                 success:true,
//                 products:products
//             });
//         }
//         const filteredProducts=products.filter(
//             (item)=> normalize(item.category)=== normalize(category)
//         );
//         return res.status(200).json({
//             success:true,
//             category:category,
//             products: filteredProducts
//         });
//     }
//     catch(error){
//         return res.status(500).json(errorData);
//     }

// }
// module.exports={getCatalogue};



const errorData = require("../static-data/errorMessage.json");
const ProductModel = require("../models/product.Model.js");

const normalize = (str) => str.toLowerCase().replace(/[\s-]+/g, "").trim();

// const getCatalogue = async (req, res) => {
//   try {
//     const { category } = req.query;

//     if (!category || normalize(category) === "allitems") {
//       const products = await ProductModel.getAllProducts();
//       return res.status(200).json({
//         success: true,
//         products: products
//       });
//     }

//     const filteredProducts = await ProductModel.getProductsByCategory(
//       normalize(category)
//     );

//     return res.status(200).json({
//       success: true,
//       category: category,
//       products: filteredProducts
//     });
//   } catch (error) {
//     console.error("getCatalogue error:", error);
//     return res.status(500).json(errorData);
//   }
// };

// GET /api/catalogue?category=Eyeglasses&page=1&limit=8
const getCatalogue = async (req, res) => {
  try {
    //parse pagination & filter query params with safe defaults
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 4);
    const category = req.query.category || null;

    //calculate how many rows to skip
    const offset = (page - 1) * limit;
    //call the model with our filter, limit, and offset
    const { products, totalItems } = await ProductModel.getPaginatedProducts({
      category,
      limit,
      offset
    });

    //calculate total pages and navigation flags
    const totalPages = Math.ceil(totalItems / limit);

    //return products + pagination metadata
    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage:page,
        totalPages,
        totalItems,
        itemsPerPage:limit,
        hasNextPage:page < totalPages,
        hasPrevPage:page > 1
      }
    });
  } catch (error) {
    console.error("Error fetching paginated catalogue:", error);
    return res.status(500).json({
      success: false,
      message: errorData.INTERNAL_SERVER_ERROR || "Failed to fetch products"
    });
  }
};




// GET /api/catalogue/:id
const getSingleProduct = async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const product = await ProductModel.getProductById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${productId} not found`
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product Fetched Successfully",
      product
    });
  } catch (error) {
    console.error("getSingleProduct error:", error);
    return res.status(500).json(errorData);
  }
};
module.exports = { getCatalogue, getSingleProduct};
