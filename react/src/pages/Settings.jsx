import React, { useEffect, useState } from "react";
import { User, Mail, ShieldCheck, Save, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Settings.css";

export default function Settings() {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setBusy(true);
    setMessage("");
    setError("");

    try {
      await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
      });

      setMessage("Account details updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update account details.");
    } finally {
      setBusy(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
    });

    setMessage("");
    setError("");
  };

  if (!user) {
    return (
      <div className="settings-page">
        <h2>Loading account details...</h2>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-label">PREFERENCES & ACCOUNT</span>
          <h1>Settings</h1>
          <p>Manage your SkillSync account and personal information.</p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-profile-card">
          <div className="settings-avatar">
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <h2>{user.name || "User"}</h2>
          <p>{user.email}</p>

          <span className="settings-status">
            <ShieldCheck size={15} />
            Account Active
          </span>
        </aside>

        <section className="settings-form-card">
          <div className="settings-section-heading">
            <div>
              <h2>Account Information</h2>
              <p>Update your personal account details.</p>
            </div>
            <User size={23} />
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="settings-name">Full Name</label>

            <div className="settings-input-wrapper">
              <User size={18} />
              <input
                id="settings-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                maxLength={80}
              />
            </div>

            <label htmlFor="settings-email">Email Address</label>

            <div className="settings-input-wrapper">
              <Mail size={18} />
              <input
                id="settings-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            {message && (
              <div className="settings-success" role="status">
                {message}
              </div>
            )}

            {error && (
              <div className="settings-error" role="alert">
                {error}
              </div>
            )}

            <div className="settings-actions">
              <button
                type="button"
                className="settings-reset-btn"
                onClick={resetForm}
                disabled={busy}
              >
                <RefreshCw size={16} />
                Reset
              </button>

              <button
                type="submit"
                className="settings-save-btn"
                disabled={busy || !form.name.trim() || !form.email.trim()}
              >
                <Save size={17} />
                {busy ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
