import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CustomersView from "../components/CustomersView";
import { getApiData, API_ENDPOINTS } from "../services/api";

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // FETCH ALL CUSTOMERS FROM API
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getApiData(
          `${API_ENDPOINTS.CUSTOMER}/all`
        );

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
        setError(err.message || "Unable to load customers.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // SELECT CUSTOMER AND SEND TO POS
  const handleSelectCustomer = async (customerId) => {
    try {
      const data = await getApiData(
        `${API_ENDPOINTS.CUSTOMER}/${customerId}`
      );

      if (data.success && data.customer) {
        const customer = {
          id: data.customer.id,
          name: `${data.customer.first_name || ""} ${data.customer.last_name || ""}`.trim(),
          phone: data.customer.mobile_number || "",
          email: "",
          points: 0,
          initials: `${data.customer.first_name?.[0] || ""}${data.customer.last_name?.[0] || ""}`.toUpperCase()
        };

        sessionStorage.setItem(
          "selectedCustomerForPOS",
          JSON.stringify(customer)
        );

        navigate("/pos");
      } else {
        throw new Error(data.message || "Unable to fetch customer details");
      }
    } catch (err) {
      console.error("Customer Details API Error:", err);
      alert(err.message || "Unable to select customer.");
    }
  };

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
      handleSelectCustomer={handleSelectCustomer}
    />
  );
}

export default Customers;