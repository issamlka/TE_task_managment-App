import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import theme from "../theme";

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // data table state
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // modal state
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    api
      .get("/admin/users")
      .then((response) => {
        // sort by latest created first
        const sorted = response.data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setUsers(sorted);
      })
      .catch(() => setError("Failed to load users."))
      .finally(() => setLoading(false));
  };

  // filtered users based on search
  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase()),
  );

  // pagination
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1); // reset to page 1 on search
  };

  const openCreate = () => {
    setEditingUser(null);
    setForm({ name: "", email: "", password: "", role: "user" });
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormError("");
  };

  const handleSave = async () => {
    setFormError("");
    setSaving(true);
    try {
      if (editingUser) {
        await api.put(`/admin/users/${editingUser.id}`, form);
      } else {
        await api.post("/admin/users", form);
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setFormError(Object.values(errors)[0][0]);
      } else {
        setFormError("Failed to save user.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter((u) => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user.");
    }
  };

  return (
    <div style={styles.container}>
      <Navbar />

      <div style={styles.content}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Admin Panel</h2>
            <p style={styles.subtitle}>Manage all users in the system</p>
          </div>
          <button style={styles.newButton} onClick={openCreate}>
            + New User
          </button>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        {loading ? (
          <p style={styles.loadingText}>Loading users...</p>
        ) : (
          <div style={styles.tableContainer}>
            {/* Search bar */}
            <div style={styles.tableToolbar}>
              <span style={styles.totalCount}>
                {filtered.length} user{filtered.length !== 1 ? "s" : ""}
              </span>
              <input
                type="text"
                placeholder="Search by name, email or role..."
                value={search}
                onChange={handleSearch}
                style={styles.searchInput}
              />
            </div>

            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Created At</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={styles.noData}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((u) => (
                    <tr key={u.id} style={styles.tableRow}>
                      <td style={styles.td}>{u.id}</td>
                      <td style={styles.td}>{u.name}</td>
                      <td style={styles.td}>{u.email}</td>
                      <td style={styles.td}>
                        <span
                          style={
                            u.role === "admin"
                              ? styles.badgeAdmin
                              : styles.badgeUser
                          }
                        >
                          {u.role}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            style={styles.editButton}
                            onClick={() => openEdit(u)}
                          >
                            Edit
                          </button>
                          {u.id !== user?.id && (
                            <button
                              style={styles.deleteButton}
                              onClick={() => handleDelete(u.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button
                  style={{
                    ...styles.pageBtn,
                    opacity: currentPage === 1 ? 0.4 : 1,
                    cursor: currentPage === 1 ? "default" : "pointer",
                  }}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      style={{
                        ...styles.pageBtn,
                        backgroundColor:
                          currentPage === page ? theme.primary : "#ffffff",
                        color: currentPage === page ? "#ffffff" : "#374151",
                        border: `1px solid ${currentPage === page ? theme.primary : "#d1d5db"}`,
                      }}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  style={{
                    ...styles.pageBtn,
                    opacity: currentPage === totalPages ? 0.4 : 1,
                    cursor: currentPage === totalPages ? "default" : "pointer",
                  }}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {editingUser ? "Edit User" : "Create New User"}
            </h3>

            {formError && <p style={styles.formError}>{formError}</p>}

            <div style={styles.field}>
              <label style={styles.label}>Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={styles.input}
                placeholder="Full name"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={styles.input}
                placeholder="Email address"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Password {editingUser ? "(leave blank to keep current)" : "*"}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={styles.input}
                placeholder="Password"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Role *</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                style={styles.input}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div style={styles.modalButtons}>
              <button style={styles.cancelButton} onClick={closeModal}>
                Cancel
              </button>
              <button
                style={styles.saveButton}
                onClick={handleSave}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingUser
                    ? "Save Changes"
                    : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", backgroundColor: "#f3f4f6" },
  content: { padding: "2rem", maxWidth: "1200px", margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1.5rem",
  },
  title: { color: "#111827", marginBottom: "0.25rem" },
  subtitle: { color: "#6b7280", margin: 0 },
  newButton: {
    backgroundColor: theme.primary,
    color: "#ffffff",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  loadingText: { textAlign: "center", color: "#6b7280", padding: "2rem" },
  tableContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflow: "hidden",
  },
  tableToolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 1.5rem",
    borderBottom: "1px solid #e5e7eb",
  },
  totalCount: {
    fontSize: "0.9rem",
    color: "#6b7280",
  },
  searchInput: {
    backgroundColor: "#f9fafb",
    color: "#000000",
    padding: "0.5rem 1rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    width: "280px",
    boxSizing: "border-box",
    outline: "none",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  tableHead: { backgroundColor: "#f9fafb" },
  th: {
    padding: "0.75rem 1rem",
    textAlign: "left",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
  },
  tableRow: { borderBottom: "1px solid #f3f4f6" },
  td: { padding: "0.75rem 1rem", color: "#374151", fontSize: "0.9rem" },
  noData: { textAlign: "center", padding: "2rem", color: "#9ca3af" },
  actions: { display: "flex", gap: "0.5rem" },
  editButton: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  deleteButton: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  badgeAdmin: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeUser: {
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "0.5rem",
    padding: "1rem",
    borderTop: "1px solid #e5e7eb",
  },
  pageBtn: {
    padding: "0.4rem 0.75rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    backgroundColor: "#ffffff",
    color: "#374151",
    cursor: "pointer",
    fontSize: "0.85rem",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    padding: "2rem",
    width: "100%",
    maxWidth: "480px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  modalTitle: { color: "#111827", margin: "0 0 1.5rem 0" },
  formError: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
    fontSize: "0.9rem",
  },
  field: { marginBottom: "1rem" },
  label: {
    display: "block",
    marginBottom: "0.25rem",
    color: "#374151",
    fontWeight: "500",
    fontSize: "0.9rem",
  },
  input: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.625rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  modalButtons: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1rem",
    marginTop: "1.5rem",
  },
  cancelButton: {
    backgroundColor: "#ffffff",
    color: "#374151",
    border: "1px solid #d1d5db",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
  },
  saveButton: {
    backgroundColor: theme.primary,
    color: "#ffffff",
    border: "none",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
  },
};
