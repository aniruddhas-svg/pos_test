import {
  postApiData,
  getApiData,
  patchApiData,
  deleteApiData,
  API_ENDPOINTS
} from "./api";

// Create a new cart
export const createCart = (customer_id) => {
  return postApiData(API_ENDPOINTS.QUOTE, {
    customer_id
  });
};

// Get active cart
export const getActiveCart = () => {
  return getApiData(`${API_ENDPOINTS.QUOTE}/active`);
};

// Add product to cart
export const addProductToCart = (quote_id, product_id, quantity = 1) => {
  return postApiData(
    `${API_ENDPOINTS.QUOTE}/${quote_id}/items`,
    {
      product_id,
      quantity
    }
  );
};

// Update product quantity
export const updateCartItemQuantity = (quote_id, product_id, quantity) => {
  return patchApiData(
    `${API_ENDPOINTS.QUOTE}/${quote_id}/items/${product_id}`,
    {
      quantity
    }
  );
};

// Remove product from cart
export const removeCartItem = (quote_id, product_id) => {
  return deleteApiData(
    `${API_ENDPOINTS.QUOTE}/${quote_id}/items/${product_id}`
  );
};

// Duplicate product in cart
export const duplicateCartItem = (quote_id, product_id) => {
  return postApiData(
    `${API_ENDPOINTS.QUOTE}/${quote_id}/items/${product_id}/duplicate`,
    {}
  );
};