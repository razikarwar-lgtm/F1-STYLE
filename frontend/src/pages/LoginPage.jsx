import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { saveAuthSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);
    try {
      const res = await api.post("/auth/login/", { email, password });
      saveAuthSession(res.data.data.tokens, res.data.data.user);
      navigate("/profile");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-stage">
      <div className="auth-split-card">
        <aside className="auth-brand-panel">
          <div>
            <div className="auth-paddock-tag">
              <span className="stripe-pill-red" />
              <span className="stripe-pill-white" />
              <span>F1 STYLE // PADDOCK</span>
            </div>
            <h1 className="auth-brand-title">
              WELCOME <span>BACK</span>
            </h1>
            <p className="auth-brand-tagline">
              Log in to manage your profile, saved addresses, and F1 Style account.
            </p>
            <div className="motorsport-stripes">
              <span className="ms-bar-red" />
              <span className="ms-bar-white" />
              <span className="ms-bar-red" />
              <span className="ms-bar-white" />
              <span className="ms-bar-red" />
            </div>
          </div>
          <div className="branch-footer-line">
            Serving <span>Mumbai, Pune, Delhi, Bangalore &amp; Chennai.</span>
          </div>
        </aside>

        <section className="auth-form-panel">
          <h2 className="auth-form-title">Log In</h2>
          <p className="auth-form-subtitle">Enter your account details.</p>

          {errorMsg && <div className="alert-error">{errorMsg}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-red btn-full" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Log In"}
            </button>
          </form>

          <p className="auth-footer-link">
            <Link to="/forgot-password" className="link-red">Forgot Password?</Link>
          </p>
          <p className="auth-footer-link">
            New to F1 Style? <Link to="/register" className="link-red">Create Account</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
