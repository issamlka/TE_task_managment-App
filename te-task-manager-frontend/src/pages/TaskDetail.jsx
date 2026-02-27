import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import theme from "../theme";

export default function TaskDetail() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  // edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/tasks/${id}`), api.get("/users")])
      .then(([taskRes, usersRes]) => {
        setTask(taskRes.data);
        setAllUsers(usersRes.data);
      })
      .catch(() => setError("Failed to load task."))
      .finally(() => setLoading(false));
  }, [id]);

  const openEditModal = () => {
    setEditForm({
      title: task.title,
      ticket_id: task.ticket_id,
      shift: task.shift,
      debut_date: task.debut_date ? task.debut_date.split("T")[0] : "",
      end_date: task.end_date ? task.end_date.split("T")[0] : "",
      due_date: task.due_date ? task.due_date.split("T")[0] : "",
      priority: task.priority,
      status: task.status,
      resolution: task.resolution || "",
      comment: task.comment || "",
      assignees: task.assignees.map((a) => a.id),
      supporters: task.supporters.map((s) => s.id),
    });
    setEditError("");
    setShowEditModal(true);
  };

  const handleEditSave = async () => {
    setEditError("");
    setSaving(true);
    try {
      await api.put(`/tasks/${id}`, editForm);
      const refreshed = await api.get(`/tasks/${id}`);
      setTask(refreshed.data);
      setShowEditModal(false);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setEditError(Object.values(errors)[0][0]);
      } else {
        setEditError("Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleMultiSelect = (e, field) => {
    const selected = Array.from(e.target.selectedOptions, (o) =>
      Number(o.value),
    );
    setEditForm({ ...editForm, [field]: selected });
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate("/tasks");
    } catch {
      alert("Failed to delete task.");
    }
  };

  const priorityColor = (priority) => {
    if (priority === "high") return styles.badgeHigh;
    if (priority === "medium") return styles.badgeMedium;
    return styles.badgeLow;
  };

  const statusColor = (status) => {
    if (status === "ongoing") return styles.badgeOngoing;
    if (status === "closed") return styles.badgeClosed;
    return styles.badgeOnHold;
  };

  return (
    <div style={styles.container}>
      <Navbar />

      <div style={styles.content}>
        {error && <p style={styles.error}>{error}</p>}

        {loading ? (
          <p style={styles.loadingText}>Loading task...</p>
        ) : !task ? (
          <p style={styles.error}>Task not found.</p>
        ) : (
          <>
            {/* Header */}
            <div style={styles.header}>
              <div>
                <h2 style={styles.title}>{task.title}</h2>
                <p style={styles.ticketId}>Ticket: {task.ticket_id}</p>
              </div>
              <div style={styles.headerActions}>
                {(user?.role === "admin" || task.created_by === user?.id) && (
                  <>
                    <button style={styles.editButton} onClick={openEditModal}>
                      Edit
                    </button>
                    <button style={styles.deleteButton} onClick={handleDelete}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Badges */}
            <div style={styles.badges}>
              <span style={priorityColor(task.priority)}>{task.priority}</span>
              <span style={statusColor(task.status)}>{task.status}</span>
              <span style={styles.badgeShift}>{task.shift}</span>
            </div>

            {/* Details Grid */}
            <div style={styles.grid}>
              <div style={styles.card}>
                <h4 style={styles.cardLabel}>Debut Date</h4>
                <p style={styles.cardValue}>
                  {new Date(task.debut_date).toLocaleDateString()}
                </p>
              </div>
              <div style={styles.card}>
                <h4 style={styles.cardLabel}>End Date</h4>
                <p style={styles.cardValue}>
                  {task.end_date
                    ? new Date(task.end_date).toLocaleDateString()
                    : "—"}
                </p>
              </div>
              <div style={styles.card}>
                <h4 style={styles.cardLabel}>Due Date</h4>
                <p style={styles.cardValue}>
                  {new Date(task.due_date).toLocaleDateString()}
                </p>
              </div>
              <div style={styles.card}>
                <h4 style={styles.cardLabel}>Created By</h4>
                <p style={styles.cardValue}>{task.creator?.name}</p>
              </div>
            </div>

            {/* People */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Assigned To</h3>
              <div style={styles.peopleList}>
                {task.assignees.length === 0 ? (
                  <p style={styles.empty}>No assignees.</p>
                ) : (
                  task.assignees.map((a) => (
                    <span key={a.id} style={styles.personBadge}>
                      {a.name}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Supported By</h3>
              <div style={styles.peopleList}>
                {task.supporters.length === 0 ? (
                  <p style={styles.empty}>No supporters.</p>
                ) : (
                  task.supporters.map((s) => (
                    <span key={s.id} style={styles.personBadge}>
                      {s.name}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Resolution */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Resolution</h3>
              <div style={styles.textBox}>
                {task.resolution || "No resolution provided yet."}
              </div>
            </div>

            {/* Comment */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Comment</h3>
              <div style={styles.textBox}>
                {task.comment || "No comments yet."}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && editForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Edit Task</h3>

            {editError && <p style={styles.formError}>{editError}</p>}

            <div style={styles.field}>
              <label style={styles.label}>Title *</label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                style={styles.input}
              />
            </div>

            <div style={styles.modalRow}>
              <div style={styles.field}>
                <label style={styles.label}>Debut Date *</label>
                <input
                  type="date"
                  value={editForm.debut_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, debut_date: e.target.value })
                  }
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <input
                  type="date"
                  value={editForm.end_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, end_date: e.target.value })
                  }
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Ticket ID *</label>
              <input
                type="text"
                value={editForm.ticket_id}
                onChange={(e) =>
                  setEditForm({ ...editForm, ticket_id: e.target.value })
                }
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Shift *</label>
              <select
                value={editForm.shift}
                onChange={(e) =>
                  setEditForm({ ...editForm, shift: e.target.value })
                }
                style={styles.input}
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="night">Night</option>
              </select>
            </div>

            <div style={styles.modalRow}>
              <div style={styles.field}>
                <label style={styles.label}>Priority *</label>
                <select
                  value={editForm.priority}
                  onChange={(e) =>
                    setEditForm({ ...editForm, priority: e.target.value })
                  }
                  style={styles.input}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Status *</label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                  style={styles.input}
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="closed">Closed</option>
                  <option value="on hold">On Hold</option>
                </select>
              </div>
            </div>

            {user?.role === "admin" ? (
              <div style={styles.field}>
                <label style={styles.label}>
                  Assignees * (hold Ctrl for multiple)
                </label>
                <select
                  multiple
                  value={editForm.assignees}
                  onChange={(e) => handleMultiSelect(e, "assignees")}
                  style={styles.multiSelect}
                >
                  {allUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div style={styles.field}>
                <label style={styles.label}>Assigned To</label>
                <input
                  type="text"
                  value={user?.name}
                  style={{ ...styles.input, backgroundColor: "#f3f4f6" }}
                  disabled
                />
              </div>
            )}

            <div style={styles.field}>
              <label style={styles.label}>
                Supporters (hold Ctrl for multiple)
              </label>
              <select
                multiple
                value={editForm.supporters}
                onChange={(e) => handleMultiSelect(e, "supporters")}
                style={styles.multiSelect}
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Due Date *</label>
              <input
                type="date"
                value={editForm.due_date}
                onChange={(e) =>
                  setEditForm({ ...editForm, due_date: e.target.value })
                }
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Resolution</label>
              <textarea
                value={editForm.resolution}
                onChange={(e) =>
                  setEditForm({ ...editForm, resolution: e.target.value })
                }
                style={styles.textarea}
                rows={2}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Comment</label>
              <textarea
                value={editForm.comment}
                onChange={(e) =>
                  setEditForm({ ...editForm, comment: e.target.value })
                }
                style={styles.textarea}
                rows={2}
              />
            </div>

            <div style={styles.modalButtons}>
              <button
                style={styles.cancelButton}
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>
              <button
                style={styles.saveButton}
                onClick={handleEditSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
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
  content: { padding: "2rem", maxWidth: "900px", margin: "0 auto" },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  loadingText: { textAlign: "center", color: "#6b7280", padding: "2rem" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1rem",
  },
  title: { color: "#111827", margin: "0 0 0.25rem 0" },
  ticketId: { color: "#6b7280", margin: 0, fontSize: "0.9rem" },
  headerActions: { display: "flex", gap: "0.5rem" },
  editButton: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  deleteButton: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  badges: { display: "flex", gap: "0.5rem", marginBottom: "1.5rem" },
  badgeShift: {
    backgroundColor: "#f3e8ff",
    color: "#7c3aed",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeHigh: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeMedium: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeLow: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeOngoing: {
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeClosed: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  badgeOnHold: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: "1rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  cardLabel: {
    color: "#6b7280",
    fontSize: "0.8rem",
    margin: "0 0 0.25rem 0",
    fontWeight: "500",
  },
  cardValue: { color: "#111827", fontWeight: "600", margin: 0 },
  section: {
    backgroundColor: "#ffffff",
    padding: "1.25rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    marginBottom: "1rem",
  },
  sectionTitle: { color: "#374151", margin: "0 0 0.75rem 0", fontSize: "1rem" },
  peopleList: { display: "flex", flexWrap: "wrap", gap: "0.5rem" },
  personBadge: {
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.3rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.85rem",
    fontWeight: "500",
  },
  empty: { color: "#9ca3af", margin: 0, fontSize: "0.9rem" },
  textBox: {
    backgroundColor: "#f9fafb",
    padding: "0.75rem",
    borderRadius: "4px",
    color: "#374151",
    fontSize: "0.9rem",
    lineHeight: "1.5",
  },
  // Modal styles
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
    width: "90%",
    maxWidth: "600px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  modalTitle: {
    margin: "0 0 1.5rem 0",
    fontSize: "1.5rem",
    fontWeight: "600",
    color: theme.primary,
  },
  formError: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  field: { marginBottom: "1rem", flex: 1 },
  label: {
    display: "block",
    marginBottom: "0.5rem",
    fontSize: "0.9rem",
    fontWeight: "500",
    color: "#374151",
  },
  input: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    boxSizing: "border-box",
  },
  textarea: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    fontFamily: "inherit",
    resize: "vertical",
    boxSizing: "border-box",
  },
  multiSelect: {
    backgroundColor: "white",
    color: "black",
    width: "100%",
    padding: "0.6rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    minHeight: "100px",
    boxSizing: "border-box",
  },
  modalRow: { display: "flex", gap: "1rem", marginBottom: "0" },
  modalButtons: {
    display: "flex",
    gap: "1rem",
    justifyContent: "flex-end",
    marginTop: "2rem",
  },
  cancelButton: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: "500",
  },
  saveButton: {
    backgroundColor: theme.primary,
    color: "#ffffff",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: "500",
  },
};
