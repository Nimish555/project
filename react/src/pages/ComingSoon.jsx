import React from "react";
import { NavLink } from "react-router-dom";
import { Sparkles, ArrowLeft } from "lucide-react";

function ComingSoon({ title }) {
  return (
    <section className="soon">
      <div className="soon-icon">
        <Sparkles size={28} />
      </div>

      <span className="mono">UNDER CONSTRUCTION</span>

      <h1>{title}</h1>

      <p>
        This module is on the roadmap and will be built in an upcoming stage.
      </p>

      <NavLink to="/dashboard" className="soon-btn">
        <ArrowLeft size={16} />
        Back to Dashboard
      </NavLink>
    </section>
  );
}

export default ComingSoon;
