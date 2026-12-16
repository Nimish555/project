import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  GraduationCap,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "./AuthLayout";
import { useAuth } from "../context/AuthContext";

const COURSES = ["B.Tech", "MCA", "BCA", "M.Tech", "B.Sc", "M.Sc", "Other"];

function Register() {
  const { user, loading, register } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    course: "",
  });

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="boot" role="status" aria-label="Loading">
        <span />
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({ ...formData, [name]: value });

    if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: "" });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setFieldErrors({ password: "Password must be at least 8 characters." });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFieldErrors({ confirmPassword: "Passwords do not match." });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = formData;

      await register({
        ...payload,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        college: payload.college.trim(),
      });
      // On success the user is logged in and the redirect above takes over.
    } catch (err) {
      const errors = err.errors || {};

      setFieldErrors(errors);
      setError(
        Object.keys(errors).length ? "Please fix the highlighted fields." : err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inv = (key) => (fieldErrors[key] ? " invalid" : "");
  const Err = ({ name }) =>
    fieldErrors[name] ? <span className="au-field-error">{fieldErrors[name]}</span> : null;

  return (
    <AuthLayout
      tag="NEXT GENERATION SKILL INTELLIGENCE"
      title="Unlock your"
      highlight="potential"
      description="Your journey towards becoming industry-ready starts here. Discover your strengths, identify skill gaps and grow smarter."
      feature="AI-POWERED SKILL ANALYSIS"
    >
      <div className="au-head">
        <span className="au-label">CREATE ACCOUNT / 01</span>
        <h2>
          Join SkillSync<b>.</b>
        </h2>
        <p>Create your student account to get started.</p>
      </div>

      <form onSubmit={handleSubmit}>
        {error && (
          <p className="au-alert" role="alert">
            {error}
          </p>
        )}

        <div className="au-two">
          <div className="au-field">
            <label htmlFor="reg-name">FULL NAME</label>
            <div className={`au-input${inv("fullName")}`}>
              <User size={18} />
              <input
                id="reg-name"
                type="text"
                name="fullName"
                autoComplete="name"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <Err name="fullName" />
          </div>

          <div className="au-field">
            <label htmlFor="reg-email">EMAIL ADDRESS</label>
            <div className={`au-input${inv("email")}`}>
              <Mail size={18} />
              <input
                id="reg-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <Err name="email" />
          </div>
        </div>

        <div className="au-two">
          <div className="au-field">
            <label htmlFor="reg-college">COLLEGE / UNIVERSITY</label>
            <div className={`au-input${inv("college")}`}>
              <GraduationCap size={18} />
              <input
                id="reg-college"
                type="text"
                name="college"
                placeholder="Enter institution name"
                value={formData.college}
                onChange={handleChange}
                required
              />
            </div>
            <Err name="college" />
          </div>

          <div className="au-field">
            <label htmlFor="reg-course">COURSE</label>
            <div className={`au-input${inv("course")}`}>
              <select
                id="reg-course"
                name="course"
                value={formData.course}
                onChange={handleChange}
                required
                className="au-select"
              >
                <option value="">Select your course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <Err name="course" />
          </div>
        </div>

        <div className="au-two">
          <div className="au-field">
            <label htmlFor="reg-password">PASSWORD</label>
            <div className={`au-input${inv("password")}`}>
              <Lock size={18} />
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="au-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Err name="password" />
          </div>

          <div className="au-field">
            <label htmlFor="reg-confirm">CONFIRM PASSWORD</label>
            <div className={`au-input${inv("confirmPassword")}`}>
              <Lock size={18} />
              <input
                id="reg-confirm"
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
            <Err name="confirmPassword" />
          </div>
        </div>

        <button type="submit" className="au-submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create Account"}
          {!submitting && <ArrowRight size={18} />}
        </button>
      </form>

      <div className="au-switch">
        Already have an account?
        <Link to="/login">Sign in</Link>
      </div>

      <div className="au-foot">© 2026 SKILLSYNC. ALL RIGHTS RESERVED.</div>
    </AuthLayout>
  );
}

export default Register;
