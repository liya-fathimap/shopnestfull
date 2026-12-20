
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import Contact from "./pages/Contact";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/$/, "");

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          throw new Error(
            errorBody.error?.message || "Unable to load products"
          );
        }

        const { data } = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("The products API returned an invalid response");
        }
        if (!cancelled) setProducts(data);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || "Unable to load products. Please try again later.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/products"
          element={
            <Products
              products={products}
              loading={loading}
              error={error}
            />
          }
        />

        <Route
          path="/products/:id"
          element={
            <ProductDetail
              products={products}
              loading={loading}
            />
          }
        />

        <Route path="/cart" element={<CartPage />} />

        <Route path="/contact" element={<Contact />} />

        <Route
          path="*"
          element={
            <div className="container py-5 text-center">
              <h2>404 - Page Not Found</h2>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;
