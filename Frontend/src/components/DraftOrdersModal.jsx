
import React from "react";
import { X } from "lucide-react";

function DraftOrdersModal({
  showDraftModal,
  setShowDraftModal,
  draftOrders,
  resumeDraft
}) {
  if (!showDraftModal) return null;

  return (
    <div className="draft-overlay">
      <button
        className="draft-backdrop"
        aria-label="Close drafts"
        onClick={() => setShowDraftModal(false)}
      />

      <section
        className="draft-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Held and Draft Orders"
      >
        <header className="draft-modal-header">
          <h2>Held &amp; Draft Orders</h2>

          <button
            onClick={() => setShowDraftModal(false)}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </header>

        <div className="draft-modal-list">
          {draftOrders.map((draft) => (
            <button
              key={draft.id}
              className={`draft-order-row ${
                draft.status === "Active" ? "draft-current" : ""
              }`}
              onClick={() => resumeDraft(draft)}
            >
              <span className="draft-order-description">
                <strong>
                  Order #{draft.id} ({draft.status})
                </strong>

                <small>
                  {draft.customer} • {draft.units} unit(s) • ₹
                  {draft.amount.toLocaleString("en-IN")}
                </small>
              </span>

              <span className="draft-row-action">
                {draft.status === "Active" ? "Current" : "Resume →"}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DraftOrdersModal;
