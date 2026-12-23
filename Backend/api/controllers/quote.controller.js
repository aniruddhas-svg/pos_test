// const resetData=require("../static-data/resetDemo.json");
// const duplicateData=require("../static-data/duplicateItem.json");
// const clearCart=require("../static-data/clearCart.json");
// const errorData=require("../static-data/errorMessage.json");
// const products=require("../models/product.Model");


// const cartData=require("../models/quote.Model")
// //GET /api/quote/active
// const getCart= (req,res) =>{
//     try {
//         return res.status(200).json({
//             success:true,
//             data: cartData
//         })
//     } catch (error) {
//         // console.error("getCart error:", error)
//         return res.status(500).json(errorData)
//     }
// }

// //POST /api/quote/:id/items
// const addProductToCart = (req, res) => {
//   try {
//     const quoteId = Number(req.params.id);
//     const { product_id, quantity = 1, customer_id, user_id } = req.body;

//     //Find the product in product.model.js
//     const product = products.find((p) => p.id === Number(product_id));
//     if (!product) {
//       return res.status(404).json({
//         success: false,
//         message: "Product not found"
//       });
//     }

//     //Check if product already exists in cartItems
//     const existingItem = cartData.items.find((item) => item.id === product.id);

//     if (existingItem) {
//       existingItem.quantity += Number(quantity);
//     } else {
//       // Spread all product fields 
//       cartData.items.push({
//         ...product,
//         quantity: Number(quantity)
//       });
//     }

//     //Calculate total_price across all cartItems
//     const total_price = cartData.items.reduce(
//       (sum, item) => sum + item.price * item.quantity,
//       0
//     );

//     //Return your exact response schema
//     return res.status(200).json({
//       success: true,
//       message: "Product added successfully",
//       quote_id: quoteId,
//       customer_id: cartData.customer_id || customer_id || null,
//       total_price,
//       cartItems: cartData.items
//     });
//   } catch (error) {
//     console.error("addProductToCart error:", error);
//     return res.status(500).json(errorData);
//   }
// };


// //DELETE /api/quote/:id/items
// const clearCart = (req, res) => {
//   try {
//     const quoteId = Number(req.params.id);            
//     if (quoteId !== cartData.quote_id) {            //Check if the URL :id matches your active quote_id
//       return res.status(404).json({
//         success: false,
//         message: `Quote ${quoteId} not found`
//       });
//     }

//     //Empty the items array
//     cartData.items = [];

//     //Return the updated empty cart response
//     return res.status(200).json({
//       success: true,
//       message: "Cart cleared successfully",
//       quote_id: cartData.quote_id,
//       total_price: 0,
//       cartItems: cartData.items
//     });
//   } catch (error) {
//     console.error("clearCart error:", error);
//     return res.status(500).json(errorData);
//   }
// };
 

// //POST /api/quote/:id/items/:itemId/duplicate
// const duplicateItem= (req,res) => {
//     try{
//         const quoteId= Number(req.params.id); 
//         const itemId= Number(req.params.itemId);
//         if(quoteId !== cartData.quote_id){
//             return res.status(404).json({
//                 success: false,
//                 "message": "Quote not found"
//             })
//         }
//         //find original item
//         const originalItem = cartData.items.find((item) => item.id === itemId);

//         if (!originalItem) {
//             return res.status(404).json({
//             success: false,
//             message: "item  not found in cart"
//         });
//         }

//         //Create a clone
//         const clonedItem = {
//             ...originalItem
//         };
//         //recalculate total
//         cartData.items.push(clonedItem);
//         const total_price = cartData.items.reduce(
//             (sum, item) => sum + item.price * item.quantity,0
//         );

//         return res.status(200).json({
//             success: true,
//             message: "Item duplicated successfully",
//             quote_id: cartData.quote_id,
//             total_price,
//             cartItems: cartData.items
//         });
//     }
//     catch(error){
//         return res.status(500).json(errorData);
//     }
// }

// //DELETE /api/quote/:id/items/:itemId
// const removeItem= (req, res) =>{
//     try{
//         const quoteId=Number(req.params.id);
//         const itemId=Number(req.params.itemId);
//         // Check quote_id matches quote_id from url
//         if (quoteId !== cartData.quote_id) {
//             return res.status(404).json({
//             success: false,
//             message: "Quote not found"
//             });
//         }
//         //check if item exists in the cart using product_id
//         const itemExists=cartData.items.some((item)=>item.id === item.id);
//         if(!itemExists){
//             return res.status(404).json({
//                 success:false,
//                 "message":"Item not found"
//             })
//         }
//         //Remove the item from the cart using filter
//         cartData.items=cartData.items.filter((item)=>item.id !==itemId);
//         //Recalculate the cart total using reduce
//         const total_price=cartData.items.reduce(
//             (sum,item) => sum + item.price * item.quantity,
//             0           //accumulator 0
//         )
//         //return updated cart
//         return res.status(200).json({
//             success: true,
//             message: "Item removed successfully",
//             quote_id: cartData.quote_id,
//             total_price,
//             cartItems: cartData.items
//         });

