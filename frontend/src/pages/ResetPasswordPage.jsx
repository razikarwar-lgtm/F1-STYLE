import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email] = useState(location.state?.email || "");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError("");
    try {
      await api.post("/auth/reset-password/", {
        email,
        otpCode,
        newPassword,
        confirmPassword,
      });
      navigate("/login");
    } catch (err) {
      const res = err.response?.data;
      if (res?.errors) setFieldErrors(res.errors);
      setGeneralError(res?.message || "Could not reset password.");
    }
  };

  return (
    <main className="auth-stage">
      <div className="centered-brutal-card">
        <span className="badge badge-red">SECURITY RESET</span>
        <h1 className="auth-form-title">Set New Password</h1>
        <p className="auth-form-subtitle">Enter the 6-digit code sent to {email || "your email"}.</p>

        {generalError && <div className="alert-error">{generalError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">6-Digit Reset Code</label>
            <input
              type="text"
              maxLength={6}
              className="form-input"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit code"
              required
            />
            {fieldErrors.otpCode && <p className="field-error">{fieldErrors.otpCode[0]}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              required
            />
            {fieldErrors.newPassword && <p className="field-error">{fieldErrors.newPassword[0]}</p>}
          </div>

          <div className="password-rules">
            Password rules: At least 8 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character.
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />
            {fieldErrors.confirmPassword && (
              <p className="field-error">{fieldErrors.confirmPassword[0]}</p>
            )}
          </div>

          <button type="submit" className="btn btn-red btn-full">
            Save New Password
          </button>
        </form>
      </div>
    </main>
  );
}
