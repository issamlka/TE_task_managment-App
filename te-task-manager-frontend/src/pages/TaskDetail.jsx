import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import {
  layout,
  feedback,
  form,
  buttons,
  badges,
  modalStyles,
} from "../styles/common.styles";
import { taskDetailStyles as styles } from "../styles/taskdetail.styles";

export default function TaskDetail() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [allUsers, setAllUsers] = useState([]);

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

  const priorityBadge = (priority) => badges[priority] || badges.low;
  const statusBadge = (status) => {
    if (status === "on hold") return badges.onHold;
    return badges[status] || badges.ongoing;
  };

  return (
    <div style={layout.container}>
      <Navbar />

      <div style={layout.contentNarrow}>
        {error && <p style={feedback.error}>{error}</p>}

        {loading ? (
          <p style={feedback.loadingText}>Loading task...</p>
        ) : !task ? (
          <p style={feedback.error}>Task not found.</p>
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
                    <button style={buttons.edit} onClick={openEditModal}>
                      Edit
                    </button>
                    <button style={buttons.delete} onClick={handleDelete}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Badges */}
            <div style={styles.badges}>
              <span style={priorityBadge(task.priority)}>{task.priority}</span>
              <span style={statusBadge(task.status)}>{task.status}</span>
              <span style={badges.shift}>{task.shift}</span>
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
                    <span key={a.id} style={badges.person}>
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
                    <span key={s.id} style={badges.person}>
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
        <div style={modalStyles.overlay}>
          <div style={modalStyles.box}>
            <h3 style={modalStyles.title}>Edit Task</h3>

            {editError && <p style={form.formError}>{editError}</p>}

            <div style={form.field}>
              <label style={form.label}>Title *</label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                style={form.input}
              />
            </div>

            <div style={form.row}>
              <div style={form.field}>
                <label style={form.label}>Debut Date *</label>
                <input
                  type="date"
                  value={editForm.debut_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, debut_date: e.target.value })
                  }
                  style={form.input}
                />
              </div>
              <div style={form.field}>
                <label style={form.label}>End Date</label>
                <input
                  type="date"
                  value={editForm.end_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, end_date: e.target.value })
                  }
                  style={form.input}
                />
              </div>
            </div>

            <div style={form.field}>
              <label style={form.label}>Ticket ID *</label>
              <input
                type="text"
                value={editForm.ticket_id}
                onChange={(e) =>
                  setEditForm({ ...editForm, ticket_id: e.target.value })
                }
                style={form.input}
              />
            </div>

            <div style={form.field}>
              <label style={form.label}>Shift *</label>
              <select
                value={editForm.shift}
                onChange={(e) =>
                  setEditForm({ ...editForm, shift: e.target.value })
                }
                style={form.input}
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="night">Night</option>
              </select>
            </div>

            <div style={form.row}>
              <div style={form.field}>
                <label style={form.label}>Priority *</label>
                <select
                  value={editForm.priority}
                  onChange={(e) =>
                    setEditForm({ ...editForm, priority: e.target.value })
                  }
                  style={form.input}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div style={form.field}>
                <label style={form.label}>Status *</label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                  style={form.input}
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="closed">Closed</option>
                  <option value="on hold">On Hold</option>
                </select>
              </div>
            </div>

            {user?.role === "admin" ? (
              <div style={form.field}>
                <label style={form.label}>
                  Assignees * (hold Ctrl for multiple)
                </label>
                <select
                  multiple
                  value={editForm.assignees}
                  onChange={(e) => handleMultiSelect(e, "assignees")}
                  style={form.multiSelect}
                >
                  {allUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div style={form.field}>
                <label style={form.label}>Assigned To</label>
                <input
                  type="text"
                  value={user?.name}
                  style={{ ...form.input, backgroundColor: "#f3f4f6" }}
                  disabled
                />
              </div>
            )}

            <div style={form.field}>
              <label style={form.label}>
                Supporters (hold Ctrl for multiple)
              </label>
              <select
                multiple
                value={editForm.supporters}
                onChange={(e) => handleMultiSelect(e, "supporters")}
                style={form.multiSelect}
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div style={form.field}>
              <label style={form.label}>Due Date *</label>
              <input
                type="date"
                value={editForm.due_date}
                onChange={(e) =>
                  setEditForm({ ...editForm, due_date: e.target.value })
                }
                style={form.input}
              />
            </div>

            <div style={form.field}>
              <label style={form.label}>Resolution</label>
              <textarea
                value={editForm.resolution}
                onChange={(e) =>
                  setEditForm({ ...editForm, resolution: e.target.value })
                }
                style={form.textarea}
                rows={2}
              />
            </div>

            <div style={form.field}>
              <label style={form.label}>Comment</label>
              <textarea
                value={editForm.comment}
                onChange={(e) =>
                  setEditForm({ ...editForm, comment: e.target.value })
                }
                style={form.textarea}
                rows={2}
              />
            </div>

            <div style={modalStyles.buttons}>
              <button
                style={buttons.cancel}
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>
              <button
                style={buttons.primary}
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
