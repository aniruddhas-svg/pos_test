import React from "react";
import { Glasses } from "lucide-react";

function ProductCatalog({ filteredProducts, addProduct }) {
  return (
    <div className="product-grid">

      {(filteredProducts || []).map((product) => (

        <div className="product-card" key={product.id}>

          <div className={`product-image ${product.color}`}>
            <Glasses size={43} strokeWidth={1.5} />
          </div>

          <h4>{product.name}</h4>

          <div className="product-bottom">

            <strong>
              ₹{product.price.toLocaleString("en-IN")}
            </strong>

            <button onClick={() => addProduct(product)}>
              + Add
            </button>

          </div>

        </div>

      ))}

      {(!filteredProducts || filteredProducts.length === 0) && (
        <p className="no-products">
          No products found.
        </p>
      )}

    </div>
  );
}

export default ProductCatalog;
