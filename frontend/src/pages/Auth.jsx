
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  Activity,
  ClipboardCheck,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";


export default function Auth({ mode = "login" }) {
  const isRegister = mode === "register";

  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("India");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);


  // Prevent authenticated users from accessing auth pages
  if (loading) {
    return <div className="loading">Loading RiskGuard AI...</div>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }


  // ==============================
  // FORM SUBMISSION
  // ==============================

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (isRegister) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (phone.trim().length < 7) {
        setError("Please enter a valid phone number.");
        return;
      }
    }

    setBusy(true);

    try {
      if (isRegister) {
        await register(
          name.trim(),
          email.trim(),
          password,
          country,
          phone.trim()
        );
      } else {
        await login(email.trim(), password);
      }

      navigate("/", { replace: true });

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to authenticate. Please check your details and try again."
      );

    } finally {
      setBusy(false);
    }
  }


  return (
    <div className="auth-page">

      {/* LEFT SIDE - BRANDING */}
      <section className="auth-left">

        <div className="auth-left-content">

          <div className="auth-logo">
            <div className="auth-logo-icon">
              <ShieldCheck size={30} />
            </div>

            <h2>
              RiskGuard <span>AI</span>
            </h2>
          </div>


          <div className="auth-welcome">

            <span className="auth-eyebrow">
              INTELLIGENT RISK MANAGEMENT
            </span>

            <h1>
              Stay ahead of
              <br />
              every <span>risk.</span>
            </h1>

            <p>
              Identify, assess, and manage organizational risks
              with one intelligent risk management platform.
            </p>

          </div>


          <div className="auth-features">

            <div className="auth-feature">
              <div className="auth-feature-icon">
                <Activity size={21} />
              </div>

              <div>
                <h3>Real-time Risk Monitoring</h3>
                <p>Track risks and monitor their impact.</p>
              </div>
            </div>


            <div className="auth-feature">
              <div className="auth-feature-icon">
                <ClipboardCheck size={21} />
              </div>

              <div>
                <h3>Control Management</h3>
                <p>Manage internal controls effectively.</p>
              </div>
            </div>


            <div className="auth-feature">
              <div className="auth-feature-icon">
                <LockKeyhole size={21} />
              </div>

              <div>
                <h3>Secure Workspace</h3>
                <p>Keep your risk management data protected.</p>
              </div>
            </div>

          </div>


          <p className="auth-copyright">
            © 2026 RiskGuard AI. All rights reserved.
          </p>

        </div>

      </section>


      {/* RIGHT SIDE - AUTH FORM */}
      <section className="auth-right">

        <div className="auth-form-container">

          <div className="auth-mobile-brand">
            <ShieldCheck size={30} />

            <h2>
              RiskGuard <span>AI</span>
            </h2>
          </div>


          <div className="auth-heading">

            <span className="auth-eyebrow">
              {isRegister ? "GET STARTED" : "WELCOME BACK"}
            </span>

            <h1>
              {isRegister
                ? "Create your account"
                : "Welcome back"}
            </h1>

            <p>
              {isRegister
                ? "Enter your details to create your RiskGuard workspace."
                : "Sign in to access your risk management workspace."}
            </p>

          </div>


          <form className="auth-card" onSubmit={submit}>

            {/* FULL NAME */}
            {isRegister && (
              <label>
                Full Name

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </label>
            )}


            {/* EMAIL */}
            <label>
              Email Address

              <input
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>


            {/* REGISTRATION DETAILS */}
            {isRegister && (
              <>

                <label>
                  Phone Number

                  <input
                    type="tel"
                    required
                    minLength={7}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                  />
                </label>


                <label>
                  Country

                  <select
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

              </>
            )}


            {/* PASSWORD */}
            <label>
              Password

              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
              />
            </label>


            {/* CONFIRM PASSWORD */}
            {isRegister && (
              <label>
                Confirm Password

                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                />
              </label>
            )}


            {/* ERROR MESSAGE */}
            {error && (
              <div className="error" role="alert">
                {error}
              </div>
            )}


            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="primary full auth-submit"
              disabled={busy}
            >
              {busy
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Sign In"}
            </button>

          </form>


          {/* AUTH SWITCH */}
          <p className="auth-switch">

            {isRegister
              ? "Already have an account? "
              : "New to RiskGuard? "}

            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </Link>

          </p>


          <p className="auth-security">
            <LockKeyhole size={14} />
            Secure access to your workspace
          </p>

        </div>

      </section>

    </div>
  );
}
