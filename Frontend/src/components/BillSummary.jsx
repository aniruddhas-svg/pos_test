
import React from "react";
import {
  MapPin,
  QrCode,
  CreditCard,
  Wallet,
  Clock,
  ArrowRight
} from "lucide-react";

function BillSummary({
  subtotal,
  discount,
  gst,
  total,
  coupon,
  setCoupon,
  couponApplied,
  setCouponApplied,
  loyaltyApplied,
  setLoyaltyApplied,
  paymentMode,
  setPaymentMode,
  handlePayment
}) {
  return (
    <aside className="bill-summary">

      <div className="bill-heading">
        <h3>Bill Summary</h3>

        <button className="store-button">
          <MapPin size={15} />
          Vashi Store
        </button>
      </div>

      <div className="bill-breakdown">

        <div className="bill-row">
          <span>Frames & Items</span>
          <strong>
            ₹{subtotal.toLocaleString("en-IN", {
              maximumFractionDigits: 0
            })}
          </strong>
        </div>

        <div className="bill-row">
          <span>Lenses & Coatings</span>
          <strong>Included above</strong>
        </div>

        <div className="bill-row promo-row">
          <span>Promo & Loyalty</span>
          <strong>
            -₹{discount.toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="bill-row">
          <span>GST (18%)</span>
          <strong>
            ₹{gst.toLocaleString("en-IN", {
              maximumFractionDigits: 0
            })}
          </strong>
        </div>

        <div className="bill-total">
          <div>
            <span>Total Payable</span>
            <small>Inclusive of all taxes</small>
          </div>

          <strong>
            ₹{Math.round(total).toLocaleString("en-IN")}
          </strong>
        </div>

      </div>

      {/* COUPON */}

      <div className="coupon-section">
        <input
          value={coupon}
          onChange={(e) => setCoupon(e.target.value)}
          placeholder="Enter coupon code"
        />

        <button
          onClick={() => {
            if (coupon.trim()) {
              setCouponApplied(!couponApplied);
            }
          }}
        >
          {couponApplied ? "Remove" : "Apply"}
        </button>
      </div>

      {/* LOYALTY POINTS */}

      <label className="loyalty-section">
        <input
          type="checkbox"
          checked={loyaltyApplied}
          onChange={(e) => setLoyaltyApplied(e.target.checked)}
        />

        <span>Use Encircle (2100 pts)</span>

        <strong>-₹2,100</strong>
      </label>

      {/* PAYMENT MODE */}

      <h4 className="payment-heading">
        Select Payment Mode
      </h4>

      <div className="payment-grid">

        <button
          className={paymentMode === "UPI / QR" ? "payment-active" : ""}
          onClick={() => setPaymentMode("UPI / QR")}
        >
          <QrCode size={17} />
          UPI / QR
        </button>

        <button
          className={paymentMode === "Card / EDC" ? "payment-active" : ""}
          onClick={() => setPaymentMode("Card / EDC")}
        >
          <CreditCard size={17} />
          Card / EDC
        </button>

        <button
          className={paymentMode === "Cash" ? "payment-active" : ""}
          onClick={() => setPaymentMode("Cash")}
        >
          <Wallet size={17} />
          Cash
        </button>

        <button
          className={paymentMode === "50% Advance" ? "payment-active" : ""}
          onClick={() => setPaymentMode("50% Advance")}
        >
          <Clock size={17} />
          50% Advance
        </button>

      </div>

      {/* COLLECT PAYMENT */}

      <button
        className="collect-button"
        onClick={handlePayment}
      >
        Collect Payment & Print
        <ArrowRight size={19} />
      </button>

    </aside>
  );
}

export default BillSummary;
