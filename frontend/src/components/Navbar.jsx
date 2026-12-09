import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-badge">F1</span>
          STYLE
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          {user && !user.isStaff && (
            <>
              <Link to="/profile" className="nav-link">My Account</Link>
              <Link to="/addresses" className="nav-link">Addresses</Link>
              <button type="button" className="btn btn-red" onClick={handleLogout}>
                Log Out
              </button>
            </>
          )}
          {user && user.isStaff && (
            <>
              <Link to="/admin/users" className="nav-link">Admin Users</Link>
              <button type="button" className="btn btn-red" onClick={handleLogout}>
                Log Out
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="nav-link">Log In</Link>
              <Link to="/register" className="btn btn-red">Sign Up</Link>
              <Link to="/admin/login" className="nav-link">Admin</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
