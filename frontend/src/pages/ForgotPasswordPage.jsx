import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      await api.post("/auth/forgot-password/", { email });
      navigate("/reset-password", { state: { email } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Please enter a valid email address.");
    }
  };

  return (
    <main className="auth-stage">
      <div className="centered-brutal-card">
        <span className="badge badge-red">ACCOUNT RECOVERY</span>
        <h1 className="auth-form-title">Forgot Password?</h1>
        <p className="auth-form-subtitle">Enter your registered email. We will send a reset code.</p>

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
          <button type="submit" className="btn btn-red btn-full">
            Send Reset Code
          </button>
        </form>

        <p className="auth-footer-link">
          Remember your password? <Link to="/login" className="link-red">Log In</Link>
        </p>
      </div>
    </main>
  );
}
