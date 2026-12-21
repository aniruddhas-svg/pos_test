// const products=[
//   {
//     "id": 1,
//     "sku": "FT1716MFP10MWHV",
//     "product_name": "Tees By Fastrack White Wayfarer",
//     "category": "Eyeglasses",
//     "price": 420,
//     "stock": 10,
//     "image": "tees_image",
//     "material": "TR90",
//     "height": "54",
//     "width": "36",
//     "temple_length": "142",
//     "color": "White"
//   },
//   {
//     "id": 2,
//     "sku": "RB5228-2000",
//     "product_name": "Ray-Ban RX5228",
//     "category": "Eyeglasses",
//     "price": 8500,
//     "stock": 15,
//     "image": "RayBan_image",
//     "material": "Acetate",
//     "height": "53",
//     "width": "17",
//     "temple_length": "140",
//     "color": "Black"
//   },
//   {
//     "id": 3,
//     "sku": "TT1204C2",
//     "product_name": "Titan Eyeplus Rimless Titanium",
//     "category": "Eyeglasses",
//     "price": 4995,
//     "stock": 8,
//     "image": "titan_rimless_image",
//     "material": "Titanium",
//     "height": "34",
//     "width": "52",
//     "temple_length": "140",
//     "color": "Gunmetal"
//   },
//   {
//     "id": 4,
//     "sku": "RB3025-L0205",
//     "product_name": "Ray-Ban Classic Aviator",
//     "category": "Sunglasses",
//     "price": 7890,
//     "stock": 12,
//     "image": "rayban_aviator_image",
//     "material": "Metal",
//     "height": "50",
//     "width": "58",
//     "temple_length": "135",
//     "color": "Gold"
//   },
//   {
//     "id": 5,
//     "sku": "OO9102-E855",
//     "product_name": "Oakley Holbrook Polarized",
//     "category": "Sunglasses",
//     "price": 9490,
//     "stock": 6,
//     "image": "oakley_holbrook_image",
//     "material": "O-Matter",
//     "height": "43",
//     "width": "57",
//     "temple_length": "137",
//     "color": "Matte Black"
//   },
//   {
//     "id": 6,
//     "sku": "FT1508WFP5",
//     "product_name": "Fastrack Sport Wrap Sunglasses",
//     "category": "Sunglasses",
//     "price": 1299,
//     "stock": 20,
//     "image": "fastrack_sport_image",
//     "material": "Polycarbonate",
//     "height": "42",
//     "width": "62",
//     "temple_length": "130",
//     "color": "Blue"
//   },
//   {
//     "id": 7,
//     "sku": "ACV-OASYS-6PK",
//     "product_name": "Acuvue Oasys Hydraclear Plus (6 Lenses)",
//     "category": "Contact Lenses",
//     "price": 1650,
//     "stock": 30,
//     "image": "acuvue_oasys_image",
//     "material": "Silicone Hydrogel",
//     "height": "14",
//     "width": "14",
//     "temple_length": "0",
//     "color": "Clear"
//   },
//   {
//     "id": 8,
//     "sku": "BL-ULTRA-6PK",
//     "product_name": "Bausch & Lomb Ultra Monthly (6 Lenses)",
//     "category": "Contact Lenses",
//     "price": 1499,
//     "stock": 25,
//     "image": "bausch_ultra_image",
//     "material": "Samfilcon A",
//     "height": "14",
//     "width": "14",
//     "temple_length": "0",
//     "color": "Clear"
//   },
//   {
//     "id": 9,
//     "sku": "ALC-OPTIX-COL",
//     "product_name": "Alcon Air Optix Colors (2 Lenses)",
//     "category": "Contact Lenses",
//     "price": 1150,
//     "stock": 18,
//     "image": "airoptix_color_image",
//     "material": "Lotrafilcon B",
//     "height": "14",
//     "width": "14",
//     "temple_length": "0",
//     "color": "Hazel"
//   },
//   {
//     "id": 10,
//     "sku": "ACC-LENS-SPRAY",
//     "product_name": "Zeiss Anti-Reflective Lens Cleaning Kit",
//     "category": "Accessories",
//     "price": 399,
//     "stock": 50,
//     "image": "zeiss_kit_image",
//     "material": "Microfiber",
//     "height": "120",
//     "width": "45",
//     "temple_length": "0",
//     "color": "White"
//   },
//   {
//     "id": 11,
//     "sku": "ACC-HARD-CASE",
//     "product_name": "Premium Clamshell Eyewear Case",
//     "category": "Accessories",
//     "price": 299,
//     "stock": 40,
//     "image": "hard_case_image",
//     "material": "PU Leather",
//     "height": "40",
//     "width": "160",
//     "temple_length": "0",
//     "color": "Brown"
//   },
//   {
//     "id": 12,
//     "sku": "ACC-RENU-300",
//     "product_name": "Bausch & Lomb Renu Fresh Solution 300ml",
//     "category": "Accessories",
//     "price": 460,
//     "stock": 35,
//     "image": "renu_solution_image",
//     "material": "Liquid Solution",
//     "height": "180",
//     "width": "60",
//     "temple_length": "0",
//     "color": "Clear"
//   }
// ]

// module.exports=products;




const pool = require("../config/db");

// //fetch all active products
// const getAllProducts = async () => {
//   const [rows] = await pool.query(
//     "SELECT * FROM catalogue WHERE status = 1"
//   );
//   return rows;
// };

// //fetch filtered by normalized category
// const getProductsByCategory = async (normalizedCategory) => {
//   const [rows] = await pool.query(
//     `SELECT * FROM catalogue 
//      WHERE status = 1 
//      AND REPLACE(REPLACE(LOWER(category), ' ', ''), '-', '') = ?`,
//     [normalizedCategory]
//   );
//   return rows;
// };

//fetch paginated & optionally category-filtered products
const getPaginatedProducts = async ({ category = null, limit = 8, offset = 0 }) => {
  // 1. Base condition: only active products
  let whereClause = "WHERE status = 1";
  const queryParams = [];

  //if a specific category is passed (and isn't "all"), add it to the filter
  if (category && category.toLowerCase() !== "all" && category.toLowerCase() !== "allitems") {
    // Normalizes spaces/hyphens/case (e.g., "contact-lenses" matches "Contact Lenses")
    whereClause += " AND LOWER(REPLACE(REPLACE(category, ' ', ''), '-', '')) = ?";
    const normalizedCategory = category.toLowerCase().replace(/[\s-]/g, "");
    queryParams.push(normalizedCategory);
  }
  //count total matching products BEFORE applying LIMIT/OFFSET
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM catalogue ${whereClause}`,
    queryParams
  );
  const totalItems = countRows[0].total;

  //fetch the specific page's slice of products
  const [rows] = await pool.query(
    `SELECT * FROM catalogue ${whereClause} ORDER BY product_id ASC LIMIT ? OFFSET ?`,
    [...queryParams, Number(limit), Number(offset)]
  );

  //return both the sliced products and the total count
  return {
    products: rows,
    totalItems
  };
};



const getProductById = async (productId) => {
  const [rows] = await pool.query(
    "SELECT * FROM catalogue WHERE product_id = ? AND status = 1",
    [productId]
  );
  return rows[0];
};

module.exports = {
  getPaginatedProducts,
  getProductById
};
