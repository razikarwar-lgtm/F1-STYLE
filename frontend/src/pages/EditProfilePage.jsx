import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import AccountSidebar from "../components/AccountSidebar";

export default function EditProfilePage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredBranch, setPreferredBranch] = useState("Mumbai");
  const [profileImage, setProfileImage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    api.get("/users/profile/").then((res) => {
      const d = res.data.data;
      setFullName(d.fullName || "");
      setPhone(d.phone || "");
      setPreferredBranch(d.preferredBranch || "Mumbai");
    });
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFieldErrors({ ...fieldErrors, profileImage: ["Only JPG, PNG, or WEBP images allowed."] });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFieldErrors({ ...fieldErrors, profileImage: ["Image must be 2 MB or less."] });
      return;
    }
    setFieldErrors({ ...fieldErrors, profileImage: "" });
    setProfileImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setStatusMessage("");

    const payload = new FormData();
    payload.append("fullName", fullName);
    payload.append("phone", phone);
    payload.append("preferredBranch", preferredBranch);
    if (profileImage) payload.append("profileImage", profileImage);

    try {
      await api.put("/users/profile/", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setStatusMessage("Profile updated successfully.");
      setTimeout(() => navigate("/profile"), 800);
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
            <span>EDIT PROFILE</span>
          </div>
          <div className="console-title-wrap">
            <span className="console-red-bar" />
            <div>
              <h1 className="console-title">EDIT PROFILE</h1>
              <p className="console-subtitle">Update your name, phone, branch, and profile photo.</p>
            </div>
          </div>
        </div>

        <div className="console-grid">
          <AccountSidebar />

          <section className="card">
            {statusMessage && <div className="alert-success">{statusMessage}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Profile Image (JPG/PNG/WEBP, max 2 MB)</label>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="form-input" onChange={handleFileChange} />
                {fieldErrors.profileImage && <p className="field-error">{fieldErrors.profileImage[0]}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input type="text" className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                {fieldErrors.phone && <p className="field-error">{fieldErrors.phone[0]}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Branch</label>
                <select className="form-input" value={preferredBranch} onChange={(e) => setPreferredBranch(e.target.value)}>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Pune">Pune</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>

              <div className="action-row">
                <button type="submit" className="btn btn-red">Save Changes</button>
                <button type="button" className="btn" onClick={() => navigate("/profile")}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
