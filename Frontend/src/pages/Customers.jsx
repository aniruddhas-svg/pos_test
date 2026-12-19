
import { useEffect, useMemo, useState } from "react";
import CustomersView from "../components/CustomersView";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // FETCH CUSTOMERS FROM API
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/customer"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch customers");
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.customerData)) {
          const mappedCustomers = data.customerData.map((item) => ({
            id: item.id,
            firstName: item.first_name || "",
            lastName: item.last_name || "",
            name: `${item.first_name || ""} ${item.last_name || ""}`.trim(),
            mobile: item.mobile_number || ""
          }));

          setCustomers(mappedCustomers);
        } else {
          throw new Error(data.message || "Invalid customer response");
        }
      } catch (err) {
        console.error("Customer API Error:", err);
        setError("Unable to load customers.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // FILTER CUSTOMERS
  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) => {
      return (
        customer.name.toLowerCase().includes(query) ||
        customer.mobile.toLowerCase().includes(query) ||
        String(customer.id).toLowerCase().includes(query)
      );
    });
  }, [customers, search]);

  // CALL CUSTOMERS VIEW
  return (
    <CustomersView
      customers={customers}
      filteredCustomers={filteredCustomers}
      loading={loading}
      error={error}
      search={search}
      setSearch={setSearch}
    />
  );
}

export default Customers;
