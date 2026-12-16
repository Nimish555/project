import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  GraduationCap,
  BookOpen,
  CalendarDays,
  Target,
  Plus,
  X,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./Profile.css";

const COURSES = ["B.Tech", "MCA", "BCA", "M.Tech", "B.Sc", "M.Sc", "Other"];

const ROLE_SUGGESTIONS = [
  "Java Backend Developer",
  "Frontend Developer",
  "Full Stack Developer",
  "MERN Stack Developer",
  "Software Engineer",
  "Data Analyst",
];

const SKILL_SUGGESTIONS = [
  "Java",
  "JavaScript",
  "React.js",
  "Node.js",
  "SQL",
  "MongoDB",
  "Python",
  "Data Structures",
];

function toForm(u) {
  return {
    fullName: u.fullName || "",
    email: u.email || "",
    college: u.college || "",
    course: u.course || "",
    graduationYear: u.graduationYear || "",
    targetRole: u.targetRole || "",
    skills: Array.isArray(u.skills) ? u.skills : [],
  };
}

function CompletionRing({ value }) {
  const r = 38;
  const c = 2 * Math.PI * r;

  return (
    <div className="pf-ring">
      <svg viewBox="0 0 96 96">
        <circle className="pf-ring-track" cx="48" cy="48" r={r} />
        <circle
          className="pf-ring-fill"
          cx="48"
          cy="48"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
        />
      </svg>
      <strong>
        {value}
        <small>%</small>
      </strong>
    </div>
  );
}

