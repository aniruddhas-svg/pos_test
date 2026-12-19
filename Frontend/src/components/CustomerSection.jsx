import React from "react";
import { CheckCircle } from "lucide-react";

function CustomerSection({
  selectedCustomer,
  setShowCustomerPanel,
  openPrescription,
  setShowDraftModal
}) {
  return (
    <div className="pos-card customer-section">

      <div className="customer-avatar">
        {selectedCustomer.initials}
      </div>

      <div className="customer-details">
        <div className="customer-name">

          <h3>{selectedCustomer.name}</h3>

          <span className="customer-id">
            {selectedCustomer.id}
          </span>

          <span className="loyalty-badge">
            {selectedCustomer.points} Encircle pts
          </span>

        </div>

        <p>
          {selectedCustomer.phone} • {selectedCustomer.email}
        </p>
      </div>

      <button
        className="switch-button"
        onClick={() => setShowCustomerPanel(true)}
      >
        Switch ›
      </button>

      <button
        className="rx-button"
        onClick={openPrescription}
      >
        <CheckCircle size={16} />
        Customer Rx ✓
      </button>

      <button
        className="draft-button"
        onClick={() => setShowDraftModal(true)}
      >
        Drafts (3)
      </button>

    </div>
  );
}

export default CustomerSection;
