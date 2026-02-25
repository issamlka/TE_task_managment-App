import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import theme from "../theme";

export default function TaskList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCell, setEditingCell] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // data table state
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const [form, setForm] = useState({
    title: "",
    ticket_id: "",
    shift: "morning",
    debut_date: "",
    end_date: "",
    due_date: "",
    priority: "medium",
    status: "ongoing",
    resolution: "",
    comment: "",
    assignees: [],
    supporters: [],
  });

  useEffect(() => {
    api
      .get("/tasks")
      .then((response) => {
        const sorted = response.data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        setTasks(sorted);
      })
      .catch(() => setError("Failed to load tasks."))
      .finally(() => setLoading(false));

    api
      .get("/users")
      .then((response) => setAllUsers(response.data))
      .catch(() => {});
  }, []);

  // filtered tasks based on search
  const filtered = tasks.filter((task) => {
    const q = search.toLowerCase();
    return (
      task.title?.toLowerCase().includes(q) ||
      task.ticket_id?.toLowerCase().includes(q) ||
      task.shift?.toLowerCase().includes(q) ||
      task.priority?.toLowerCase().includes(q) ||
      task.status?.toLowerCase().includes(q) ||
      task.assignees?.some((a) => a.name.toLowerCase().includes(q)) ||
      task.supporters?.some((s) => s.name.toLowerCase().includes(q))
    );
  });

  // pagination
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((task) => task.id !== id));
    } catch {
      alert("Failed to delete task.");
    }
  };

  const openCreateModal = () => {
    setForm({
      title: "",
      ticket_id: "",
      shift: "morning",
      debut_date: "",
      end_date: "",
      due_date: "",
      priority: "medium",
      status: "ongoing",
      resolution: "",
      comment: "",
      assignees: [],
      supporters: [],
    });
    setFormError("");
    setShowModal(true);
  };

  const handleCreateTask = async () => {
    setFormError("");
    setSaving(true);
    try {
      await api.post("/tasks", form);
      const refreshed = await api.get("/tasks");
      const sorted = refreshed.data.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
      setTasks(sorted);
      setShowModal(false);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setFormError(Object.values(errors)[0][0]);
      } else {
        setFormError("Failed to create task.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleMultiSelect = (e, field) => {
    const selected = Array.from(e.target.selectedOptions, (o) =>
      Number(o.value),
    );
    setForm({ ...form, [field]: selected });
  };

  const startEdit = (task, field) => {
    if (user?.role !== "admin" && task.created_by !== user?.id) return;

    let value;
    if (field === "assignees") {
      value = task.assignees.map((a) => a.id);
    } else if (field === "supporters") {
      value = task.supporters.map((s) => s.id);
    } else if (["debut_date", "end_date", "due_date"].includes(field)) {
      const raw = task[field];
      value = raw ? raw.split("T")[0] : "";
    } else {
      value = task[field] || "";
    }

    setEditingCell({ taskId: task.id, field });
    setEditingValue(value);
  };

  const saveEdit = async (task) => {
    const field = editingCell.field;

    const payload = {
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
    };

    payload[field] = editingValue;

    try {
      await api.put(`/tasks/${task.id}`, payload);
      const refreshed = await api.get("/tasks");
      const sorted = refreshed.data.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
      setTasks(sorted);
    } catch {
      alert("Failed to save changes.");
    }

    setEditingCell(null);
    setEditingValue("");
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditingValue("");
  };

  const isEditing = (taskId, field) =>
    editingCell?.taskId === taskId && editingCell?.field === field;

  const canEdit = (task) =>
    user?.role === "admin" || task.created_by === user?.id;

  const renderCell = (task, field, displayValue) => {
    if (!isEditing(task.id, field)) {
      return (
        <span
          onDoubleClick={() => startEdit(task, field)}
          style={{ cursor: canEdit(task) ? "pointer" : "default" }}
          title={canEdit(task) ? "Double-click to edit" : ""}
        >
          {displayValue}
        </span>
      );
    }

    if (["title", "ticket_id"].includes(field)) {
      return (
        <input
          autoFocus
          type="text"
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onBlur={() => saveEdit(task)}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveEdit(task);
            if (e.key === "Escape") cancelEdit();
          }}
          style={{ ...styles.inlineInput, textAlign: "center" }}
        />
      );
    }

    if (["debut_date", "end_date", "due_date"].includes(field)) {
      return (
        <input
          autoFocus
          type="date"
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onBlur={() => saveEdit(task)}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveEdit(task);
            if (e.key === "Escape") cancelEdit();
          }}
          style={{
            ...styles.inlineInput,
            textAlign: "center",
            fontSize: "0.75rem",
            padding: "0.1rem 0.1rem",
          }}
        />
      );
    }

    if (["shift", "priority", "status"].includes(field)) {
      const options = {
        shift: ["morning", "afternoon", "night"],
        priority: ["high", "medium", "low"],
        status: ["ongoing", "closed", "on hold"],
      };
      return (
        <select
          autoFocus
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onBlur={() => saveEdit(task)}
          onKeyDown={(e) => e.key === "Escape" && cancelEdit()}
          style={{ ...styles.inlineSelect, textAlign: "center" }}
        >
          {options[field].map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }

    if (["assignees", "supporters"].includes(field)) {
      return (
        <select
          autoFocus
          value={editingValue[0] || ""}
          onChange={(e) => setEditingValue([Number(e.target.value)])}
          onBlur={() => saveEdit(task)}
          onKeyDown={(e) => e.key === "Escape" && cancelEdit()}
          style={{ ...styles.inlineSelect, textAlign: "center" }}
        >
          <option value="">— None —</option>
          {allUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      );
    }

    return displayValue;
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
        <div style={styles.header}>
          <h2 style={styles.title}></h2>
          <button style={styles.newButton} onClick={openCreateModal}>
            + New Task
          </button>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        {loading ? (
          <p style={styles.loadingText}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div style={styles.empty}>
            <p>No tasks found. Create your first task!</p>
          </div>
        ) : (
          <div style={styles.tableContainer}>
            {/* Search toolbar */}
            <div style={styles.tableToolbar}>
              <span style={styles.totalCount}>
                {filtered.length} task{filtered.length !== 1 ? "s" : ""}
              </span>
              <input
                type="text"
                placeholder="Search by title, ticket, status, priority..."
                value={search}
                onChange={handleSearch}
                style={styles.searchInput}
              />
            </div>

            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Task Id</th>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Debut Date</th>
                  <th style={styles.th}>End Date</th>
                  <th style={styles.th}>Ticket ID</th>
                  <th style={styles.th}>Shift</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Assigned To</th>
                  <th style={styles.th}>Supporters</th>
                  <th style={styles.th}>Due Date</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="12" style={styles.noData}>
                      No tasks match your search.
                    </td>
                  </tr>
                ) : (
                  paginated.map((task) => (
                    <tr
                      key={task.id}
                      style={{
                        ...styles.tableRow,
                        backgroundColor:
                          task.status === "closed"
                            ? "#dcfce7"
                            : task.status === "on hold"
                              ? "#e8f5ff"
                              : task.status === "ongoing"
                                ? "#fef9c3"
                                : "#ffffff",
                      }}
                    >
                      <td style={styles.td}>{task.id}</td>

                      <td style={styles.td}>
                        {renderCell(task, "title", task.title)}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "debut_date",
                          new Date(task.debut_date).toLocaleDateString(),
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "end_date",
                          task.end_date
                            ? new Date(task.end_date).toLocaleDateString()
                            : "—",
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(task, "ticket_id", task.ticket_id)}
                      </td>

                      <td style={styles.td}>
                        {renderCell(task, "shift", task.shift)}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "priority",
                          <span style={priorityColor(task.priority)}>
                            {task.priority}
                          </span>,
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "status",
                          <span style={statusColor(task.status)}>
                            {task.status}
                          </span>,
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "assignees",
                          task.assignees.map((a) => a.name).join(", ") || "—",
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "supporters",
                          task.supporters.map((s) => s.name).join(", ") || "—",
                        )}
                      </td>

                      <td style={styles.td}>
                        {renderCell(
                          task,
                          "due_date",
                          new Date(task.due_date).toLocaleDateString(),
                        )}
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            style={styles.viewButton}
                            onClick={() => navigate(`/tasks/${task.id}`)}
                          >
                            View
                          </button>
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

      {/* Create Task Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>Create New Task</h3>

            {formError && <p style={styles.formError}>{formError}</p>}

            <div style={styles.field}>
              <label style={styles.label}>Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                style={styles.input}
                placeholder="Task title"
              />
            </div>

            <div style={styles.modalRow}>
              <div style={styles.field}>
                <label style={styles.label}>Debut Date *</label>
                <input
                  type="date"
                  value={form.debut_date}
                  onChange={(e) =>
                    setForm({ ...form, debut_date: e.target.value })
                  }
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) =>
                    setForm({ ...form, end_date: e.target.value })
                  }
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Ticket ID *</label>
              <input
                type="text"
                value={form.ticket_id}
                onChange={(e) =>
                  setForm({ ...form, ticket_id: e.target.value })
                }
                style={styles.input}
                placeholder="TKT-001"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Shift *</label>
              <select
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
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
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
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
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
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
                  value={form.assignees}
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
                value={form.supporters}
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
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Resolution</label>
              <textarea
                value={form.resolution}
                onChange={(e) =>
                  setForm({ ...form, resolution: e.target.value })
                }
                style={styles.textarea}
                rows={2}
                placeholder="How was this resolved?"
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Comment</label>
              <textarea
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                style={styles.textarea}
                rows={2}
                placeholder="Additional notes..."
              />
            </div>

            <div style={styles.modalButtons}>
              <button
                style={styles.cancelButton}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                style={styles.saveButton}
                onClick={handleCreateTask}
                disabled={saving}
              >
                {saving ? "Creating..." : "Create Task"}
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
  content: { padding: "2rem", maxWidth: "1400px", margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem",
  },
  title: { color: "#111827", margin: 0 },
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
  loadingText: {
    textAlign: "center",
    color: "#878787",
    padding: "3rem",
    fontSize: "20px",
    fontWeight: "500",
  },
  empty: {
    textAlign: "center",
    color: "#cbcbcb",
    padding: "4rem",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    fontSize: "1.5rem",
    maxWidth: "600px",
    margin: "2rem auto",
  },
  tableContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflow: "auto",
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
    width: "300px",
    boxSizing: "border-box",
    outline: "none",
  },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "1100px" },
  tableHead: { backgroundColor: "#f9fafb" },
  th: {
    textAlign: "center",
    padding: "0.75rem 1rem",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  tableRow: { borderBottom: "1px solid #f3f6f3" },
  td: {
    padding: "0.75rem 1rem",
    color: "#374151",
    fontSize: "0.9rem",
    verticalAlign: "middle",
    textAlign: "center",
    maxWidth: "150px",
    overflow: "hidden",
  },
  noData: { textAlign: "center", padding: "2rem", color: "#9ca3af" },
  actions: { display: "flex", gap: "0.5rem", justifyContent: "center" },
  viewButton: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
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
  inlineInput: {
    backgroundColor: "transparent",
    color: "black",
    border: "1px solid #93c5fd",
    padding: "0.1rem 0.3rem",
    borderRadius: "4px",
    fontSize: "0.9rem",
    width: "100%",
    maxWidth: "100%",
    minWidth: "0",
    boxSizing: "border-box",
  },
  inlineSelect: {
    backgroundColor: "transparent",
    color: "black",
    padding: "0.1rem 0.3rem",
    borderRadius: "4px",
    fontSize: "0.9rem",
    width: "100%",
    maxWidth: "100%",
    minWidth: "0",
    boxSizing: "border-box",
    border: "1px solid #93c5fd",
  },
  saveBtn: {
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    padding: "0.25rem 0.6rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  cancelBtn: {
    backgroundColor: "#6b7280",
    color: "#ffffff",
    border: "none",
    padding: "0.25rem 0.6rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  badgeHigh: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
  },
  badgeMedium: {
    backgroundColor: "#fef3c7",
    color: "#d97706",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
  },
  badgeLow: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
  },
  badgeOngoing: {
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
  },
  badgeClosed: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
  },
  badgeOnHold: {
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: "600",
    display: "inline-block",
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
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
