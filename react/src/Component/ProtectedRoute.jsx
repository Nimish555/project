import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

// Blocks pages for logged-out users. Optionally restrict by role:
//   <ProtectedRoute roles={["admin"]}> ... </ProtectedRoute>
function ProtectedRoute({ children, roles }) {
  const { user, loading, loggedOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="boot" role="status" aria-label="Loading">
        <span />
      </div>
    );
  }

  if (!user) {
    // Remember where the visitor was headed so login can send them back —
    // but not after an explicit logout.
    return (
      <Navigate to="/login" replace state={loggedOut ? null : { from: location }} />
    );
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
