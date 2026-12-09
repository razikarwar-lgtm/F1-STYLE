import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import AccountSidebar from "../components/AccountSidebar";

export default function VerifyEmailChangePage() {
  const navigate = useNavigate();
  const [newEmail, setNewEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      await api.post("/users/email-change/request/", { newEmail });
      setOtpSent(true);
      setSuccessMsg(`Verification code sent to ${newEmail}.`);
    } catch (err) {
      setErrorMsg(err.response?.data?.errors?.newEmail?.[0] || "Could not send code.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      await api.post("/users/email-change/verify/", { newEmail, otpCode });
      navigate("/profile");
    } catch (err) {
      setErrorMsg(err.response?.data?.errors?.otpCode?.[0] || "Invalid or expired code.");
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
            <span>VERIFY EMAIL CHANGE</span>
          </div>
          <div className="console-title-wrap">
            <span className="console-red-bar" />
            <div>
              <h1 className="console-title">VERIFY NEW EMAIL</h1>
              <p className="console-subtitle">Confirm your new email address with a 6-digit OTP.</p>
            </div>
          </div>
        </div>

        <div className="console-grid">
          <AccountSidebar />

          <section className="card">
            {errorMsg && <div className="alert-error">{errorMsg}</div>}
            {successMsg && <div className="alert-success">{successMsg}</div>}

            {!otpSent ? (
              <form onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label className="form-label">New Email Address</label>
                  <input type="email" className="form-input" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Enter new email" required />
                </div>
                <button type="submit" className="btn btn-red btn-full">Send Verification Code</button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div className="form-group">
                  <label className="form-label">6-Digit Code</label>
                  <input type="text" maxLength={6} className="form-input" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="Enter 6-digit code" required />
                </div>
                <button type="submit" className="btn btn-red btn-full">Verify &amp; Update Email</button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
