import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowEditModal(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    Promise.all([api.get(`/tasks/${id}`), api.get("/users")])
      .then(([taskRes, usersRes]) => {
        setTask(taskRes.data);
        setAttachments(taskRes.data.attachments || []);
        setAllUsers(usersRes.data);
      })
      .catch(() => setError("Failed to load task."))
      .finally(() => setLoading(false));
  }, [id]);

  // permission helpers
  const isAdmin = user?.role === "admin";
  const isCreator = task?.created_by === user?.id;
  const isAssignee = task?.assignees?.some((a) => a.id === user?.id);
  const isFullEditor = isAdmin || isCreator;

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
      toast.success("Task updated successfully!");
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setEditError(Object.values(errors)[0][0]);
      } else {
        setEditError("Failed to save changes.");
        toast.error("Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (attachmentId, fileName) => {
    try {
      const response = await api.get(`/attachments/${attachmentId}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download file.");
    }
  };

  const handleMultiSelect = (e, field) => {
    const selected = Array.from(e.target.selectedOptions, (o) =>
      Number(o.value),
    );
    setEditForm({ ...editForm, [field]: selected });
  };

  const handleDelete = async () => {
    toast.info(
      <div>
        <p style={{ margin: "0 0 0.5rem" }}>
          Are you sure you want to delete this task?
        </p>
        <div
          style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}
        >
          <button
            onClick={async () => {
              toast.dismiss("confirm-delete");
              try {
                await api.delete(`/tasks/${id}`);
                toast.success("Task deleted successfully!");
                navigate("/tasks");
              } catch {
                toast.error("Failed to delete task.");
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
            onClick={() => toast.dismiss("confirm-delete")}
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
      { toastId: "confirm-delete", autoClose: false, closeOnClick: false },
    );
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post(`/tasks/${id}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAttachments([...attachments, response.data]);
      toast.success("File uploaded successfully!");
    } catch {
      toast.error("Failed to upload file.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    toast.info(
      <div>
        <p style={{ margin: "0 0 0.5rem" }}>Delete this attachment?</p>
        <div
          style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}
        >
          <button
            onClick={async () => {
              toast.dismiss("confirm-delete-attachment");
              try {
                await api.delete(`/attachments/${attachmentId}`);
                setAttachments(
                  attachments.filter((a) => a.id !== attachmentId),
                );
                toast.success("Attachment deleted.");
              } catch {
                toast.error("Failed to delete attachment.");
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
            onClick={() => toast.dismiss("confirm-delete-attachment")}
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
      {
        toastId: "confirm-delete-attachment",
        autoClose: false,
        closeOnClick: false,
      },
    );
  };

  const priorityBadge = (priority) => badges[priority] || badges.low;
  const statusBadge = (status) => {
    if (status === "on hold") return badges.onHold;
    return badges[status] || badges.ongoing;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
                <p style={styles.ticketId}>Ticket : {task.ticket_id}</p>
              </div>
              <div style={styles.headerActions}>
                {(isFullEditor || isAssignee) && (
                  <button style={buttons.edit} onClick={openEditModal}>
                    Edit
                  </button>
                )}
                {isFullEditor && (
                  <button style={buttons.delete} onClick={handleDelete}>
                    Delete
                  </button>
                )}
              </div>
            </div>

            {/* Badges */}
            <div style={styles.badges}>
              <span style={priorityBadge(task.priority)}>{task.priority}</span>
              <span style={statusBadge(task.status)}>{task.status}</span>
              <span
                style={
                  task.shift === "morning"
                    ? badges.shiftMorning
                    : task.shift === "afternoon"
                      ? badges.shiftAfternoon
                      : badges.shiftNight
                }
              >
                {task.shift}
              </span>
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
                <h4 style={styles.cardLabel}>Due Date</h4>
                <p style={styles.cardValue}>
                  {new Date(task.due_date).toLocaleDateString()}
                </p>
              </div>
              {task.status === "closed" && task.closed_at && (
                <div style={styles.card}>
                  <h4 style={styles.cardLabel}>Closed Date</h4>
                  <p style={styles.cardValue}>
                    {new Date(task.closed_at).toLocaleDateString()}
                  </p>
                  <p
                    style={{ margin: 0, fontSize: "0.78rem", color: "#6b7280" }}
                  >
                    {new Date(task.closed_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}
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

            {/* Attachments */}
            <div style={styles.section}>
              <h3 style={{ ...styles.sectionTitle, marginBottom: "0.75rem" }}>
                Attachments
              </h3>
              {attachments.length === 0 ? (
                <p style={styles.empty}>No attachments yet.</p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  {attachments.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        backgroundColor: "#f9fafb",
                        padding: "0.6rem 1rem",
                        borderRadius: "4px",
                        border: "1px solid #e5e7eb",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <span style={{ fontSize: "1.2rem" }}>📎</span>
                        <div>
                          <button
                            onClick={() => handleDownload(a.id, a.file_name)}
                            style={{
                              background: "none",
                              border: "none",
                              color: theme.primary,
                              fontWeight: "500",
                              fontSize: "0.9rem",
                              cursor: "pointer",
                              padding: 0,
                              textAlign: "left",
                            }}
                          >
                            {a.file_name}
                          </button>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.75rem",
                              color: "#6b7280",
                            }}
                          >
                            {a.uploader?.name} · {formatFileSize(a.file_size)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && editForm && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.box}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!saving) handleEditSave();
              }}
              style={{ display: "block" }}
            >
              <h3 style={modalStyles.title}>Edit Task</h3>

              {editError && <p style={form.formError}>{editError}</p>}

              {isFullEditor ? (
                <>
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
                          setEditForm({
                            ...editForm,
                            debut_date: e.target.value,
                          })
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
                    <label style={form.label}>Ticket ID</label>
                    <input
                      type="text"
                      value={editForm.ticket_id || ""}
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

                  {isAdmin ? (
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

                  {/* Attachments */}
                  <div style={form.field}>
                    <label style={form.label}>Attachments</label>
                    {attachments.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.4rem",
                          marginBottom: "0.75rem",
                        }}
                      >
                        {attachments.map((a) => (
                          <div
                            key={a.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              backgroundColor: "#f9fafb",
                              padding: "0.5rem 0.75rem",
                              borderRadius: "4px",
                              border: "1px solid #e5e7eb",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                              }}
                            >
                              <span>📎</span>
                              <span
                                style={{
                                  fontSize: "0.85rem",
                                  color: "#374151",
                                }}
                              >
                                {a.file_name}
                              </span>
                              <span
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                }}
                              >
                                · {formatFileSize(a.file_size)}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteAttachment(a.id)}
                              style={{
                                ...buttons.delete,
                                padding: "0.2rem 0.5rem",
                                fontSize: "0.75rem",
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <label
                      style={{
                        display: "inline-block",
                        backgroundColor: "#f3f4f6",
                        color: "#374151",
                        border: "1px solid #d1d5db",
                        padding: "0.4rem 1rem",
                        borderRadius: "4px",
                        cursor: uploading ? "not-allowed" : "pointer",
                        fontSize: "0.85rem",
                        opacity: uploading ? 0.7 : 1,
                      }}
                    >
                      {uploading ? "Uploading..." : "+ Add File"}
                      <input
                        type="file"
                        onChange={handleUpload}
                        style={{ display: "none" }}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </>
              ) : (
                <>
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
                  <div style={form.field}>
                    <label style={form.label}>Resolution</label>
                    <textarea
                      value={editForm.resolution}
                      onChange={(e) =>
                        setEditForm({ ...editForm, resolution: e.target.value })
                      }
                      style={form.textarea}
                      rows={3}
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
                      rows={3}
                    />
                  </div>
                </>
              )}

              <div style={modalStyles.buttons}>
                <button
                  type="button"
                  style={buttons.cancel}
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" style={buttons.primary} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
