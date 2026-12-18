// const resetData=require("../static-data/resetDemo.json");
// const duplicateData=require("../static-data/duplicateItem.json");
// const clearCart=require("../static-data/clearCart.json");
const errorData=require("../static-data/errorMessage.json");
const products=require("../models/product.Model");


const cartData=require("../models/quote.Model")
//GET /api/quote/active
const getCart= (req,res) =>{
    try {
        return res.status(200).json({
            success:true,
            data: cartData
        })
    } catch (error) {
        // console.error("getCart error:", error)
        return res.status(500).json(errorData)
    }
}

//POST /api/quote/:id/items
const addProductToCart = (req, res) => {
  try {
    const quoteId = Number(req.params.id);
    const { product_id, quantity = 1, customer_id, user_id } = req.body;

    //Find the product in product.model.js
    const product = products.find((p) => p.id === Number(product_id));
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    //Check if product already exists in cartItems
    const existingItem = cartData.items.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      // Spread all product fields 
      cartData.items.push({
        ...product,
        quantity: Number(quantity)
      });
    }

    //Calculate total_price across all cartItems
    const total_price = cartData.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    //Return your exact response schema
    return res.status(200).json({
      success: true,
      message: "Product added successfully",
      quote_id: quoteId,
      customer_id: cartData.customer_id || customer_id || null,
      total_price,
      cartItems: cartData.items
    });
  } catch (error) {
    console.error("addProductToCart error:", error);
    return res.status(500).json(errorData);
  }
};


//DELETE /api/quote/:id/items
const clearCart = (req, res) => {
  try {
    const quoteId = Number(req.params.id);            
    if (quoteId !== cartData.quote_id) {            //Check if the URL :id matches your active quote_id
      return res.status(404).json({
        success: false,
        message: `Quote ${quoteId} not found`
      });
    }

    //Empty the items array
    cartData.items = [];

    //Return the updated empty cart response
    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      quote_id: cartData.quote_id,
      total_price: 0,
      cartItems: cartData.items
    });
  } catch (error) {
    console.error("clearCart error:", error);
    return res.status(500).json(errorData);
  }
};
 

//POST /api/quote/:id/items/:itemId/duplicate
const duplicateItem= (req,res) => {
    try{
        const quoteId= Number(req.params.id); 
        const itemId= Number(req.params.itemId);
        if(quoteId !== cartData.quote_id){
            return res.status(404).json({
                success: false,
                "message": "Quote not found"
            })
        }
        //find original item
        const originalItem = cartData.items.find((item) => item.id === itemId);

        if (!originalItem) {
            return res.status(404).json({
            success: false,
            message: "item  not found in cart"
        });
        }

        //Create a clone
        const clonedItem = {
            ...originalItem
        };
        //recalculate total
        cartData.items.push(clonedItem);
        const total_price = cartData.items.reduce(
            (sum, item) => sum + item.price * item.quantity,0
        );

        return res.status(200).json({
            success: true,
            message: "Item duplicated successfully",
            quote_id: cartData.quote_id,
            total_price,
            cartItems: cartData.items
        });
    }
    catch(error){
        return res.status(500).json(errorData);
    }
}

//DELETE /api/quote/:id/items/:itemId
const removeItem= (req, res) =>{
    try{
        const quoteId=Number(req.params.id);
        const itemId=Number(req.params.itemId);
        // Check quote_id matches quote_id from url
        if (quoteId !== cartData.quote_id) {
            return res.status(404).json({
            success: false,
            message: "Quote not found"
            });
        }
        //check if item exists in the cart using product_id
        const itemExists=cartData.items.some((item)=>item.id === item.id);
        if(!itemExists){
            return res.status(404).json({
                success:false,
                "message":"Item not found"
            })
        }
        //Remove the item from the cart using filter
        cartData.items=cartData.items.filter((item)=>item.id !==itemId);
        //Recalculate the cart total using reduce
        const total_price=cartData.items.reduce(
            (sum,item) => sum + item.price * item.quantity,
            0           //accumulator 0
        )
        //return updated cart
        return res.status(200).json({
            success: true,
            message: "Item removed successfully",
            quote_id: cartData.quote_id,
            total_price,
            cartItems: cartData.items
        });

    }
    catch(error){
        return res.status(500).json(errorData);
    }
}


module.exports= {getCart, addProductToCart, clearCart, duplicateItem, removeItem};