function Profile() {
  const { user, updateProfile } = useAuth();
  const [saved, setSaved] = useState(() => toForm(user || {}));
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(saved);
  const [skillInput, setSkillInput] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  // Profile completeness (based on what is saved)
  const checks = [
    saved.fullName,
    saved.email,
    saved.college,
    saved.course,
    saved.graduationYear,
    saved.targetRole,
    saved.skills.length > 0,
  ];
  const filled = checks.filter(Boolean).length;
  const completion = Math.round((filled / checks.length) * 100);
  const missing = checks.length - filled;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const addSkill = (raw) => {
    const name = raw.trim().replace(/,+$/, "").trim();
    if (!name) return;

    if (name.length > 30) {
      setError("Skill name is too long (max 30 characters).");
      return;
    }

    if (form.skills.length >= 20) {
      setError("You can add up to 20 skills.");
      return;
    }

    if (form.skills.some((s) => s.toLowerCase() === name.toLowerCase())) {
      setSkillInput("");
      return;
    }

    setForm({ ...form, skills: [...form.skills, name] });
    setSkillInput("");
    setError("");
  };

  const removeSkill = (name) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== name) });
  };

  const handleSkillKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const handleReset = () => {
    setForm(saved);
    setSkillInput("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.fullName.trim();

    if (!name) {
      setError("Full name is required.");
      return;
    }

    const year = String(form.graduationYear).trim();

    if (year && !(/^\d{4}$/.test(year) && +year >= 2000 && +year <= 2040)) {
      setError("Enter a valid graduation year (2000 – 2040).");
      return;
    }

    const payload = {
      fullName: name,
      email: form.email.trim(),
      college: form.college.trim(),
      course: form.course,
      graduationYear: year,
      targetRole: form.targetRole.trim(),
      skills: form.skills,
    };

    setSaving(true);

    try {
      const updated = await updateProfile(payload);
      const next = toForm(updated);

      setSaved(next);
      setForm(next);
      setError("");
      setToast("Profile saved");
    } catch (err) {
      setError(Object.values(err.errors || {})[0] || err.message);
    } finally {
      setSaving(false);
    }
  };

  const initial = (saved.fullName || "S").charAt(0).toUpperCase();
  const availableSuggestions = SKILL_SUGGESTIONS.filter(
    (s) => !form.skills.some((x) => x.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="pf">
      {/* ---------- HERO ---------- */}
      <section className="pf-hero">
        <div className="pf-hero-grid" />
        <div className="pf-hero-glow" />

        <div className="pf-avatar">{initial}</div>

        <div className="pf-id">
          <span className="pf-chip">
            <Sparkles size={13} /> STUDENT PROFILE
          </span>

          <h1>
            {saved.fullName || "Student"}
            <b>.</b>
          </h1>

          <p className="pf-meta">
            {saved.email && (
              <span>
                <Mail size={14} />
                {saved.email}
              </span>
            )}
            {saved.college && (
              <span>
                <GraduationCap size={14} />
                {saved.college}
              </span>
            )}
            {saved.course && (
              <span>
                <BookOpen size={14} />
                {saved.course}
                {saved.graduationYear ? ` · ${saved.graduationYear}` : ""}
              </span>
            )}
          </p>
        </div>

        <div className="pf-complete">
          <CompletionRing value={completion} />
          <p>Profile complete</p>
          <span>
            {missing === 0
              ? "All set — nice work"
              : `${missing} more ${missing === 1 ? "field" : "fields"} to add`}
          </span>
        </div>
      </section>

      {/* ---------- FORM ---------- */}
      <form className="pf-card pf-form" onSubmit={handleSubmit}>
        <div className="pf-head">
          <span className="pf-mono">PERSONAL DETAILS</span>
          <h3>Edit your profile</h3>
          <p>Keep this up to date — it powers your skill analysis.</p>
        </div>

        <div className="pf-grid">
          <div className="pf-field">
            <label htmlFor="fullName">FULL NAME</label>
            <div className="pf-input">
              <User size={18} />
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="pf-field">
            <label htmlFor="email">EMAIL ADDRESS</label>
            <div className="pf-input">
              <Mail size={18} />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="pf-field">
            <label htmlFor="college">COLLEGE / UNIVERSITY</label>
            <div className="pf-input">
              <GraduationCap size={18} />
              <input
                id="college"
                name="college"
                type="text"
                placeholder="Enter institution name"
                value={form.college}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="pf-field">
            <label htmlFor="course">COURSE</label>
            <div className="pf-input">
              <BookOpen size={18} />
              <select
                id="course"
                name="course"
                className="pf-select"
                value={form.course}
                onChange={handleChange}
              >
                <option value="">Select your course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pf-field">
            <label htmlFor="graduationYear">GRADUATION YEAR</label>
            <div className="pf-input">
              <CalendarDays size={18} />
              <input
                id="graduationYear"
                name="graduationYear"
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="e.g. 2027"
                value={form.graduationYear}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="pf-field">
            <label htmlFor="targetRole">TARGET ROLE</label>
            <div className="pf-input">
              <Target size={18} />
              <input
                id="targetRole"
                name="targetRole"
                type="text"
                list="role-options"
                placeholder="e.g. Java Backend Developer"
                value={form.targetRole}
                onChange={handleChange}
              />
              <datalist id="role-options">
                {ROLE_SUGGESTIONS.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        <div className="pf-actions">
          <p className={`pf-error ${error ? "show" : ""}`} role="alert">
            {error}
          </p>

          <button
            type="button"
            className="pf-btn pf-btn-ghost"
            onClick={handleReset}
            disabled={!dirty || saving}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            className="pf-btn pf-btn-primary"
            disabled={!dirty || saving}
          >
            {saving ? "Saving…" : "Save changes"}
            {!saving && <Check size={17} />}
          </button>
        </div>
      </form>

      {/* ---------- SKILLS ---------- */}
      <aside className="pf-side">
        <div className="pf-card pf-skills">
          <div className="pf-head">
            <span className="pf-mono">YOUR STACK</span>
            <h3>Skills</h3>
            <p>Add the technologies you already know.</p>
          </div>

          <div className="pf-chips">
            {form.skills.length === 0 && (
              <span className="pf-empty">No skills added yet</span>
            )}

            {form.skills.map((skill) => (
              <span className="pf-skill" key={skill}>
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>

          <div className="pf-add">
            <input
              type="text"
              placeholder="Type a skill, press Enter"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKey}
            />
            <button
              type="button"
              onClick={() => addSkill(skillInput)}
              aria-label="Add skill"
            >
              <Plus size={18} />
            </button>
          </div>

          {availableSuggestions.length > 0 && (
            <div className="pf-suggest">
              <span>QUICK ADD</span>
              <div>
                {availableSuggestions.map((s) => (
                  <button type="button" key={s} onClick={() => addSkill(s)}>
                    <Plus size={12} />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pf-tip">
          <Sparkles size={18} />
          <p>
            Your <b>target role</b> and <b>skills</b> are what Skill Gap Analysis
            compares against industry requirements.
          </p>
        </div>
      </aside>

      {toast && (
        <div className="pf-toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default Profile;
