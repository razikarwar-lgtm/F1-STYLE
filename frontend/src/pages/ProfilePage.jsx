import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import AccountSidebar from "../components/AccountSidebar";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api.get("/users/profile/").then((res) => setProfile(res.data.data));
  }, []);

  if (!profile) {
    return (
      <main className="container">
        <p>Loading profile...</p>
      </main>
    );
  }

  const imageUrl = profile.profileImage
    ? `http://localhost:5000${profile.profileImage}`
    : "https://via.placeholder.com/88x88/000000/FFFFFF?text=F1";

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
            <span>MY ACCOUNT</span>
          </div>
          <div className="console-title-wrap">
            <span className="console-red-bar" />
            <div>
              <h1 className="console-title">MY ACCOUNT</h1>
              <p className="console-subtitle">
                Manage your profile details, security, and delivery addresses.
              </p>
            </div>
          </div>
        </div>

        <div className="console-grid">
          <AccountSidebar />

          <div className="profile-grid">
            <section className="card">
              <span className="badge badge-red">DRIVER PROFILE</span>
              <div className="profile-header-box">
                <img src={imageUrl} alt={profile.fullName} className="profile-avatar" />
                <div>
                  <h2 className="display-heading">{profile.fullName}</h2>
                  <p>{profile.email}</p>
                  <p>Phone: {profile.phone || "Not added"}</p>
                  <p>Branch: {profile.preferredBranch}</p>
                </div>
              </div>
              <div className="action-row">
                <Link to="/profile/edit" className="btn btn-red">Edit Profile</Link>
                <Link to="/profile/change-password" className="btn">Change Password</Link>
              </div>
            </section>

            <section className="card">
              <div className="page-header">
                <span className="badge">DEFAULT ADDRESS</span>
                <Link to="/addresses" className="link-red">Manage All</Link>
              </div>
              {profile.defaultAddress ? (
                <div>
                  <span className="badge badge-red">{profile.defaultAddress.addressType}</span>
                  <p><strong>{profile.defaultAddress.fullName}</strong></p>
                  <p>{profile.defaultAddress.houseNo}, {profile.defaultAddress.street}</p>
                  <p>{profile.defaultAddress.city}, {profile.defaultAddress.state} - {profile.defaultAddress.pincode}</p>
                  <p>Phone: {profile.defaultAddress.phone}</p>
                </div>
              ) : (
                <p>No default address saved yet.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
