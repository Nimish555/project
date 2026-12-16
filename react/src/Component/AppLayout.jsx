import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";

import "./Layout.css";

function AppLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = user?.fullName || "Student";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="dash">
      {menuOpen && (
        <div className="dock-overlay" onClick={() => setMenuOpen(false)} />
      )}

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        userName={userName}
        role={user?.role}
        onLogout={handleLogout}
      />

      <main className="main">
        <Navbar userName={userName} onMenu={() => setMenuOpen(true)} />
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
