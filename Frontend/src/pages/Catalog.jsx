
import { useEffect, useState } from "react";
import CatalogView from "../components/CatalogView";
import { useNavigate } from "react-router-dom";
import { getApiData, API_ENDPOINTS } from "../services/api";


function Catalog() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Items");

  // Fetch products from TL API using JWT
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(
          "http://localhost:5000/api/catalogue",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await getApiData(API_ENDPOINTS.CATALOGUE);

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch products");
        }

        if (data.success && Array.isArray(data.products)) {
          const mappedProducts = data.products.map((item) => ({
            id: item.id,
            name: item.product_name,
            code: item.sku,
            price: item.price,
            category: item.category,
            color: (item.color || "").toLowerCase(),
            material: item.material || "",
            size: `${item.height || ""}–${item.width || ""}–${item.temple_length || ""}`
          }));

          setProducts(mappedProducts);
        } else {
          throw new Error("Invalid catalogue response");
        }
      } catch (err) {
        console.error("Catalogue API Error:", err);
        setError(err.message || "Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products
  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(query) ||
      (product.code || "").toLowerCase().includes(query);

    const matchesCategory =
      category === "All Items" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // Add product function
  const addProduct = (product) => {
    const productForPOS = {
      ...product,
      category:
        product.category === "Eyeglasses"
          ? "Frames"
          : product.category === "Sunglasses"
          ? "Shades"
          : product.category === "Contact Lenses"
          ? "Contacts"
          : product.category,
      catalogCategory: product.category
    };

    sessionStorage.setItem(
      "catalogProductToAdd",
      JSON.stringify(productForPOS)
    );

    navigate("/pos");
  };

  return (
    <CatalogView
      products={products}
      filteredProducts={filteredProducts}
      loading={loading}
      error={error}
      search={search}
      setSearch={setSearch}
      category={category}
      setCategory={setCategory}
      addProduct={addProduct}
    />
  );
}

export default Catalog;
