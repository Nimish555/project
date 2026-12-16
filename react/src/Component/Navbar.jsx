import React from "react";
import { useLocation } from "react-router-dom";
import { Menu, Search, Bell } from "lucide-react";

import { navigation } from "./navigation";

function getCrumb(pathname) {
  const path = pathname.toLowerCase();

  for (const section of navigation) {
    const link = section.links.find((l) => path.startsWith(l.path));

    if (link) {
      const group =
        section.title.charAt(0) + section.title.slice(1).toLowerCase();
      return `${group} / ${link.name}`;
    }
  }

  return "Workspace";
}

function Navbar({ userName, onMenu }) {
  const { pathname } = useLocation();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-btn menu-btn"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <p className="topbar-date">{today}</p>
          <p className="topbar-crumb">{getCrumb(pathname)}</p>
        </div>
      </div>

      <div className="topbar-right">
        <label className="search">
          <Search size={16} />
          <input placeholder="Search anything..." />
          <kbd>⌘ K</kbd>
        </label>

        <button className="icon-btn bell" aria-label="Notifications">
          <Bell size={18} />
          <i />
        </button>

        <div className="top-avatar">{userName.charAt(0).toUpperCase()}</div>
      </div>
    </header>
  );
}

export default Navbar;
