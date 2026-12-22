import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

const HIGHLIGHTS = [
  "Commission-free merit matching across global scholarships (DAAD, Chevening, Fulbright, Erasmus)",
  "Tailored Statement of Purpose (SOP) drafting & versioned editing",
  "Visa readiness audit for PKR closing balance, FBR tax returns & home ties",
];

export default function AuthPage({ health, onLogin, onSignup, busy }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (mode === "signup") {
      if (fullName.trim().length < 2) {
        setError("Full name must be at least 2 characters.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      try {
        await onSignup({
          full_name: fullName.trim(),
          email: trimmedEmail,
          password,
          role,
        });
      } catch (err) {
        setError(err.message || "Sign up failed.");
      }
    } else {
      if (!password) {
        setError("Please enter your password.");
        return;
      }
      try {
        await onLogin({
          email: trimmedEmail,
          password,
        });
      } catch (err) {
        setError(err.message || "Invalid email or password.");
      }
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-container">
        <section className="auth-showcase">
          <div className="auth-showcase-top">
            <div className="auth-brand">
              <div className="auth-brand-icon">
                <GraduationCap size={26} />
              </div>
              <div>
                <h1>ScholarPilot</h1>
                <p>Multi-Agent Study Abroad &amp; Visa Assistant</p>
              </div>
            </div>

            <div className={`db-pill ${health?.status === "connected" ? "" : "offline"}`}>
              <span className="dot" />
              {health?.status === "connected"
                ? `MongoDB Connected · ${health.total_records} docs`
                : "MongoDB Offline"}
            </div>
          </div>

          <div className="auth-showcase-body">
            <span className="auth-eyebrow">
              <Sparkles size={13} /> Transparent · Merit-First · Zero Commission
            </span>
            <h2>Your guided path from CGPA &amp; IELTS to a refusal-proof visa file.</h2>
            <p className="auth-lead">
              Sign in or create an account to manage student profiles, run merit-based university
              matching, craft tailored SOPs, and audit financial visa readiness.
            </p>

            <ul className="auth-highlights">
              {HIGHLIGHTS.map((text) => (
                <li key={text}>
                  <CheckCircle2 size={17} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="auth-showcase-foot">
            <ShieldCheck size={15} />
            <span>Backed by Express.js REST API &amp; MongoDB (`scholarpilot`)</span>
          </div>
        </section>

        <section className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`auth-tab ${mode === "signup" ? "active" : ""}`}
              onClick={() => switchMode("signup")}
            >
              Create Account
            </button>
          </div>

          <div className="auth-card-header">
            <h3>{mode === "login" ? "Welcome back" : "Create your ScholarPilot account"}</h3>
            <p>
              {mode === "login"
                ? "Enter your credentials to access your dashboard."
                : "Set up your account in seconds and start matching universities."}
            </p>
          </div>

          {error && (
            <div className="auth-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "signup" && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-fullname">Full Name</label>
                  <div className="input-icon-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Ayesha Tariq"
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="auth-role">Account Role</label>
                  <select
                    id="auth-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="student">Student</option>
                    <option value="counselor">Advisor / Counselor</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Email Address</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu.pk"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter your password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div className="form-group">
                <label htmlFor="auth-confirm">Confirm Password</label>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
              {busy
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign In to ScholarPilot"
                : "Create Account"}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-switch-foot">
            {mode === "login" ? (
              <span>
                New to ScholarPilot?{" "}
                <button type="button" className="auth-link" onClick={() => switchMode("signup")}>
                  Create an account
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button type="button" className="auth-link" onClick={() => switchMode("login")}>
                  Sign in instead
                </button>
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
