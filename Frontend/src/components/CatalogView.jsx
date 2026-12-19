
import { Glasses, Plus } from "lucide-react";

import POSSidebar from "./POSSidebar";
import "../styles/POS.css";

function CatalogView({
  filteredProducts,
  loading,
  error,
  search,
  setSearch,
  category,
  setCategory,
  addProduct
}) {
  return (
    <div className="pos-layout">
      <POSSidebar />

      <main className="pos-main">
        <div className="pos-content catalog-view">
          <section className="catalog-page">
            <div className="catalog-page-header">
              <div>
                <h1>Eyewear &amp; Optical Catalog</h1>
                <p>
                  Browse the available eyewear and optical products.
                </p>
              </div>

              <div className="catalog-page-filters">
                {[
                  "All Items",
                  "Eyeglasses",
                  "Sunglasses",
                  "Contact Lenses",
                  "Accessories"
                ].map((item) => (
                  <button
                    key={item}
                    className={category === item ? "selected" : ""}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
                
            <div className="catalog-page-search">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product name or item code..."
                aria-label="Search catalog"
              />
            </div>

            <div className="catalog-page-grid">
              {loading ? (
                <p>Loading products...</p>
              ) : error ? (
                <p className="catalog-empty">{error}</p>
              ) : (
                <>
                  {filteredProducts.map((product) => (
                    <article
                      className="catalog-item-card"
                      key={product.id}
                    >
                      <div className={`catalog-item-image ${product.color}`}>
                        <Glasses size={55} strokeWidth={1.35} />
                      </div>

                      <div className="catalog-item-meta">
                        <span>{product.category}</span>
                        <small>{product.code}</small>
                      </div>

                      <h3>{product.name}</h3>

                      <div className="catalog-item-tags">
                        <span>{product.material}</span>
                        <span>{product.size}</span>
                      </div>

                      <div className="catalog-item-footer">
                        <strong>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </strong>

                        <button onClick={() => addProduct(product)}>
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </article>
                  ))}

                  {filteredProducts.length === 0 && (
                    <p className="catalog-empty">
                      No products match your search.
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default CatalogView;
