
import React from "react";
import {
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

function PrescriptionModal({
  showRxModal,
  setShowRxModal,
  selectedCustomer,
  rxStep,
  setRxStep,
  rxType,
  setRxType,
  rxUsage,
  setRxUsage,
  prescription,
  updatePrescription,
  savePrescription
}) {
  if (!showRxModal) return null;

  return (
    <div className="rx-overlay">
      <button
        className="rx-backdrop"
        aria-label="Close prescription"
        onClick={() => setShowRxModal(false)}
      />

      <section
        className="rx-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Customer prescription"
      >
        <header className="rx-modal-header">
          <div>
            <h2>Customer Prescription</h2>
            <p>{selectedCustomer.name} • {selectedCustomer.id}</p>
          </div>

          <button
            className="rx-close"
            onClick={() => setShowRxModal(false)}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </header>

        <div className="rx-step-indicator">
          {[1, 2, 3, 4, 5].map((step) => (
            <span
              key={step}
              className={rxStep >= step ? "rx-step-active" : ""}
            >
              {step}
            </span>
          ))}
        </div>

        {rxStep === 1 && (
          <div className="rx-screen">
            <h3>Select Prescription Type</h3>
            <p>Choose the prescription category to continue.</p>

            <div className="rx-choice-grid">
              <button
                onClick={() => {
                  setRxType("Mid Myopia");
                  setRxStep(2);
                }}
              >
                <strong>Mid Myopia</strong>
                <span>Enter mid myopia details</span>
                <ChevronRight />
              </button>

              <button
                onClick={() => {
                  setRxType("Progressive");
                  setRxStep(3);
                }}
              >
                <strong>Progressive</strong>
                <span>Enter progressive details</span>
                <ChevronRight />
              </button>
            </div>
          </div>
        )}

        {(rxStep === 2 || rxStep === 3) && (
          <div className="rx-screen">
            <div className="rx-screen-heading">
              <div>
                <h3>
                  {rxStep === 2 ? "Mid Myopia" : "Progressive"} Prescription
                </h3>
                <p>Enter the right-eye and left-eye values.</p>
              </div>

              <span className="rx-type-pill">{rxType}</span>
            </div>

            <div className="rx-table-wrap">
              <div className="rx-table-row rx-table-header">
                <span>Eye</span>
                <span>SPH</span>
                <span>CYL</span>
                <span>AXIS</span>
                <span>ADD</span>
              </div>

              {["right", "left"].map((eye) => (
                <div className="rx-table-row" key={eye}>
                  <strong>{eye === "right" ? "OD" : "OS"}</strong>

                  {["SPH", "CYL", "AXIS", "ADD"].map((field) => (
                    <input
                      key={field}
                      aria-label={`${eye} ${field}`}
                      placeholder="-"
                      value={prescription[eye + field]}
                      onChange={(event) =>
                        updatePrescription(
                          eye + field,
                          event.target.value
                        )
                      }
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="rx-navigation">
              <button
                className="rx-back-button"
                onClick={() => setRxStep(rxStep === 3 ? 2 : 1)}
              >
                <ChevronLeft size={16} /> Back
              </button>

              {rxStep === 2 ? (
                <button
                  className="rx-next-button"
                  onClick={() => {
                    setRxType("Progressive");
                    setRxStep(3);
                  }}
                >
                  Next: Progressive <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  className="rx-next-button"
                  onClick={() => setRxStep(4)}
                >
                  Next: Usage <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {rxStep === 4 && (
          <div className="rx-screen">
            <h3>Prescription Usage</h3>
            <p>Select how the customer will use this prescription.</p>

            <label className="rx-field-label" htmlFor="rx-usage">
              Usage
            </label>

            <select
              id="rx-usage"
              className="rx-usage-select"
              value={rxUsage}
              onChange={(event) => setRxUsage(event.target.value)}
            >
              <option value="">Select Usage</option>
              <option value="Distance + Computer">
                1. Distance + Computer
              </option>
              <option value="Single Vision Distance">
                2. Single Vision Distance
              </option>
              <option value="Progressive/Multifocal">
                3. Progressive/Multifocal
              </option>
            </select>

            <div className="rx-extra-fields">
              <label>
                Doctor Name
                <input
                  value={prescription.doctorName}
                  onChange={(event) =>
                    updatePrescription("doctorName", event.target.value)
                  }
                  placeholder="Enter doctor name"
                />
              </label>

              <label>
                Prescription Date
                <input
                  type="date"
                  value={prescription.prescriptionDate}
                  onChange={(event) =>
                    updatePrescription("prescriptionDate", event.target.value)
                  }
                />
              </label>
            </div>

            <div className="rx-navigation">
              <button
                className="rx-back-button"
                onClick={() =>
                  setRxStep(rxType === "Progressive" ? 3 : 2)
                }
              >
                <ChevronLeft size={16} /> Back
              </button>

              <button
                className="rx-next-button"
                onClick={savePrescription}
              >
                Save Prescription <CheckCircle size={16} />
              </button>
            </div>
          </div>
        )}

        {rxStep === 5 && (
          <div className="rx-success-screen">
            <CheckCircle size={54} />
            <h2>Prescription saved successfully!</h2>
            <p>
              The prescription has been saved for {selectedCustomer.name}.
            </p>

            <div className="rx-summary-line">
              <strong>Type</strong>
              <span>{rxType}</span>
            </div>

            <div className="rx-summary-line">
              <strong>Usage</strong>
              <span>{rxUsage}</span>
            </div>

            <button
              className="rx-next-button"
              onClick={() => setShowRxModal(false)}
            >
              Done
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default PrescriptionModal;
