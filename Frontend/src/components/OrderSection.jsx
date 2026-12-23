
import React from "react";
import {
  Glasses,
  Plus,
  Minus,
  MoreVertical,
  X,
  Copy
} from "lucide-react";

function OrderSection({
  activeDraftId,
  itemCount,
  cart = [],
  updateQuantity,
  toggleLens,
  removeProduct,
  duplicateProduct
}) {
  const handleQuantityChange = (itemId, amount) => {
    console.log("QUANTITY BUTTON CLICKED");
    console.log("Product ID:", itemId);
    console.log("Change:", amount);

    if (typeof updateQuantity === "function") {
      updateQuantity(itemId, amount);
    } else {
      console.error("updateQuantity function is missing");
    }
  };

  return (
    <div className="pos-card order-section">

      <div className="order-heading">
        <div className="order-title">
          <h3>Order #{activeDraftId}</h3>

          <span className="draft-status">Draft</span>

          <span className="unit-count">
            {itemCount} unit(s)
          </span>
        </div>

        <div className="order-actions">
          <button
            type="button"
            className="new-draft-button"
          >
            + New Draft
          </button>

          <button
            type="button"
            className="more-button"
          >
            <MoreVertical size={19} />
          </button>
        </div>
      </div>

      <div className="order-products">

        {cart.map((item) => (
          <div className="order-product" key={item.id}>

            <div className={`order-product-image ${item.color || ""}`}>
              <Glasses size={40} />
            </div>

            <div className="order-product-details">
              <h4>{item.name || item.product_name}</h4>

              <p>
                {item.code || item.sku} • Premium Collection
              </p>

              <div className="order-price">
                <strong>
                  ₹{Number(item.price || 0).toLocaleString("en-IN")}
                </strong>

                <div className="quantity-control">

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(item.id, -1)}
                    disabled={Number(item.quantity) <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={13} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(item.id, 1)}
                    aria-label="Increase quantity"
                  >
                    <Plus size={13} />
                  </button>

                </div>
              </div>
            </div>

            <div className="lens-section">
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(item.lens)}
                  onChange={() => toggleLens(item.id)}
                />
                Add Lens (₹990)
              </label>

              {item.lens && (
                <select defaultValue="Blue Tech +">
                  <option>Blue Tech +</option>
                  <option>Anti Glare</option>
                  <option>Photochromic</option>
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => duplicateProduct(item.id)}
              title="Duplicate product"
              aria-label="Duplicate product"
            >
              <Copy size={16} />
            </button>

            <button
              type="button"
              className="remove-product"
              onClick={() => removeProduct(item.id)}
              title="Remove product"
              aria-label="Remove product"
            >
              <X size={16} />
            </button>

          </div>
        ))}

        {cart.length === 0 && (
          <p className="no-products">
            No products added to this order.
          </p>
        )}

      </div>
    </div>
  );
}

export default OrderSection;
