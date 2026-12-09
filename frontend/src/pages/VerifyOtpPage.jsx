import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { saveAuthSession } = useAuth();

  const [email] = useState(location.state?.email || "");
  const [otpCode, setOtpCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timerId = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [secondsLeft]);

  const formatTime = (sec) => {
    const mins = String(Math.floor(sec / 60)).padStart(2, "0");
    const secs = String(sec % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const res = await api.post("/auth/verify-otp/", { email, otpCode });
      saveAuthSession(res.data.data.tokens, res.data.data.user);
      navigate("/profile");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.errors?.otpCode?.[0] ||
          err.response?.data?.message ||
          "Wrong code. Please try again."
      );
    }
  };

  const handleResend = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await api.post("/auth/resend-otp/", { email, purpose: "register" });
      setSecondsLeft(120);
      setSuccessMsg("A new 6-digit OTP was sent to your email.");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Could not resend OTP.");
    }
  };

  return (
    <main className="auth-stage">
      <div className="centered-brutal-card">
        <span className="badge badge-red">STEP 2 // VERIFICATION</span>
        <h1 className="auth-form-title">Verify Your Email</h1>
        <p className="auth-form-subtitle">
          We sent a 6-digit code to <strong>{email || "your email"}</strong>.
        </p>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}
        {successMsg && <div className="alert-success">{successMsg}</div>}

        <form onSubmit={handleVerify}>
          <div className="form-group">
            <label className="form-label">6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              className="form-input"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit code"
              required
            />
          </div>

          <p className="otp-timer">
            Code expires in: <span>{formatTime(secondsLeft)}</span>
          </p>

          <button type="submit" className="btn btn-red btn-full">
            Verify &amp; Create Account
          </button>
        </form>

        <div className="resend-row">
          <span>Did not get the code?</span>
          <button
            type="button"
            className="btn"
            disabled={secondsLeft > 0}
            onClick={handleResend}
          >
            {secondsLeft > 0 ? "Wait for timer" : "Resend OTP"}
          </button>
        </div>
      </div>
    </main>
  );
}
