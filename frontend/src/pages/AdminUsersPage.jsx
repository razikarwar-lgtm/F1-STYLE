import { useEffect, useState } from "react";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [targetUser, setTargetUser] = useState(null);

  const loadUsers = () => {
    api
      .get("/admin/users/", {
        params: { search: appliedSearch, status: statusFilter, sort: sortBy, page },
      })
      .then((res) => {
        setUsers(res.data.data);
        setPagination(res.data.pagination);
      });
  };

  useEffect(() => {
    loadUsers();
  }, [appliedSearch, statusFilter, sortBy, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
  };

  const confirmToggleBlock = async () => {
    await api.patch(`/admin/users/${targetUser.id}/toggle-block/`);
    setTargetUser(null);
    loadUsers();
  };

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-label">[ ADMIN // PADDOCK ]</div>
        <div className="admin-nav-item admin-nav-active">User Management</div>
      </aside>

      <section className="admin-main">
        <div className="telemetry-header">
          <div>
            <p className="mono-tag">[ SECTOR 02 // USER DATABASE ]</p>
            <h1 className="console-title">ALL REGISTERED USERS</h1>
            <p className="console-subtitle">Sorted by newest joined first.</p>
          </div>
          <div className="telemetry-pill">
            <span className="red-dot" />
            <span>[ TOTAL USERS: {pagination.totalItems} ]</span>
          </div>
        </div>

        <div className="racing-stripe-bar">
          <span className="racing-stripe-red" />
          <span className="racing-stripe-white" />
        </div>

        <form className="search-deck" onSubmit={handleSearchSubmit}>
          <div className="search-bar-row">
            <div className="search-input-wrap">
              <input
                type="text"
                className="form-input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, email, or phone..."
              />
              {searchInput && (
                <button type="button" className="btn" onClick={handleClearSearch}>
                  ✕ Clear
                </button>
              )}
              <button type="submit" className="btn btn-red">Search</button>
            </div>

            <select
              className="form-input filter-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="blocked">Blocked Only</option>
            </select>

            <select
              className="form-input filter-select"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            >
              <option value="latest">Latest Registered First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </form>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.fullName}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || "-"}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${u.isBlocked ? "badge-red" : ""}`}>
                      {u.isBlocked ? "BLOCKED" : "ACTIVE"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn ${u.isBlocked ? "btn-black" : "btn-red"}`}
                      onClick={() => setTargetUser(u)}
                    >
                      {u.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <button
            type="button"
            className="btn"
            disabled={!pagination.hasPrevious}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
          <button
            type="button"
            className="btn"
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>

        <ConfirmModal
          isOpen={Boolean(targetUser)}
          title={targetUser?.isBlocked ? "Unblock This User?" : "Block This User?"}
          message={
            targetUser?.isBlocked
              ? `Allow ${targetUser?.fullName} to log in and use F1 Style again?`
              : `Blocking ${targetUser?.fullName} will stop them from using protected features.`
          }
          confirmLabel={targetUser?.isBlocked ? "Yes, Unblock" : "Yes, Block"}
          onConfirm={confirmToggleBlock}
          onCancel={() => setTargetUser(null)}
        />
      </section>
    </main>
  );
}
