import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

import {
  Code2,
  BrainCircuit,
  Map,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  Trophy,
  Zap,
  Clock3,
  CheckCircle2,
  Flame,
  Activity,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { api } from "../services/api";
import "./Dashboard.css";

/* ---------- small helpers ---------- */

// Animated counter (eased)
function Counter({ value, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const end = Number(value);
    const duration = 1200;
    const t0 = performance.now();
    let raf;

    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(end * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
}

// Circular score gauge
function ScoreRing({ value }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  const r = 70;
  const c = 2 * Math.PI * r;

  return (
    <div className="ring">
      <svg viewBox="0 0 180 180">
        <circle className="ring-track" cx="90" cy="90" r={r} />
        <circle
          className="ring-fill"
          cx="90"
          cy="90"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={ready ? c * (1 - value / 100) : c}
        />
      </svg>
      <div className="ring-center">
        <strong>
          <Counter value={value} />
          <small>%</small>
        </strong>
        <span>overall score</span>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/* ---------- data ---------- */

const stats = [
  {
    title: "Total Skills",
    value: 12,
    suffix: "",
    change: "+12%",
    description: "Skills being tracked",
    icon: BrainCircuit,
    color: "lime",
  },
  {
    title: "Completed Tests",
    value: 24,
    suffix: "",
    change: "+3",
    description: "Assessments completed",
    icon: Trophy,
    color: "lilac",
  },
  {
    title: "Skill Improvement",
    value: 18,
    suffix: "%",
    change: "+15%",
    description: "Improvement this month",
    icon: Zap,
    color: "sky",
  },
  {
    title: "Overall Gain",
    value: 8,
    suffix: "%",
    change: "+8%",
    description: "Score growth vs last month",
    icon: Target,
    color: "peach",
  },
];

function build(r) {
  const at = r.attempts;
  const week = (back) => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - back * 7);
    const data = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => {
      const date = new Date(start); date.setDate(date.getDate() + i);
      const list = at.filter((t) => new Date(t.createdAt).toDateString() === date.toDateString());
      return { day, value: list.length ? Math.round(list.reduce((s, t) => s + t.score, 0) / list.length) : 0 };
    });
    const end = new Date(start); end.setDate(end.getDate() + 7);
    const total = at.filter((t) => new Date(t.createdAt) >= start && new Date(t.createdAt) < end).length;
    return { total, change: "daily average score", up: true, data };
  };
  const weak = r.rows.filter((x) => x.score === null || x.score < 75).slice(0, 3);
  return {
    overallScore: r.overall,
    stats: [
      ["Total Skills", r.rows.length, "", "Skills being tracked", BrainCircuit, "lime"],
      ["Completed Tests", at.length, "", "Assessments completed", Trophy, "lilac"],
      ["Resume Match", r.match, "%", r.role || "Select a target role", Zap, "sky"],
      ["Skill Gaps", weak.length, "", "Top priorities", Target, "peach"],
    ].map(([title, value, suffix, description, icon, color]) => ({ title, value, suffix, description, icon, color, change: "Live" })),
    skills: r.rows.map((x) => ({ name: x.skill, score: x.score || 0, color: "#7c5cff" })),
    weekly: { "This Week": week(0), "Last Week": week(1) },
    activities: at.slice(0, 3).map((t) => ({ title: `${t.skill} assessment`, detail: `Scored ${t.score}%`, time: new Date(t.createdAt).toLocaleDateString(), icon: Code2 })),
    recommendations: weak.map((x) => ({ title: `Improve ${x.skill}`, description: x.status, tag: "NEXT STEP", icon: Target })),
  };
}

/* ---------- page ---------- */

// Rendered inside <AppLayout /> (sidebar + navbar come from the layout)
function Dashboard() {
  const [activePeriod, setActivePeriod] = useState("This Week");

  const { user } = useAuth();
  const [report, setReport] = useState({ rows: [], attempts: [], match: 0, overall: 0 });
  useEffect(() => { api.call("/report").then(setReport).catch(() => {}); }, []);
  const { overallScore, stats, skills, weekly, activities, recommendations } = build(report);
  const tickerItems = [...skills.map((s) => s.name), "Practice", "Improve", "Repeat"];
  const userName = user?.fullName || "Student";
  const firstName = userName.split(" ")[0];

  const period = weekly[activePeriod];
  const peakIndex = period.data.reduce(
    (best, item, i, arr) => (item.value > arr[best].value ? i : best),
    0
  );

  return (
    <>
      <div className="bento">
          {/* HERO */}
          <section className="hero">
            <div className="hero-grid" />
            <div className="hero-glow" />

            <div className="hero-top">
              <span className="chip chip-lime">
                <Sparkles size={13} /> AI SYSTEM ACTIVE
              </span>
              <span className="chip chip-line">
                <Flame size={13} /> {report.attempts.length} tests taken
              </span>
            </div>

            <h1>
              {getGreeting()},
              <br />
              <em>{firstName}</em>
              <span className="dot">.</span>
            </h1>

            <p className="hero-sub">
              Your potential is unlimited. Let's make your next move count with
              intelligent skill development.
            </p>

            <div className="hero-actions">
              <NavLink to="/assessment" className="btn btn-primary">
                Start Assessment
                <ArrowUpRight size={17} />
              </NavLink>

              <NavLink to="/skill-gap" className="btn btn-ghost">
                Explore Intelligence
                <ArrowRight size={16} />
              </NavLink>
            </div>

            <div className="ticker" aria-hidden="true">
              <div className="ticker-track">
                {[...tickerItems, ...tickerItems].map((t, i) => (
                  <span key={i}>
                    {t}
                    <b>✦</b>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* SCORE */}
          <section className="score-card">
            <div className="score-head">
              <span className="mono">OVERALL</span>
              <span className="score-trend">
                <TrendingUp size={13} /> Live
              </span>
            </div>
            <ScoreRing value={overallScore} />
            <p className="score-note">Across all assessments this month</p>
          </section>

          {/* STAT TILES */}
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
              <article
                className={`tile tile-${item.color}`}
                key={item.title}
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <div className="tile-top">
                  <div className="tile-icon">
                    <Icon size={19} />
                  </div>
                  <span className="tile-change">
                    <TrendingUp size={12} />
                    {item.change}
                  </span>
                </div>

                <h2>
                  <Counter value={item.value} suffix={item.suffix} />
                </h2>

                <p className="tile-title">{item.title}</p>
                <span className="tile-caption">{item.description}</span>
              </article>
            );
          })}

          {/* SKILLS */}
          <article className="card card-skills">
            <div className="card-head">
              <div>
                <span className="mono">PERFORMANCE OVERVIEW</span>
                <h3>Skill Intelligence</h3>
                <p>Your current proficiency across key skills.</p>
              </div>
              <NavLink to="/skill-gap" className="link-pill">
                View analysis <ArrowUpRight size={15} />
              </NavLink>
            </div>

            <div className="skills">
              {skills.map((skill, index) => {
                const filled = Math.round(skill.score / 10);
                return (
                  <div className="skill" key={skill.name}>
                    <span className="skill-name">{skill.name}</span>

                    <div className="segments">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <i
                          key={i}
                          className={i < filled ? "on" : ""}
                          style={{
                            "--c": skill.color,
                            animationDelay: `${index * 120 + i * 40}ms`,
                          }}
                        />
                      ))}
                    </div>

                    <strong className="skill-score" style={{ color: skill.color }}>
                      {skill.score}
                      <small>%</small>
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="card-foot">
              <span>
                <Activity size={14} /> Performance tracking active
              </span>
              <span>{skills.length} skills displayed</span>
            </div>
          </article>

          {/* WEEKLY */}
          <article className="card card-weekly">
            <div className="card-head">
              <div>
                <span className="mono">CONSISTENCY TRACKER</span>
                <h3>Weekly Activity</h3>
                <p>Monitor your learning consistency.</p>
              </div>

              <select
                className="period-select"
                value={activePeriod}
                onChange={(e) => setActivePeriod(e.target.value)}
              >
                <option>This Week</option>
                <option>Last Week</option>
              </select>
            </div>

            <div className="chart" key={activePeriod}>
              {period.data.map((item, index) => (
                <div className="col" key={item.day}>
                  <div className="col-area">
                    {index === peakIndex && <em className="peak">PEAK</em>}
                    <div
                      className={`bar ${index === peakIndex ? "peak-bar" : ""}`}
                      style={{
                        height: `${item.value}%`,
                        animationDelay: `${index * 80}ms`,
                      }}
                      title={`${item.value}% activity`}
                    />
                  </div>
                  <span>{item.day}</span>
                </div>
              ))}
            </div>

            <div className="weekly-sum">
              <div>
                <h2>
                  {period.total} <span>tests</span>
                </h2>
                <p>Total learning time</p>
              </div>
              <div className={`delta ${period.up ? "up" : "down"}`}>
                <TrendingUp size={14} />
                {period.change}
              </div>
            </div>
          </article>

          {/* ACTIVITY */}
          <article className="card card-activity">
            <div className="card-head">
              <div>
                <span className="mono">YOUR JOURNEY</span>
                <h3>Recent Activity</h3>
                <p>Your latest learning milestones.</p>
              </div>
              <button className="link-pill">
                View all <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="timeline">
              {activities.map((a) => {
                const Icon = a.icon;
                return (
                  <div className="tl-item" key={a.title}>
                    <div className="tl-dot">
                      <Icon size={16} />
                    </div>
                    <div className="tl-body">
                      <h4>
                        {a.title}
                        <CheckCircle2 size={14} />
                      </h4>
                      <p>{a.detail}</p>
                      <span>
                        <Clock3 size={12} />
                        {a.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* AI RECOMMENDATIONS */}
          <article className="card card-ai">
            <div className="ai-glow" />

            <div className="card-head">
              <div>
                <span className="mono mono-lime">
                  <Sparkles size={13} /> POWERED BY INTELLIGENCE
                </span>
                <h3>AI Recommendations</h3>
                <p>Personalized actions to accelerate your growth.</p>
              </div>
              <div className="live">
                <i />
                LIVE
              </div>
            </div>

            <div className="recs">
              {recommendations.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div className="rec" key={item.title}>
                    <span className="rec-num">0{i + 1}</span>
                    <div className="rec-icon">
                      <Icon size={18} />
                    </div>
                    <div className="rec-body">
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </div>
                    <span className="rec-tag">{item.tag}</span>
                    <ArrowUpRight className="rec-arrow" size={18} />
                  </div>
                );
              })}
            </div>

            <NavLink to="/skill-gap" className="btn btn-primary ai-cta">
              Explore AI Skill Analysis
              <ArrowRight size={16} />
            </NavLink>
          </article>
        </div>

        {/* FOOTER */}
        <footer className="foot">
          <div>
            <span>© 2026 SkillSync</span>
            <span>•</span>
            <span>Intelligence for your future.</span>
          </div>
          <div>
            <i />
            All systems operational
          </div>
        </footer>
    </>
  );
}

export default Dashboard;
