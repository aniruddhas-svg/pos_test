
import React from "react";
import { X } from "lucide-react";

function CustomerPanel({
  showCustomerPanel,
  setShowCustomerPanel,
  customerTab,
  setCustomerTab,
  customerSearch,
  setCustomerSearch,
  filteredCustomers,
  selectedCustomer,
  selectCustomer,
  newCustomer,
  setNewCustomer,
  handleNewCustomer
}) {
  if (!showCustomerPanel) return null;

  return (
    <div className="customer-panel-overlay">
      <div
        className="customer-panel-backdrop"
        onClick={() => setShowCustomerPanel(false)}
      />

      <div className="customer-panel" role="dialog" aria-modal="true">
        <div className="customer-panel-header">
          <div>
            <h2>Select or Add Customer</h2>
            <p>Tap a customer card to attach to active order</p>
          </div>

          <button
            className="close-customer-panel"
            onClick={() => setShowCustomerPanel(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="customer-panel-tabs">
          <button
            className={customerTab === "existing" ? "tab-active" : ""}
            onClick={() => setCustomerTab("existing")}
          >
            Search Existing
          </button>

          <button
            className={customerTab === "new" ? "tab-active" : ""}
            onClick={() => setCustomerTab("new")}
          >
            + New Customer
          </button>
        </div>

        {customerTab === "existing" && (
          <div className="customer-panel-content">
            <input
              type="text"
              className="customer-search-input"
              placeholder="Search mobile, name, email or ID..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
            />

            <div className="customer-list">
              {filteredCustomers.map((customer) => (
                <button
                  key={customer.id}
                  className={`customer-list-card ${
                    selectedCustomer.id === customer.id
                      ? "selected-customer"
                      : ""
                  }`}
                  onClick={() => selectCustomer(customer)}
                >
                  <div className="customer-list-info">
                    <strong>{customer.name}</strong>
                    <span>
                      {customer.phone} • {customer.id}
                    </span>
                  </div>

                  <span className="customer-points">
                    {customer.points} pts
                  </span>
                </button>
              ))}

              {filteredCustomers.length === 0 && (
                <p className="customer-not-found">
                  No customers found.
                </p>
              )}
            </div>
          </div>
        )}

        {customerTab === "new" && (
          <form
            className="new-customer-form"
            onSubmit={handleNewCustomer}
          >
            <h3>Add New Customer</h3>

            <label>Customer Name</label>
            <input
              type="text"
              placeholder="Enter customer name"
              value={newCustomer.name}
              onChange={(e) =>
                setNewCustomer({
                  ...newCustomer,
                  name: e.target.value
                })
              }
              required
            />

            <label>Mobile Number</label>
            <input
              type="tel"
              placeholder="Enter mobile number"
              value={newCustomer.phone}
              onChange={(e) =>
                setNewCustomer({
                  ...newCustomer,
                  phone: e.target.value
                })
              }
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter email address"
              value={newCustomer.email}
              onChange={(e) =>
                setNewCustomer({
                  ...newCustomer,
                  email: e.target.value
                })
              }
            />

            <button
              type="submit"
              className="save-customer-button"
            >
              Save Customer
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default CustomerPanel;
