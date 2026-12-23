
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import CatalogView from "../components/CatalogView";
import { getApiData, API_ENDPOINTS } from "../services/api";

function Catalog() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Items");

  // FETCH PRODUCTS FROM API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

    const endpoint =
      category === "All Items"
        ? API_ENDPOINTS.CATALOGUE
        : `${API_ENDPOINTS.CATALOGUE}?category=${encodeURIComponent(category)}`;

    const data = await getApiData(endpoint);

        if (data.success && Array.isArray(data.products)) {
          const mappedProducts = data.products.map((item) => ({
            id: item.id,
            name: item.product_name,
            code: item.sku,
            price: item.price,
            category: item.category,
            color: (item.color || "").toLowerCase(),
            material: item.material || "",
            size: `${item.height || ""}-${item.width || ""}-${item.temple_length || ""}`
          }));

          setProducts(mappedProducts);
        } else {
          throw new Error(data.message || "Invalid catalogue response");
        }
      } catch (err) {
        console.error("Catalogue API Error:", err);
        setError(err.message || "Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  // FILTER PRODUCTS
  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(query) ||
      (product.code || "").toLowerCase().includes(query);

    const matchesCategory =
      category === "All Items" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // ADD PRODUCT TO POS

  const addProduct = async (product) => {
    try {
      // FETCH COMPLETE PRODUCT DETAILS BY ID
      const data = await getApiData(
        `${API_ENDPOINTS.CATALOGUE}/${product.id}`
      );

      if (!data.success || !data.id) {
        throw new Error(data.message || "Unable to fetch product details");
      }

      // MAP API RESPONSE FOR POS
      const productForPOS = {
        id: data.id,
        name: data.product_name,
        code: data.sku,
        price: data.price,
        category:
          data.category === "Eyeglasses"
            ? "Frames"
            : data.category === "Sunglasses"
            ? "Shades"
            : data.category === "Contact Lenses"
            ? "Contacts"
            : data.category,
        catalogCategory: data.category,
        color: (data.color || "").toLowerCase(),
        material: data.material || "",
        size: `${data.height || ""}-${data.width || ""}-${data.temple_length || ""}`,
        stock: data.stock,
        image: data.image
      };

      // STORE PRODUCT FOR POS
      sessionStorage.setItem(
        "catalogProductToAdd",
        JSON.stringify(productForPOS)
      );

      navigate("/pos");

    } catch (err) {
      console.error("Product Details API Error:", err);
      alert(err.message || "Unable to add product.");
    }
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
