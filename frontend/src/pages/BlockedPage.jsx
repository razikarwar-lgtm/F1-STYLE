import { Link } from "react-router-dom";

export default function BlockedPage() {
  return (
    <main className="auth-stage">
      <div className="centered-brutal-card">
        <span className="badge badge-red">ACCOUNT PAUSED</span>
        <h1 className="auth-form-title">Your Account is Blocked</h1>
        <p className="auth-form-subtitle">
          You cannot access protected customer features right now. Please contact our support team if you think this is a mistake.
        </p>
        <div className="delivery-box">
          <div className="delivery-box-title">Support Contact</div>
          <p className="delivery-box-text">
            Email: support@f1style.in | Phone: +91 98765 43210
          </p>
        </div>
        <div className="action-row">
          <Link to="/" className="btn btn-black btn-full">Go to Home Page</Link>
        </div>
      </div>
    </main>
  );
}
