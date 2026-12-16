import React from "react";
import { Sparkles, TrendingUp } from "lucide-react";

import "./Auth.css";

const previewSkills = [
  { name: "Java", score: 85, color: "#c6f432" },
  { name: "SQL", score: 91, color: "#a9dcee" },
  { name: "React.js", score: 72, color: "#cdbcff" },
];

const ticker = ["Assess", "Analyse", "Improve", "Repeat"];

function AuthLayout({ tag, title, highlight, description, feature, children }) {
  return (
    <div className="au">
      {/* ---------- LEFT / SHOWCASE ---------- */}
      <section className="au-showcase">
        <div className="au-grid" />
        <div className="au-glow" />

        <div className="au-brand">
          <div className="au-logo">S</div>
          <div>
            <h2>skillsync</h2>
            <p>INTELLIGENCE PLATFORM</p>
          </div>
        </div>

        <div className="au-copy">
          <span className="au-chip">
            <Sparkles size={13} />
            {tag}
          </span>

          <h1>
            {title}
            <br />
            <em>{highlight}</em>
            <b>.</b>
          </h1>

          <p>{description}</p>
        </div>

        {/* floating preview card */}
        <div className="au-preview">
          <div className="au-preview-head">
            <span>SKILL SNAPSHOT</span>
            <i>
              <TrendingUp size={12} /> +12%
            </i>
          </div>

          {previewSkills.map((s) => (
            <div className="au-preview-row" key={s.name}>
              <span>{s.name}</span>
              <div className="au-bar">
                <div style={{ width: `${s.score}%`, background: s.color }} />
              </div>
              <strong>{s.score}</strong>
            </div>
          ))}
        </div>

        <div className="au-ticker">
          <div className="au-ticker-label">
            <span>✳</span>
            {feature}
          </div>

          <div className="au-ticker-run" aria-hidden="true">
            <div>
              {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
                <span key={i}>
                  {t}
                  <b>✦</b>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- RIGHT / FORM ---------- */}
      <section className="au-formside">
        <div className="au-card">{children}</div>
      </section>
    </div>
  );
}

export default AuthLayout;
