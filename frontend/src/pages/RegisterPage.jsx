import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await api.post("/auth/register/", formData);
      navigate("/verify-otp", { state: { email: formData.email } });
    } catch (err) {
      const res = err.response?.data;
      if (res?.errors) setFieldErrors(res.errors);
      setGeneralError(res?.message || "Please check your details and try again.");
    } finally {
      setIsSubmitting(false);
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
              JOIN <span>F1 STYLE</span>
            </h1>
            <p className="auth-brand-tagline">
              Shop authentic F1 jackets, team caps, jerseys, and fan gear.
            </p>
            <div className="motorsport-stripes">
              <span className="ms-bar-red" />
              <span className="ms-bar-white" />
              <span className="ms-bar-red" />
              <span className="ms-bar-white" />
              <span className="ms-bar-red" />
            </div>
            <div className="delivery-box">
              <div className="delivery-box-title">Priority Delivery</div>
              <p className="delivery-box-text">
                Fast delivery across Mumbai, Pune, Delhi, Bangalore &amp; Chennai.
              </p>
            </div>
          </div>
          <div className="branch-footer-line">
            Official Fanwear // <span>5 Main Branches</span>
          </div>
        </aside>

        <section className="auth-form-panel">
          <h2 className="auth-form-title">Create Account</h2>
          <p className="auth-form-subtitle">Fill in your details to get started.</p>

          {generalError && <div className="alert-error">{generalError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="fullName"
                className="form-input"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
              {fieldErrors.fullName && <p className="field-error">{fieldErrors.fullName[0]}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
              {fieldErrors.email && <p className="field-error">{fieldErrors.email[0]}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input
                type="text"
                name="phone"
                className="form-input"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                required
              />
              {fieldErrors.phone && <p className="field-error">{fieldErrors.phone[0]}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter strong password"
                required
              />
              {fieldErrors.password && <p className="field-error">{fieldErrors.password[0]}</p>}
            </div>

            <div className="password-rules">
              Password rules: At least 8 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character.
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                required
              />
              {fieldErrors.confirmPassword && (
                <p className="field-error">{fieldErrors.confirmPassword[0]}</p>
              )}
            </div>

            <button type="submit" className="btn btn-red btn-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending OTP..." : "Send OTP & Sign Up"}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account? <Link to="/login" className="link-red">Log In</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
