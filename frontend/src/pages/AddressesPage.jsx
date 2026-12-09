import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import AccountSidebar from "../components/AccountSidebar";
import ConfirmModal from "../components/ConfirmModal";

const emptyAddress = {
  fullName: "", phone: "", houseNo: "", street: "",
  city: "", state: "", pincode: "", addressType: "Home", isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const loadAddresses = () => {
    api.get("/addresses/").then((res) => setAddresses(res.data.data));
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      if (editingId) {
        await api.put(`/addresses/${editingId}/`, formData);
      } else {
        await api.post("/addresses/", formData);
      }
      setFormData(emptyAddress);
      setEditingId(null);
      loadAddresses();
    } catch (err) {
      setFieldErrors(err.response?.data?.errors || {});
    }
  };

  const handleSetDefault = async (id) => {
    await api.patch(`/addresses/${id}/default/`);
    loadAddresses();
  };

  const confirmDelete = async () => {
    await api.delete(`/addresses/${deleteTargetId}/`);
    setDeleteTargetId(null);
    loadAddresses();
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
            <span>SAVED ADDRESSES</span>
          </div>
          <div className="console-title-wrap">
            <span className="console-red-bar" />
            <div>
              <h1 className="console-title">SAVED ADDRESSES</h1>
              <p className="console-subtitle">Add, edit, delete, or choose your default address.</p>
            </div>
          </div>
        </div>

        <div className="console-grid">
          <AccountSidebar />

          <div>
            <form className="card" onSubmit={handleSave}>
              <h2 className="display-heading">{editingId ? "Edit Address" : "Add New Address"}</h2>
              <div className="profile-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (10 digits)</label>
                  <input type="text" className="form-input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                  {fieldErrors.phone && <p className="field-error">{fieldErrors.phone[0]}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">House / Flat No.</label>
                  <input type="text" className="form-input" value={formData.houseNo} onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Street / Area</label>
                  <input type="text" className="form-input" value={formData.street} onChange={(e) => setFormData({ ...formData, street: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input type="text" className="form-input" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input type="text" className="form-input" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Pincode (6 digits)</label>
                  <input type="text" className="form-input" value={formData.pincode} onChange={(e) => setFormData({ ...formData, pincode: e.target.value })} required />
                  {fieldErrors.pincode && <p className="field-error">{fieldErrors.pincode[0]}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Address Type</label>
                  <select className="form-input" value={formData.addressType} onChange={(e) => setFormData({ ...formData, addressType: e.target.value })}>
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="action-row">
                <button type="submit" className="btn btn-red">{editingId ? "Update Address" : "Save Address"}</button>
                {editingId && (
                  <button type="button" className="btn" onClick={() => { setEditingId(null); setFormData(emptyAddress); }}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="address-grid">
              {addresses.map((addr) => (
                <div key={addr.id} className={`card ${addr.isDefault ? "address-card-default" : ""}`}>
                  <span className={`badge ${addr.isDefault ? "badge-red" : ""}`}>
                    {addr.isDefault ? "DEFAULT" : addr.addressType}
                  </span>
                  <p><strong>{addr.fullName}</strong> ({addr.phone})</p>
                  <p>{addr.houseNo}, {addr.street}</p>
                  <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                  <div className="action-row">
                    {!addr.isDefault && (
                      <button type="button" className="btn btn-black" onClick={() => handleSetDefault(addr.id)}>
                        Set as Default
                      </button>
                    )}
                    <button type="button" className="btn" onClick={() => { setEditingId(addr.id); setFormData(addr); }}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-red" onClick={() => setDeleteTargetId(addr.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Address?"
        message="Are you sure you want to delete this address?"
        confirmLabel="Yes, Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </main>
  );
}
