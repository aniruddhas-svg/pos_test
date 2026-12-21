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
        total_price: calculateTotal(items),
        items
      }
    });
  } catch (error) {
    console.error("createCart error:", error);
    return res.status(500).json(errorData);
  }
};

//GET /api/quote/active?customer_id=1 - get active cart for logged-in cashier + customer
const getCart = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const username = req.user.username;
    const customerId = req.params.customerId ? Number(req.params.customerId) : null;

    if (!customerId) {
      return res.status(400).json({
        success: false,
        message: "customer_id not provided"
      });
    }

    //verify customer exists in MySQL before auto-creating a quote
    const customer = await CustomerModel.getCustomerById(customerId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: `Customer not found`
      });
    }


    //find active quote or auto-create one for this cashier + customer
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

    const items = await QuoteModel.getQuoteItems(quote.quote_id);

    return res.status(200).json({
      success: true,
      message:"Cart fetched",
      data: {
        ...quote,
        total_price: calculateTotal(items),
        items
      }
    });
  } catch (error) {
    console.error("getCart error:", error);
    return res.status(500).json(errorData);
  }
};





//POST /api/quote/:id/items -> Add a product to a specific quote in MySQL
const addProductToCart = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const username = req.user.username;
    const quoteId = Number(req.params.id);
    const { product_id, quantity = 1 } = req.body || {};

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "product_id is required"
      });
    }

    //verify the quote exists and belongs to the logged-in cashier
    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    //fetch product details (price & stock) from MySQL catalogue table
    const product = await ProductModel.getProductById(Number(product_id));
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    //insert into quote_items (or increment quantity if already in this quote)
    await QuoteModel.addOrIncrementQuoteItem({
      quoteId,
      productId: product.product_id,
      quantity: Number(quantity),
      price: product.price,
      createdBy: username
    });

    //fetch updated joined items and recalculate total_price
    const items = await QuoteModel.getQuoteItems(quoteId);

    // return res.status(200).json({
    //   success: true,
    //   message: "Product added successfully",
    //   quote_id: quote.quote_id,
    //   user_id: quote.user_id,
    //   customer_id: quote.customer_id,
    //   total_price: calculateTotal(items),
    //   cartItems: items
    // });
    return res.status(200).json({
      success: true,
      message: " Product added successfully",
      data:{
        quote_id:quote.quote_id,
        user_id:quote.user_id,
        customer_id:quote.customer_id,
        total_price: calculateTotal(items),
        items:items
      }
    });
  } catch (error) {
    console.error("addProductToCart error:", error);
    return res.status(500).json(errorData);
  }
};



