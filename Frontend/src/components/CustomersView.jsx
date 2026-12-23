
import { Search, Users, UserRound } from "lucide-react";

import POSSidebar from "./POSSidebar";
import "../styles/POS.css";

function CustomersView({
  customers,
  filteredCustomers,
  loading,
  error,
  search,
  setSearch,
  handleSelectCustomer
}) {
  return (
    <div className="pos-layout">
      <POSSidebar />

      <main className="pos-main">
        <div className="pos-content customers-page">

          <div className="customers-header">
            <div>
              <h1>Customer Directory & Encircle</h1>
              <p>Select a customer card to attach to the active order.</p>
            </div>

            <div className="customers-count">
              <Users size={20} />
              <span>{customers.length} Customers</span>
            </div>
          </div>

          <div className="customers-toolbar">
            <div className="customers-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search by customer name, mobile number or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="customers-table-card">
            {/* <div className="customers-table-heading">
              <h3>Customer List</h3>
              <span>{filteredCustomers.length} results</span>
            </div> */}

            {loading ? (
              <p className="customers-message">Loading customers...</p>
            ) : error ? (
              <p className="customers-message customers-error">
                {error}
              </p>
            ) : filteredCustomers.length === 0 ? (
              <p className="customers-message">
                No customers found.
              </p>
            ) : (
              <div className="customers-table-wrapper">
                <table className="customers-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Customer ID</th>
                      <th>Mobile Number</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        onClick={() => handleSelectCustomer(customer.id)}
                        style={{ cursor: "pointer" }}
                      >
                        <td>
                          <div className="customer-name-cell">
                            <div className="customer-avatar">
                              <UserRound size={18} />
                            </div>

                            <strong>{customer.name}</strong>
                          </div>
                        </td>

                        <td>{customer.id}</td>

                        <td>{customer.mobile || "Not available"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default CustomersView;
