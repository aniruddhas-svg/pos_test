import React from "react";
import {
  Glasses,
  Plus,
  Minus,
  MoreVertical,
  X
} from "lucide-react";

function OrderSection({
  activeDraftId,
  itemCount,
  cart,
  updateQuantity,
  toggleLens,
  removeProduct
}) {
  return (
    <div className="pos-card order-section">

      <div className="order-heading">

        <div className="order-title">
          <h3>Order #{activeDraftId}</h3>

          <span className="draft-status">
            Draft
          </span>

          <span className="unit-count">
            {itemCount} unit(s)
          </span>
        </div>

        <div className="order-actions">
          <button className="new-draft-button">
            + New Draft
          </button>

          <button className="more-button">
            <MoreVertical size={19} />
          </button>
        </div>

      </div>

      <div className="order-products">

        {cart.map((item) => (

          <div className="order-product" key={item.id}>

            <div className={`order-product-image ${item.color}`}>
              <Glasses size={40} />
            </div>

            <div className="order-product-details">
              <h4>{item.name}</h4>

              <p>{item.code} • Premium Collection</p>

              <div className="order-price">

                <strong>
                  ₹{item.price.toLocaleString("en-IN")}
                </strong>

                <div className="quantity-control">

                  <button onClick={() => updateQuantity(item.id, -1)}>
                    <Minus size={13} />
                  </button>

                  <span>{item.quantity}</span>

                  <button onClick={() => updateQuantity(item.id, 1)}>
                    <Plus size={13} />
                  </button>

                </div>
              </div>
            </div>

            <div className="lens-section">

              <label>
                <input
                  type="checkbox"
                  checked={item.lens}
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
              className="remove-product"
              onClick={() => removeProduct(item.id)}
              title="Remove product"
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
