
import { useEffect, useMemo, useState } from "react";
import POSView from "../components/POSView";
import {
  getActiveCart,
  addProductToCart,
  updateCartItemQuantity,
  removeCartItem,
  duplicateCartItem
} from "../services/quoteService";

// ORIGINAL DEMO PRODUCTS

const demoProducts = [
  {
    id: 1,
    name: "Tees By Fastrack White Wayfarer",
    code: "FT1716MFP10MWHV",
    price: 420,
    category: "Frames",
    catalogCategory: "Eyeglasses",
    color: "white",
    material: "TR90",
    size: "54–39–142"
  },
  {
    id: 2,
    name: "Ray-Ban RX5228",
    code: "RB5228-2000",
    price: 8500,
    category: "Frames",
    catalogCategory: "Eyeglasses",
    color: "black",
    material: "Acetate",
    size: "53–17–140"
  },
  {
    id: 3,
    name: "Titan Flex TF1024",
    code: "TF1024-GLD",
    price: 6500,
    category: "Frames",
    catalogCategory: "Eyeglasses",
    color: "gold",
    material: "Beta Titanium",
    size: "52–18–140"
  },
  {
    id: 4,
    name: "Fastrack P318BK1",
    code: "P318BK1",
    price: 4200,
    category: "Shades",
    catalogCategory: "Sunglasses",
    color: "dark",
    material: "Metal Alloy",
    size: "58–15–142"
  },
  {
    id: 5,
    name: "Titanium Collection 1132",
    code: "TC1132-SLV",
    price: 9800,
    category: "Frames",
    catalogCategory: "Eyeglasses",
    color: "silver",
    material: "Titanium",
    size: "50–19–145"
  },
  {
    id: 6,
    name: "Acuvue Oasys (6 Pack)",
    code: "CL-ACV-06",
    price: 1650,
    category: "Contacts",
    catalogCategory: "Contact Lenses",
    color: "blue",
    material: "Hydrogel",
    size: "BC 8.4"
  },
  {
    id: 7,
    name: "Vogue Eyewear VO5390",
    code: "VO5390-TRT",
    price: 7200,
    category: "Frames",
    catalogCategory: "Eyeglasses",
    color: "brown",
    material: "Acetate",
    size: "52–17–140"
  },
  {
    id: 8,
    name: "Titan Anti-Fog Care Kit",
    code: "ACC-CLN-01",
    price: 350,
    category: "Accessories",
    catalogCategory: "Accessories",
    color: "teal",
    material: "Microfiber",
    size: "Travel"
  }
];

const initialCustomer = {
  name: "Vikramaditya Rao",
  id: "CUST103115",
  phone: "+91 99870 55421",
  email: "vikram.rao@corp.in",
  points: 2100,
  initials: "VR"
};

const initialCustomers = [
  {
    name: "Deven Gandre",
    phone: "+91 98765 43210",
    id: "CUST02341",
    points: 850,
    email: "deven@example.com",
    initials: "DG"
  },
  {
    name: "Ananya Sharma",
    phone: "+91 98204 77112",
    id: "CUST02890",
    points: 1420,
    email: "ananya@example.com",
    initials: "AS"
  },
  initialCustomer
];

const draftOrders = [
  {
    id: "TEP-105966",
    customer: "Vikramaditya Rao",
    units: 7,
    amount: 41406,
    status: "Active",
    cart: [
      { ...demoProducts[1], quantity: 1, lens: true, lensPrice: 990 },
      { ...demoProducts[2], quantity: 1, lens: false, lensPrice: 0 },
      { ...demoProducts[0], quantity: 5, lens: false, lensPrice: 0 }
    ]
  },
  {
    id: "TEP-102938",
    customer: "Vikramaditya Rao",
    units: 2,
    amount: 15824,
    status: "Held",
    cart: [
      { ...demoProducts[2], quantity: 2, lens: false, lensPrice: 0 }
    ]
  },
  {
    id: "TEP-102937",
    customer: "Vikramaditya Rao",
    units: 7,
    amount: 35353,
    status: "Held",
    cart: [
      { ...demoProducts[3], quantity: 2, lens: false, lensPrice: 0 },
      { ...demoProducts[4], quantity: 5, lens: false, lensPrice: 0 }
    ]
  }
];

