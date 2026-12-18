// const cartData = 
// {
//   quote_id: 1,
//   customer_id: 1,
//   user_id: 1,
//   items: [
//     {
//       id: 1,
//       sku: "FT1716MFP10MWHV",
//       product_name: "Tees By Fastrack White Wayfarer",
//       category: "Eyeglasses",
//       price: 420,
//       quantity: 1,
//       stock: 10,
//       image: "tees_image",
//       material: "TR90",
//       height: "54",
//       width: "36",
//       temple_length: "142",
//       color: "White"
//     },
//     {
//       id: 2,
//       sku: "RB5228-2000",
//       product_name: "Ray-Ban RX5228",
//       category: "Eyeglasses",
//       price: 8500,
//       quantity: 1,
//       stock: 15,
//       image: "RayBan_image",
//       material: "Acetate",
//       height: "53",
//       width: "17",
//       temple_length: "140",
//       color: "Black"
//     }
//   ]
// }


// module.exports = cartData;



const defaultDemoItems = [
  {
    id: 1,
    sku: "FT1716MFP10MWHV",
    product_name: "Tees By Fastrack White Wayfarer",
    category: "Eyeglasses",
    price: 420,
    quantity: 1,
    stock: 10,
    image: "tees_image",
    material: "TR90",
    height: "54",
    width: "36",
    temple_length: "142",
    color: "White"
  },
  {
    id: 2,
    sku: "RB5228-2000",
    product_name: "Ray-Ban RX5228",
    category: "Eyeglasses",
    price: 8500,
    quantity: 1,
    stock: 15,
    image: "RayBan_image",
    material: "Acetate",
    height: "53",
    width: "17",
    temple_length: "140",
    color: "Black"
  }
];

//Array of quotes separated by user_id (cashier) and customer_id
const quotes = [
  {
    quote_id: 1,
    user_id: 1,      //(aniruddha)
    customer_id: 1,  // Customer 1
    status: 1,       // 1 = Active/Draft, 0 = Completed
    items: defaultDemoItems.map((item) => ({ ...item }))
  }
];

module.exports = {
  quotes,
  defaultDemoItems
};
