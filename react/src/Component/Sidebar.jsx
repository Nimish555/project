import React from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";

import { navigation } from "./navigation";

function Sidebar({ open, onClose, userName, role, onLogout }) {
  return (
    <aside className={`dock ${open ? "open" : ""}`}>
      <div className="dock-brand">
        <div className="dock-logo">S</div>

        <div className="dock-brand-text">
          <h2>skillsync</h2>
          <p>INTELLIGENCE PLATFORM</p>
        </div>

        <button className="dock-close" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="dock-nav">
        {[...navigation, ...(role === "admin" ? [{ title: "ADMIN", links: [{ name: "Admin Panel", path: "/admin", icon: LogOut }] }] : [])].map((section) => (
          <div className="dock-section" key={section.title}>
            <p className="dock-heading">{section.title}</p>

            {section.links.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  className={({ isActive }) =>
                    `dock-link ${isActive ? "active" : ""}`
                  }
                  onClick={onClose}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span className="dock-label">{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="dock-user">
        <div className="dock-avatar">{userName.charAt(0).toUpperCase()}</div>

        <div className="dock-user-info">
          <h4>{userName}</h4>
          <p>{role === "admin" ? "Admin Account" : "Student Account"}</p>
        </div>

        <button className="dock-logout" title="Logout" onClick={onLogout}>
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