function POS() {
  // API PRODUCT STATES

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  // SELL POS STATES

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [cartLoading, setCartLoading] = useState(true);
  const [quoteId, setQuoteId] = useState(null);

  const [cart, setCart] = useState(() => {
    const savedCart = sessionStorage.getItem("posCart");

    if (savedCart) {
      try {
        return JSON.parse(savedCart);
      } catch (error) {
        console.error("Error loading saved cart:", error);
      }
    }

    return [
      { ...demoProducts[1], quantity: 1, lens: true, lensPrice: 990 },
      { ...demoProducts[2], quantity: 1, lens: false, lensPrice: 0 }
    ];
  });

  // SAVE CART IN SESSION STORAGE
  useEffect(() => {
    if (!cartLoading) {
      sessionStorage.setItem("posCart", JSON.stringify(cart));
    }
  }, [cart, cartLoading]);


  // FETCH ACTIVE CART FROM BACKEND
  useEffect(() => {
    const loadActiveCart = async () => {
      try {
        const data = await getActiveCart();

        if (data.success) {
          setQuoteId(data.quote_id);

          const formattedCart = data.cartItems.map((item) => ({
            ...item,
            name: item.product_name,
            code: item.sku,
            lens: false,
            lensPrice: 0
          }));

          setCart(formattedCart);
        }
      } catch (error) {
        console.error("Error fetching active cart:", error);
      } finally {
        setCartLoading(false);
      }
    };

    loadActiveCart();
  }, []);


  // CUSTOMER STATES
  const [showCustomerPanel, setShowCustomerPanel] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerTab, setCustomerTab] = useState("existing");
  const [selectedCustomer, setSelectedCustomer] = useState(initialCustomer);

  // RECEIVE CUSTOMER SELECTED FROM CUSTOMERS PAGE
  useEffect(() => {
    const storedCustomer = sessionStorage.getItem(
      "selectedCustomerForPOS"
    );

    if (storedCustomer) {
      try {
        const customer = JSON.parse(storedCustomer);

        setSelectedCustomer(customer);

        // Remove after receiving the customer
        sessionStorage.removeItem("selectedCustomerForPOS");
      } catch (error) {
        console.error("Error loading selected customer:", error);
      }
    }
  }, []);

  const [customers, setCustomers] = useState(initialCustomers);

  // PRESCRIPTION STATES

  const [showRxModal, setShowRxModal] = useState(false);
  const [rxStep, setRxStep] = useState(1);
  const [rxType, setRxType] = useState("Mid Myopia");
  const [rxUsage, setRxUsage] = useState("");
  const [showRxToast, setShowRxToast] = useState(false);

  const [prescription, setPrescription] = useState({
    rightSPH: "",
    rightCYL: "",
    rightAXIS: "",
    rightADD: "",
    leftSPH: "",
    leftCYL: "",
    leftAXIS: "",
    leftADD: "",
    doctorName: "",
    prescriptionDate: ""
  });

  // DRAFT ORDER STATES

  const [showDraftModal, setShowDraftModal] = useState(false);
  const [activeDraftId, setActiveDraftId] = useState("TEP-105966");

  // PAYMENT STATES

  const [paymentMode, setPaymentMode] = useState("Cash");
  const [coupon, setCoupon] = useState("TITAN1000");
  const [couponApplied, setCouponApplied] = useState(false);
  const [loyaltyApplied, setLoyaltyApplied] = useState(true);
  const [showPaymentMessage, setShowPaymentMessage] = useState(false);

  // NEW CUSTOMER STATE

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    email: ""
  });

  // FETCH PRODUCTS FROM API


    useEffect(() => {
      const fetchProducts = async () => {
        try {
          setProductsLoading(true);
          setProductsError("");

          const token = localStorage.getItem("token");

          const response = await fetch(
            "http://localhost:5000/api/catalogue",
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Failed to fetch products");
          }

          if (data.success && Array.isArray(data.products)) {
            const mappedProducts = data.products.map((item) => ({
              id: item.id,
              name: item.product_name,
              code: item.sku,
              price: item.price,
              category:
                item.category === "Eyeglasses"
                  ? "Frames"
                  : item.category === "Sunglasses"
                  ? "Shades"
                  : item.category === "Contact Lenses"
                  ? "Contacts"
                  : item.category,
              catalogCategory: item.category,
              color: (item.color || "").toLowerCase(),
              material: item.material || "",
              size: `${item.height || ""}–${item.width || ""}–${item.temple_length || ""}`,
              stock: item.stock,
              image: item.image
            }));

            setProducts(mappedProducts);
          } else {
            throw new Error(data.message || "Invalid catalogue response");
          }
        } catch (error) {
          console.error("Catalogue API Error:", error);
          setProductsError("Unable to load products.");
        } finally {
          setProductsLoading(false);
        }
      };

      fetchProducts();
    }, []);


  // FILTER PRODUCTS

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.code.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // ADD PRODUCT TO CART

  const addProduct = async (product) => {
    try {
      if (!quoteId) {
        console.error("Active cart is not available");
        return;
      }

      const data = await addProductToCart(
        quoteId,
        product.id,
        1
      );

      if (data.success) {
        setCart((previousCart) =>
          data.cartItems.map((item) => {
            const existingItem = previousCart.find(
              (previous) => previous.id === item.id
            );

            return {
              ...item,
              name: item.product_name,
              code: item.sku,
              lens: existingItem?.lens ?? false,
              lensPrice: existingItem?.lensPrice ?? 0
            };
          })
        );
      }
    } catch (error) {
      console.error("Error adding product to cart:", error);
    }
  };


  // RECEIVE PRODUCT FROM CATALOG PAGE

  useEffect(() => {
    if (!quoteId) return;

    const storedProduct = sessionStorage.getItem(
      "catalogProductToAdd"
    );

    if (storedProduct) {
      const product = JSON.parse(storedProduct);

      addProduct(product);

      sessionStorage.removeItem("catalogProductToAdd");
    }
  }, [quoteId]);

  // UPDATE PRODUCT QUANTITY

  const updateQuantity = async (id, amount) => {
    console.log("UPDATE QUANTITY CALLED");
    console.log("Product ID:", id);
    console.log("Quote ID:", quoteId);
    console.log("Current Cart:", cart);

    try {
      const currentItem = cart.find((item) => item.id === id);

      console.log("Current Item:", currentItem);

      if (!currentItem || !quoteId) {
        console.log("Missing currentItem or quoteId");
        return;
      }

      const newQuantity = currentItem.quantity + amount;

      console.log("New Quantity:", newQuantity);

      if (newQuantity <= 0) return;

      const data = await updateCartItemQuantity(
        quoteId,
        id,
        newQuantity
      );

      console.log("PATCH API RESPONSE:", data);

      if (data.success) {
        setCart((previousCart) =>
          previousCart.map((item) =>
            item.id === id
              ? { ...item, quantity: newQuantity }
              : item
          )
        );
      }

    } catch (error) {
      console.error("Error updating product quantity:", error);
    }
  };


  // TOGGLE LENS

  const toggleLens = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === id
          ? {
              ...item,
              lens: !item.lens,
              lensPrice: !item.lens ? 990 : 0
            }
          : item
      )
    );
  };

  // REMOVE PRODUCT

  const removeProduct = async (id) => {
    try {
      if (!quoteId) {
        console.error("Quote ID not found");
        return;
      }

      const data = await removeCartItem(quoteId, id);

      if (data.success) {
        setCart((previousCart) =>
          previousCart.filter((item) => item.id !== id)
        );

        console.log("Product removed successfully");
      }
    } catch (error) {
      console.error("Error removing product:", error);
    }
  };

  // DUPLICATE PRODUCT
  const duplicateProduct = async (id) => {
  try {
    if (!quoteId) {
      console.error("Quote ID not found");
      return;
    }

    const data = await duplicateCartItem(quoteId, id);

    if (data.success) {
      const updatedCart = data.cartItems.map((item) => ({
        ...item,
        name: item.product_name,
        code: item.sku,
        lens: false,
        lensPrice: 0
      }));

      setCart(updatedCart);

      console.log("Product duplicated successfully");
    }
  } catch (error) {
    console.error("Error duplicating product:", error);
  }
  };

  // PRESCRIPTION FUNCTIONS

  const openPrescription = () => {
    setRxStep(1);
    setRxUsage("");
    setRxType("Mid Myopia");
    setShowRxModal(true);
  };

  const updatePrescription = (field, value) => {
    setPrescription((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const savePrescription = () => {
    if (!rxUsage) {
      alert("Please select prescription usage.");
      return;
    }

    setRxStep(5);
    setShowRxToast(true);

    window.setTimeout(() => {
      setShowRxToast(false);
    }, 3000);
  };

  // RESUME DRAFT

  const resumeDraft = (draft) => {
    setCart(
      draft.cart.map((item) => ({ ...item }))
    );

    setActiveDraftId(draft.id);
    setShowDraftModal(false);
  };

  // FILTER CUSTOMERS

  const filteredCustomers = customers.filter((customer) => {
    const searchValue = customerSearch.toLowerCase();

    return (
      customer.name.toLowerCase().includes(searchValue) ||
      customer.phone.toLowerCase().includes(searchValue) ||
      customer.id.toLowerCase().includes(searchValue) ||
      customer.email.toLowerCase().includes(searchValue)
    );
  });

  // SELECT CUSTOMER

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerPanel(false);
    setCustomerSearch("");
    setCustomerTab("existing");
  };

  // CREATE NEW CUSTOMER

  const handleNewCustomer = (e) => {
    e.preventDefault();

    if (!newCustomer.name.trim() || !newCustomer.phone.trim()) {
      alert("Please enter customer name and mobile number.");
      return;
    }

    const customer = {
      ...newCustomer,
      id: `CUST${Date.now().toString().slice(-6)}`,
      points: 0,
      initials: newCustomer.name
        .trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    };

    setCustomers((previous) => [...previous, customer]);

    selectCustomer(customer);

    setNewCustomer({
      name: "",
      phone: "",
      email: ""
    });
  };

  // BILL CALCULATIONS

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + (item.price + item.lensPrice) * item.quantity,
        0
      ),
    [cart]
  );

  const discount =
    (couponApplied ? 1000 : 0) +
    (loyaltyApplied ? 2100 : 0);

  const taxableAmount = Math.max(0, subtotal - discount);
  const gst = taxableAmount * 0.18;
  const total = taxableAmount + gst;

  const itemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // PAYMENT FUNCTION

  const handlePayment = () => {
    if (cart.length === 0) {
      alert("Please add products before collecting payment.");
      return;
    }

    setShowPaymentMessage(true);
  };

  // CALL POS VIEW COMPONENT

  return (
    <POSView
      search={search}
      setSearch={setSearch}
      category={category}
      setCategory={setCategory}
      productsLoading={productsLoading}
      productsError={productsError}
      filteredProducts={filteredProducts}
      addProduct={addProduct}
      selectedCustomer={selectedCustomer}
      setShowCustomerPanel={setShowCustomerPanel}
      openPrescription={openPrescription}
      setShowDraftModal={setShowDraftModal}
      activeDraftId={activeDraftId}
      itemCount={itemCount}
      cart={cart}
      updateQuantity={updateQuantity}
      toggleLens={toggleLens}
      removeProduct={removeProduct}
      duplicateProduct={duplicateProduct}
      subtotal={subtotal}
      discount={discount}
      gst={gst}
      total={total}
      coupon={coupon}
      setCoupon={setCoupon}
      couponApplied={couponApplied}
      setCouponApplied={setCouponApplied}
      loyaltyApplied={loyaltyApplied}
      setLoyaltyApplied={setLoyaltyApplied}
      paymentMode={paymentMode}
      setPaymentMode={setPaymentMode}
      handlePayment={handlePayment}
      showCustomerPanel={showCustomerPanel}
      customerTab={customerTab}
      setCustomerTab={setCustomerTab}
      customerSearch={customerSearch}
      setCustomerSearch={setCustomerSearch}
      filteredCustomers={filteredCustomers}
      selectCustomer={selectCustomer}
      newCustomer={newCustomer}
      setNewCustomer={setNewCustomer}
      handleNewCustomer={handleNewCustomer}
      showRxModal={showRxModal}
      setShowRxModal={setShowRxModal}
      rxStep={rxStep}
      setRxStep={setRxStep}
      rxType={rxType}
      setRxType={setRxType}
      rxUsage={rxUsage}
      setRxUsage={setRxUsage}
      prescription={prescription}
      updatePrescription={updatePrescription}
      savePrescription={savePrescription}
      showRxToast={showRxToast}
      showDraftModal={showDraftModal}
      draftOrders={draftOrders}
      resumeDraft={resumeDraft}
      showPaymentMessage={showPaymentMessage}
      setShowPaymentMessage={setShowPaymentMessage}
    />
  );
}

export default POS;
