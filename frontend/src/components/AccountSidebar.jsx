import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AccountSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useAuth();

  const menuItems = [
    { path: "/profile", label: "My Profile" },
    { path: "/profile/edit", label: "Edit Profile" },
    { path: "/profile/change-password", label: "Change Password" },
    { path: "/profile/verify-email", label: "Verify Email Change" },
    { path: "/addresses", label: "Saved Addresses" },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <aside className="driver-sidebar">
      <div className="driver-sidebar-head">[ DRIVER CONSOLE // MENU ]</div>
      <div className="driver-menu-list">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`driver-menu-item ${
              location.pathname === item.path ? "driver-menu-active" : ""
            }`}
          >
            <span>{item.label}</span>
            <span>&rarr;</span>
          </Link>
        ))}
        <button type="button" className="driver-menu-item" onClick={handleLogout}>
          <span>Log Out</span>
          <span>&times;</span>
        </button>
      </div>
    </aside>
  );
}
