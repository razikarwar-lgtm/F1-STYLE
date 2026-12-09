import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import AccountSidebar from "../components/AccountSidebar";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setSuccessMsg("");
    try {
      await api.put("/users/change-password/", formData);
      setSuccessMsg("Password changed successfully.");
      setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setFieldErrors(err.response?.data?.errors || {});
    }
  };

  return (
    <main>
      <div className="racing-stripe-bar">
        <span className="racing-stripe-red" />
        <span className="racing-stripe-white" />
      </div>

      <div className="container">
        <div className="console-header">
          <div className="breadcrumb-row">
            <Link to="/">HOME</Link>
            <span className="breadcrumb-sep">&gt;</span>
            <Link to="/profile">MY ACCOUNT</Link>
            <span className="breadcrumb-sep">&gt;</span>
            <span>CHANGE PASSWORD</span>
          </div>
          <div className="console-title-wrap">
            <span className="console-red-bar" />
            <div>
              <h1 className="console-title">CHANGE PASSWORD</h1>
              <p className="console-subtitle">Keep your F1 Style account secure.</p>
            </div>
          </div>
        </div>

        <div className="console-grid">
          <AccountSidebar />

          <section className="card">
            {successMsg && <div className="alert-success">{successMsg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={formData.currentPassword} onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })} required />
                {fieldErrors.currentPassword && <p className="field-error">{fieldErrors.currentPassword[0]}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={formData.newPassword} onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })} required />
                {fieldErrors.newPassword && <p className="field-error">{fieldErrors.newPassword[0]}</p>}
              </div>

              <div className="password-rules">
                Password rules: At least 8 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character.
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required />
                {fieldErrors.confirmPassword && <p className="field-error">{fieldErrors.confirmPassword[0]}</p>}
              </div>

              <div className="action-row">
                <button type="submit" className="btn btn-red">Save New Password</button>
                <button type="button" className="btn" onClick={() => navigate("/profile")}>Back</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
