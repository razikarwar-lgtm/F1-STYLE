import { Link } from "react-router-dom";

export default function HomePage() {
  const branches = [
    { city: "Mumbai", tag: "Flagship Store" },
    { city: "Pune", tag: "Main Branch" },
    { city: "Delhi", tag: "Main Branch" },
    { city: "Bangalore", tag: "Main Branch" },
    { city: "Chennai", tag: "Main Branch" },
  ];

  return (
    <main className="container">
      <section className="hero-banner">
        <span className="hero-tag">NEW SEASONn GEAR // PADDOCK</span>
        <h1 className="hero-title">
          Wear the Speed. <span>F1 Style.</span>
        </h1>
        <p className="hero-subtitle">
          Shop F1 jackets, team caps, jerseys, and fan wear. Manage your account and delivery addresses fast.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-red">Create Account</Link>
          <Link to="/login" className="btn btn-outline-white">Log In</Link>
        </div>
      </section>

      <section className="card">
        <div className="section-header-bar">
          <h2 className="display-heading">Our 5 Main Branches</h2>
          <span className="badge badge-red">Fast Delivery Across India</span>
        </div>
        <div className="branch-strip">
          {branches.map((branch) => (
            <div key={branch.city} className="branch-box clickable">
              <div className="branch-city">{branch.city}</div>
              <span className="branch-tag">{branch.tag}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