//     }
//     catch(error){
//         return res.status(500).json(errorData);
//     }
// }


const errorData=require("../static-data/errorMessage.json");
const QuoteModel=require("../models/quote.Model");
const ProductModel=require("../models/product.Model");

const CustomerModel = require("../models/customer.Model");

const {calculateBillSummary}=require("../utils/billHelper");





//helper function: calculate total price from joined quote items
const calculateTotal = (items) =>
  items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);


//POST /api/quote  create a new cart (or return existing active one for user + customer)
const createCart = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const username = req.user.username;
    const { customer_id } = req.body;

    if (!customer_id) {
      return res.status(400).json({
        success: false,
        message: "customer_id is required"
      });
    }

    //verify customer exists in MySQL before creating/fetching a quote
    const customer = await CustomerModel.getCustomerById(Number(customer_id));
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: `Customer not found`
      });
    }


    //check if an active quote already exists for this user + customer
    let quote = await QuoteModel.findActiveQuote(userId, Number(customer_id));

    //if none exists, create a new quote in MySQL with a unique quote_no
    if (!quote) {
      const quoteNo = `TEP-${Date.now()}`;
      quote = await QuoteModel.createQuote({
        userId,
        customerId: Number(customer_id),
        quoteNo,
        createdBy: username
      });
    }

    const items = await QuoteModel.getQuoteItems(quote.quote_id);
    return res.status(201).json({
      success: true,
      message: "Cart ready",
      data: {
        ...quote,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("createCart error:", error);
    return res.status(500).json(errorData);
  }
};

//GET /api/quote/active?customer_id=1 - get active cart for logged-in cashier + customer
// const getCart = async (req, res) => {
//   try {
//     const userId = req.user.user_id;
//     const username = req.user.username;
//     const customerId = req.params.customerId ? Number(req.params.customerId) : null;

//     if (!customerId) {
//       return res.status(400).json({
//         success: false,
//         message: "customer_id not provided"
//       });
//     }

//     //verify customer exists in MySQL before auto-creating a quote
//     const customer = await CustomerModel.getCustomerById(customerId);
//     if (!customer) {
//       return res.status(404).json({
//         success: false,
//         message: `Customer not found`
//       });
//     }


//     //find active quote or auto-create one for this cashier + customer
//     let quote = await QuoteModel.findActiveQuote(userId, customerId);

//     if (!quote) {
//       const quoteNo = `TEP-${Date.now()}`;
//       quote = await QuoteModel.createQuote({
//         userId,
//         customerId,
//         quoteNo,
//         createdBy: username
//       });
//     }

//     const items = await QuoteModel.getQuoteItems(quote.quote_id);

//     return res.status(200).json({
//       success: true,
//       message:"Cart fetched",
//       data: {
//         ...quote,
//         total_price: calculateTotal(items),
//         items
//       }
//     });
//   } catch (error) {
//     console.error("getCart error:", error);
//     return res.status(500).json(errorData);
//   }
// };
const getCart = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const username = req.user.username;
    const customerId = req.customer.customer_id; // Already verified by middleware!

    // 1. Find active quote or auto-create one for this cashier + customer
    let quote = await QuoteModel.findActiveQuote(userId, customerId);

    if (!quote) {
      const quoteNo = `TEP-${Date.now()}`;
      quote = await QuoteModel.createQuote({
        userId,
        customerId,
        quoteNo,
        createdBy: username
      });
    }

    // 2. Fetch items and calculate total
    const items = await QuoteModel.getQuoteItems(quote.quote_id);

    return res.status(200).json({
      success: true,
      message: "Cart fetched",
      data: {
        ...quote,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("getCart error:", error);
    return res.status(500).json(errorData);
  }
}; 









//POST /api/quote/:id/items -> Add a product to a specific quote in MySQL
// const addProductToCart = async (req, res) => {
//   try {
//     const userId = req.user.user_id;
//     const username = req.user.username;
//     const quoteId = Number(req.params.id);
//     const { product_id, quantity = 1 } = req.body || {};

//     if (!product_id) {
//       return res.status(400).json({
//         success: false,
//         message: "product_id is required"
//       });
//     }

//     //verify the quote exists and belongs to the logged-in cashier
//     const quote = await QuoteModel.getQuoteById(quoteId);
//     if (!quote || quote.user_id !== userId) {
//       return res.status(404).json({
//         success: false,
//         message: "Active quote not found for this user"
//       });
//     }

//     //fetch product details (price & stock) from MySQL catalogue table
//     const product = await ProductModel.getProductById(Number(product_id));
//     if (!product) {
//       return res.status(404).json({
//         success: false,
//         message: "Product not found"
//       });
//     }

//     //insert into quote_items (or increment quantity if already in this quote)
//     await QuoteModel.addOrIncrementQuoteItem({
//       quoteId,
//       productId: product.product_id,
//       quantity: Number(quantity),
//       price: product.price,
//       createdBy: username
//     });

//     //fetch updated joined items and recalculate total_price
//     const items = await QuoteModel.getQuoteItems(quoteId);


//     return res.status(200).json({
//       success: true,
//       message: " Product added successfully",
//       data:{
//         quote_id:quote.quote_id,
//         user_id:quote.user_id,
//         customer_id:quote.customer_id,
//         total_price: calculateTotal(items),
//         items:items
//       }
//     });
//   } catch (error) {
//     console.error("addProductToCart error:", error);
//     return res.status(500).json(errorData);
//   }
// };
const addProductToCart = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote, product } = req; // already verified & attached by quoteMiddleware
    const quantity = Number(req.body?.quantity || 1);

    //insert into quote_items (or increment quantity)
    await QuoteModel.addOrIncrementQuoteItem({
      quoteId: quote.quote_id,
      productId: product.product_id,
      quantity,
      price: product.price,
      createdBy: username
    });

    //fetch updated items and recalculate total_price
    const items = await QuoteModel.getQuoteItems(quote.quote_id);

    return res.status(200).json({
      success: true,
      message: "Product added successfully",
      data: {
        quote_id: quote.quote_id,
        user_id: quote.user_id,
        customer_id: quote.customer_id,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("addProductToCart error:", error);
    return res.status(500).json(errorData);
  }
};



//PATCH /api/quote/:id/items/:itemId -> increase(+1) or decrease(-1) item quantity
const updateQuantity = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote, existingItem } = req; // Already verified by middleware!
    const { action } = req.body;

    //calculate new quantity (+1 or -1)
    const newQuantity =
      action === "increment"
        ? Number(existingItem.quantity) + 1
        : Number(existingItem.quantity) - 1;

    //update quantity in DB
    await QuoteModel.updateQuoteItemQuantity({
      quoteId: quote.quote_id,
      quoteItemId: existingItem.quote_item_id,
      quantity: newQuantity,
      updatedBy: username
    });

    //fetch updated items and recalculate total_price
    const items = await QuoteModel.getQuoteItems(quote.quote_id);

    return res.status(200).json({
      success: true,
      message: "Quantity Updated",
      data: {
        quote_id: quote.quote_id,
        user_id: quote.user_id,
        customer_id: quote.customer_id,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("updateQuantity error:", error);
    return res.status(500).json(errorData);
  }
};







//DELETE /api/quote/:id/items/:itemId  (delete a single item row (by quote_item_id)) (makes status 0 in the table)
const removeItem = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote, existingItem } = req; // Already verified by middleware!

    //delete the item row in MySQL (sets status = 0)
    await QuoteModel.deleteQuoteItem({
      quoteId: quote.quote_id,
      quoteItemId: existingItem.quote_item_id,
      updatedBy: username
    });

    //return updated items and recalculated total_price
    const items = await QuoteModel.getQuoteItems(quote.quote_id);
    return res.status(200).json({
      success: true,
      message: "Item removed",
      data: {
        quote_id: quote.quote_id,
        user_id: quote.user_id,
        customer_id: quote.customer_id,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("removeItem error:", error);
    return res.status(500).json(errorData);
  }
};




//DELETE /api/quote/:id/items -> Clear all items from a specific quote
const clearCart = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote } = req; //already verified & attached by validateQuoteOwnership

    //delete all active items for this quote_id
    await QuoteModel.clearQuoteItems({
      quoteId: quote.quote_id,
      updatedBy: username
    });

    return res.status(200).json({
      success: true,
      message: "Cart cleared",
      data: {
        quote_id: quote.quote_id,
        user_id: quote.user_id,
        customer_id: quote.customer_id,
        ...calculateBillSummary([]),
        items: []
      }
    });
  } catch (error) {
    console.error("clearCart error:", error);
    return res.status(500).json(errorData);
  }
};









//POST /api/quote/:id/items/:quoteItemId/duplicate
const duplicateItem = async (req, res) => {
  try {
    const username = req.user.username;
    const { quote, existingItem } = req; //already verified by middleware

    //duplicate the item row in MySQL (creates a new row with its own quote_item_id)
    const newQuoteItemId = await QuoteModel.duplicateQuoteItem({
      quoteId: quote.quote_id,
      quoteItemId: existingItem.quote_item_id,
      createdBy: username
    });

    //fetch updated joined items and recalculate total_price
    const items = await QuoteModel.getQuoteItems(quote.quote_id);

    return res.status(200).json({
      success: true,
      message: "Item duplicated",
      data: {
        quote_id: quote.quote_id,
        duplicated_item_id: newQuoteItemId,
        user_id: quote.user_id,
        customer_id: quote.customer_id,
        ...calculateBillSummary(items),
        items
      }
    });
  } catch (error) {
    console.error("duplicateItem error:", error);
    return res.status(500).json(errorData);
  }
};




module.exports= {createCart, getCart, 
  addProductToCart, 
  updateQuantity, 
  removeItem, 
  clearCart,
  duplicateItem};