// PATCH /api/quote/:id/items/:itemId -> increase(+1) or decrease(-1) item quantity
const updateQuantity = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const username = req.user.username;
    const quoteId = Number(req.params.id);
    const quoteItemId = Number(req.params.itemId);
    const {action} = req.body || {};   //"action": "increment" or "decrement" from frontend 

    if (action !== "increment" && action !== "decrement") {
      return res.status(400).json({
        success: false,
        message: "action must be 'increment' or 'decrement'"
      });
    }

    //verify the quote exists and belongs to the logged-in user
    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    //fetch the existing item
    const existingItem = await QuoteModel.getQuoteItemById(quoteId, quoteItemId);
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in this quote"
      });
    }

    //calculate new quantity (+1 or -1)
    const newQuantity =
      action === "increment"
        ? existingItem.quantity + 1
        : existingItem.quantity - 1;

    await QuoteModel.updateQuoteItemQuantity({
      quoteId,
      quoteItemId,
      quantity: newQuantity,
      updatedBy: username
    });

    //return updated cart items and recalculated total_price
    const items = await QuoteModel.getQuoteItems(quoteId);

    // return res.status(200).json({
    //   success: true,
    //   message: newQuantity <= 0 ? "Item removed from cart" : "Quantity updated successfully",
    //   quote_id: quote.quote_id,
    //   total_price: calculateTotal(items),
    //   cartItems: items
    // });
      return res.status(200).json({
      success: true,
      message: "Quantity Updated",
      data:{
        quote_id:quote.quote_id,
        user_id:quote.user_id,
        customer_id:quote.customer_id,
        total_price: calculateTotal(items),
        items:items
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
    const userId = req.user.user_id;
    const username = req.user.username;
    const quoteId = Number(req.params.id);
    const quoteItemId = Number(req.params.itemId);

    //verify the quote exists and belongs to the logged-in user
    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    //delete the item row in MySQL (sets status = 0)
    const deleted = await QuoteModel.deleteQuoteItem({
      quoteId,
      quoteItemId,
      updatedBy: username
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Item not found in this quote"
      });
    }

    //eturn updated items and recalculated total_price
    const items = await QuoteModel.getQuoteItems(quoteId);

    // return res.status(200).json({
    //   success: true,
    //   message: "Item removed from cart",
    //   quote_id: quote.quote_id,
    //   total_price: calculateTotal(items),
    //   cartItems: items
    // });
      return res.status(200).json({
      success: true,
      message: "Item removed",
      data:{
        quote_id:quote.quote_id,
        user_id:quote.user_id,
        customer_id:quote.customer_id,
        total_price: calculateTotal(items),
        items:items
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
    const userId = req.user.user_id;
    const username = req.user.username;
    const quoteId = Number(req.params.id);

    //verify the quote exists and belongs to the logged-in user
    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }

    //delete all active items for this quote_id
    await QuoteModel.clearQuoteItems({
      quoteId,
      updatedBy: username
    });

    // return res.status(200).json({
    //   success: true,
    //   message: "Cart cleared successfully",
    //   quote_id: quote.quote_id,
    //   total_price: 0,
    //   cartItems: []
    // });
      return res.status(200).json({
      success: true,
      message: "Cart cleared",
      data:{
        quote_id:quote.quote_id,
        user_id:quote.user_id,
        customer_id:quote.customer_id,
        total_price: 0,
        items:[]
      }
    });
  } catch (error) {
    console.error("clearCart error:", error);
    return res.status(500).json(errorData);
  }
};



//POST /api/quote/:id/items/:quoteItemId/duplicate
const duplicateItem = async(req,res) => {
  try{
    const userId = req.user.user_id;
    const username = req.user.username;
    const quoteId = Number(req.params.id);
    const quoteItemId = Number(req.params.itemId);

    //verify the quote exists and belongs to the logged-in user
    const quote = await QuoteModel.getQuoteById(quoteId);
    if (!quote || quote.user_id !== userId) {
      return res.status(404).json({
        success: false,
        message: "Active quote not found for this user"
      });
    }
    //duplicate the item row in MySQL (creates a new row with its own quote_item_id)
    const newQuoteItemId = await QuoteModel.duplicateQuoteItem({
      quoteId,
      quoteItemId,
      createdBy: username
    });

    if(!newQuoteItemId){
      return res.status(404).json({
        success: false,
        message: "Item not found in this quote"
      });
    }

    //fetch updated joined items and recalculate total_price
    const items = await QuoteModel.getQuoteItems(quoteId);

    // return res.status(200).json({
    //   success: true,
    //   message: "Item duplicated successfully",
    //   quote_id: quote.quote_id,
    //   duplicated_item_id: newQuoteItemId,
    //   total_price: calculateTotal(items),
    //   cartItems: items
    // });
      return res.status(200).json({
      success: true,
      message: "Item duplicated",
      data:{
        quote_id:quote.quote_id,
        duplicated_item_id: newQuoteItemId,
        user_id:quote.user_id,
        customer_id:quote.customer_id,
        total_price: calculateTotal(items),
        items:items
      }
    });

  }catch(error){
    console.error("duplicateItem error:", error);
    return res.status(500).json(errorData);
  }
}



module.exports= {createCart, getCart, 
  addProductToCart, 
  updateQuantity, 
  removeItem, 
  clearCart,
  duplicateItem};