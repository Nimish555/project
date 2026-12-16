import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

import AuthLayout from "./AuthLayout";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { user, loading, login } = useAuth();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="boot" role="status" aria-label="Loading">
        <span />
      </div>
    );
  }

  // Already logged in → go where they were heading (or the dashboard)
  if (user) {
    return <Navigate to={location.state?.from?.pathname || "/dashboard"} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password, remember);
      // On success `user` is set and the redirect above takes over.
    } catch (err) {
      setError(err.errors?.email || err.errors?.password || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      tag="YOUR INTELLIGENCE. YOUR ADVANTAGE."
      title="Think beyond."
      highlight="Grow further"
      description="Continue your learning journey with personalized assessments, AI-powered insights and intelligent skill development."
      feature="INTELLIGENCE THAT EVOLVES WITH YOU"
    >
      <div className="au-head">
        <span className="au-label">WELCOME BACK / 02</span>
        <h2>
          Good to see you<b>.</b>
        </h2>
        <p>Sign in to continue your journey.</p>
      </div>

      <form onSubmit={handleLogin} noValidate>
        {error && (
          <p className="au-alert" role="alert">
            {error}
          </p>
        )}

        <div className="au-field">
          <label htmlFor="login-email">EMAIL ADDRESS</label>
          <div className="au-input">
            <Mail size={18} />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="au-field">
          <label htmlFor="login-password">PASSWORD</label>
          <div className="au-input">
            <Lock size={18} />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
        </div>

        <div className="au-options">
          <label className="au-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span />
            Remember me
          </label>

          <a href="mailto:support@skillsync.com">Forgot password?</a>
        </div>

        <button type="submit" className="au-submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign In"}
          {!submitting && <ArrowRight size={18} />}
        </button>
      </form>

      <div className="au-switch">
        New to SkillSync?
        <Link to="/register">Create an account</Link>
      </div>

      <div className="au-foot">© 2026 SKILLSYNC. ALL RIGHTS RESERVED.</div>
    </AuthLayout>
  );
}

export default Login;
