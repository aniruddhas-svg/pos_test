import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  ShoppingCart,
  LayoutGrid,
  UserRound,
  Glasses,
  RotateCcw,
  ClipboardList,
  LogOut
} from "lucide-react";

function POSSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const activePage = location.pathname;

  const logout = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout API failed");
      }

      console.log("Backend Logout API:", data);

    } catch (error) {
      console.error("Logout API Error:", error);

    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/");
    }
  };

  return (
    <aside className="pos-sidebar">
      <div className="brand">
        <strong>TITAN</strong>
        <span>EYE+</span>
      </div>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activePage === "/pos" ? "active" : ""}`}
          onClick={() => navigate("/pos")}
        >
          <ShoppingCart size={21} />
          <span>Sell POS</span>
          <small>F1</small>
        </button>

        <button
          className={`nav-item ${activePage === "/catalog" ? "active" : ""}`}
          onClick={() => navigate("/catalog")}
        >
          <LayoutGrid size={21} />
          <span>Catalog</span>
          <small>F2</small>
        </button>

        <button
          className={`nav-item ${activePage === "/customers" ? "active" : ""}`}
          onClick={() => navigate("/customers")}
        >
          <UserRound size={21} />
          <span>Customers</span>
          <small>F3</small>
        </button>

        <button className="nav-item" onClick={() => navigate("/pos")}>
          <Glasses size={21} />
          <span>Rx Records</span>
          <small>F4</small>
        </button>
        
        <button className="nav-item" onClick={() => navigate("/pos")}>
          <RotateCcw size={21} />
          <span>Returns</span>
          <small>F5</small>
        </button>

        <button className="nav-item" onClick={() => navigate("/pos")}>
          <ClipboardList size={21} />
          <span>Orders</span>
          <small>F6</small>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="store-status">
          <span className="status-dot"></span>
          POS-04
        </div>

        <button
          className="sidebar-logout"
          onClick={logout}
          title="Logout"
        >
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
}

export default POSSidebar;
