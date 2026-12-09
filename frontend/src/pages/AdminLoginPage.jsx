import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { saveAuthSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const res = await api.post("/admin/login/", { email, password });
      saveAuthSession(res.data.data.tokens, res.data.data.admin);
      navigate("/admin/users");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Invalid email or password.");
    }
  };

  return (
    <main className="auth-stage">
      <div className="centered-brutal-card">
        <span className="badge badge-red">ADMIN ACCESS ONLY</span>
        <h1 className="auth-form-title">Admin Sign In</h1>
        <p className="auth-form-subtitle">This page is for F1 Style staff only.</p>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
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
              placeholder="Enter admin password"
              required
            />
          </div>
          <button type="submit" className="btn btn-red btn-full">
            Sign In to Admin Panel
          </button>
        </form>

        <p className="auth-footer-link">
          Not an admin? <Link to="/login" className="link-red">Customer Login</Link>
        </p>
      </div>
    </main>
  );
}
