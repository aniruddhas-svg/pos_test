
import React from "react";
import { CheckCircle } from "lucide-react";

function PaymentModal({
  showPaymentMessage,
  setShowPaymentMessage,
  paymentMode,
  total
}) {
  if (!showPaymentMessage) return null;

  return (
    <div className="payment-overlay">
      <div className="payment-modal">
        <CheckCircle size={45} color="#008c95" />

        <h2>Payment Ready</h2>

        <p>
          Demo order is ready for payment collection.
        </p>

        <p>
          Payment Mode: <strong>{paymentMode}</strong>
        </p>

        <h3>
          ₹{Math.round(total).toLocaleString("en-IN")}
        </h3>

        <button onClick={() => setShowPaymentMessage(false)}>
          Close
        </button>
      </div>
    </div>
  );
}

export default PaymentModal;
