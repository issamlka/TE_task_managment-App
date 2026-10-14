import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import theme from "../theme";
import { toast } from "react-toastify";
import {
  layout,
  feedback,
  form,
  buttons,
  badges,
  tableStyles,
  paginationStyles,
  modalStyles,
  pageHeader,
} from "../styles/common.styles";
import { adminStyles } from "../styles/admin.styles";

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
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

  useEffect(() => {
    if (!showModal) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [showModal]);

  const fetchUsers = () => {
    api
      .get("/admin/users")
      .then((response) => {
        const sorted = response.data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setUsers(sorted);
      })
      .catch(() => setError("Failed to load users."))
      .finally(() => setLoading(false));
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const openCreate = () => {
    setEditingUser(null);
    setUserForm({ name: "", email: "", password: "", role: "user" });
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setUserForm({ name: u.name, email: u.email, password: "", role: u.role });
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
        await api.put(`/admin/users/${editingUser.id}`, userForm);
        toast.success("User updated successfully!");
      } else {
        await api.post("/admin/users", userForm);
        toast.success("User created successfully!");
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setFormError(Object.values(errors)[0][0]);
      } else {
        setFormError("Failed to save user.");
        toast.error("Failed to save user.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    toast.info(
      <div>
        <p style={{ margin: "0 0 0.5rem" }}>
          Are you sure you want to delete this user?
        </p>
        <div
          style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}
        >
          <button
            onClick={async () => {
              toast.dismiss("confirm-delete-user");
              try {
                await api.delete(`/admin/users/${id}`);
                setUsers((prev) => prev.filter((u) => u.id !== id));
                toast.success("User deleted successfully!");
              } catch (err) {
                toast.error(
                  err.response?.data?.message || "Failed to delete user.",
                );
              }
            }}
            style={{
              backgroundColor: "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              padding: "0.3rem 0.75rem",
              cursor: "pointer",
            }}
          >
            Delete
          </button>
          <button
            onClick={() => toast.dismiss("confirm-delete-user")}
            style={{
              backgroundColor: "#e5e7eb",
              color: "#374151",
              border: "none",
              borderRadius: "4px",
              padding: "0.3rem 0.75rem",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>,
      { toastId: "confirm-delete-user", autoClose: false, closeOnClick: false },
    );
  };

  return (
    <div style={layout.container}>
      <Navbar />

      <div style={layout.content}>
        <div style={pageHeader.wrapper}>
          <div>
            <h2 style={{ color: "#111827", marginBottom: "0.25rem" }}>
              Admin Panel
            </h2>
            <p style={{ color: "#6b7280", margin: 0 }}>
              Manage all users in the system
            </p>
          </div>
          <button style={buttons.primary} onClick={openCreate}>
            + New User
          </button>
        </div>

        {error && <p style={feedback.error}>{error}</p>}

        {loading ? (
          <p style={feedback.loadingText}>Loading users...</p>
        ) : (
          <div style={tableStyles.container}>
            <div style={tableStyles.toolbar}>
              <span style={tableStyles.count}>
                {filtered.length} user{filtered.length !== 1 ? "s" : ""}
              </span>
              <input
                type="text"
                placeholder="Search by name, email or role..."
                value={search}
                onChange={handleSearch}
                style={adminStyles.searchInputWide}
              />
            </div>

            <table style={tableStyles.table}>
              <thead>
                <tr style={tableStyles.head}>
                  <th style={tableStyles.th}>#</th>
                  <th style={tableStyles.th}>Name</th>
                  <th style={tableStyles.th}>Email</th>
                  <th style={tableStyles.th}>Role</th>
                  <th style={tableStyles.th}>Created At</th>
                  <th style={tableStyles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={feedback.noData}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((u) => (
                    <tr key={u.id} style={tableStyles.row}>
                      <td style={tableStyles.td}>{u.id}</td>
                      <td style={tableStyles.td}>{u.name}</td>
                      <td style={tableStyles.td}>{u.email}</td>
                      <td style={tableStyles.td}>
                        <span
                          style={
                            u.role === "admin" ? badges.admin : badges.user
                          }
                        >
                          {u.role}
                        </span>
                      </td>
                      <td style={tableStyles.td}>
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td style={tableStyles.td}>
                        <div style={tableStyles.actions}>
                          <button
                            style={buttons.edit}
                            onClick={() => openEdit(u)}
                          >
                            Edit
                          </button>
                          {u.id !== user?.id && (
                            <button
                              style={buttons.delete}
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

            {totalPages > 1 && (
              <div style={paginationStyles.wrapper}>
                <button
                  style={{
                    ...paginationStyles.btn,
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
                        ...paginationStyles.btn,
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
                    ...paginationStyles.btn,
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

      {showModal && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.boxSmall}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!saving) handleSave();
              }}
              style={{ display: "block" }}
            >
              <h3 style={{ color: "#111827", margin: "0 0 1.5rem 0" }}>
                {editingUser ? "Edit User" : "Create New User"}
              </h3>

              {formError && <p style={form.formError}>{formError}</p>}

              <div style={form.field}>
                <label style={form.label}>Name *</label>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={(e) =>
                    setUserForm({ ...userForm, name: e.target.value })
                  }
                  style={form.input}
                  placeholder="Full name"
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>Email *</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm({ ...userForm, email: e.target.value })
                  }
                  style={form.input}
                  placeholder="Email address"
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>
                  Password {editingUser ? "(leave blank to keep current)" : "*"}
                </label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) =>
                    setUserForm({ ...userForm, password: e.target.value })
                  }
                  style={form.input}
                  placeholder="Password"
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>Role *</label>
                <select
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm({ ...userForm, role: e.target.value })
                  }
                  style={form.input}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div style={modalStyles.buttons}>
                <button
                  type="button"
                  style={buttons.cancelOutline}
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" style={buttons.primary} disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save Changes"
                      : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
