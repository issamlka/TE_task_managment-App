import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import theme from "../theme";
import {
  layout,
  feedback,
  buttons,
  badges,
  tableStyles,
  paginationStyles,
  modalStyles,
  form,
} from "../styles/common.styles";
import { taskListStyles } from "../styles/tasklist.styles";

export default function TaskList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCell, setEditingCell] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [taskForm, setTaskForm] = useState({
    title: "",
    ticket_id: "",
    shift: "morning",
    debut_date: "",
    end_date: "",
    due_date: "",
    priority: "",
    status: "ongoing",
    resolution: "",
    comment: "",
    assignees: [],
    supporters: [],
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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

  useEffect(() => {
    if (location.state?.filter) {
      setStatusFilter(location.state.filter);
    }
  }, [location.state]);

  const filtered = tasks.filter((task) => {
    const q = search.toLowerCase();
    const matchesSearch =
      task.title?.toLowerCase().includes(q) ||
      task.ticket_id?.toLowerCase().includes(q) ||
      task.shift?.toLowerCase().includes(q) ||
      task.priority?.toLowerCase().includes(q) ||
      task.status?.toLowerCase().includes(q) ||
      task.assignees?.some((a) => a.name.toLowerCase().includes(q)) ||
      task.supporters?.some((s) => s.name.toLowerCase().includes(q));

    const matchesStatus = statusFilter ? task.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  const totalPages =
    rowsPerPage >= filtered.length
      ? 1
      : Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const openCreateModal = () => {
    setTaskForm({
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
    setPendingFiles([]);
    setFormError("");
    setShowModal(true);
  };

  const handlePendingFileAdd = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPendingFiles((prev) => [...prev, file]);
    e.target.value = "";
  };

  const handlePendingFileRemove = (index) => {
    setPendingFiles(pendingFiles.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleCreateTask = async () => {
    setFormError("");
    setSaving(true);
    try {
      const response = await api.post("/tasks", taskForm);
      const newTaskId = response.data.id;

      for (const file of pendingFiles) {
        const formData = new FormData();
        formData.append("file", file);
        await api.post(`/tasks/${newTaskId}/attachments`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const refreshed = await api.get("/tasks");
      const sorted = refreshed.data.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
      setTasks(sorted);
      setShowModal(false);
      setPendingFiles([]);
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
    setTaskForm({ ...taskForm, [field]: selected });
  };

  // permission helpers
  const isAdmin = user?.role === "admin";
  const isCreator = (task) => task.created_by === user?.id;
  const isAssignee = (task) => task.assignees?.some((a) => a.id === user?.id);
  const assigneeFields = ["status"];

  const canEdit = (task) => isAdmin || isCreator(task) || isAssignee(task);

  const canEditField = (task, field) => {
    if (isAdmin || isCreator(task)) return true;
    if (isAssignee(task)) return assigneeFields.includes(field);
    return false;
  };

  const getEditTitle = (task, field) => {
    if (canEditField(task, field)) return "Double-click to edit";
    if (canEdit(task)) return ""; // can edit task but not this field
    return "";
  };

  const startEdit = (task, field) => {
    if (!canEditField(task, field)) return;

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

  const renderCell = (task, field, displayValue) => {
    if (!isEditing(task.id, field)) {
      const editTitle = getEditTitle(task, field);
      return (
        <span
          onDoubleClick={() => startEdit(task, field)}
          style={{ cursor: editTitle ? "pointer" : "default" }}
          title={editTitle}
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
          style={{ ...taskListStyles.inlineInput, textAlign: "center" }}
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
            ...taskListStyles.inlineInput,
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
          style={{ ...taskListStyles.inlineSelect, textAlign: "center" }}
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
          style={{ ...taskListStyles.inlineSelect, textAlign: "center" }}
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

  const priorityBadge = (priority) => badges[priority] || badges.low;
  const statusBadge = (status) => {
    if (status === "on hold") return badges.onHold;
    return badges[status] || badges.ongoing;
  };

  return (
    <div style={layout.container}>
      <Navbar />

      <div style={layout.contentWide}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.5rem",
          }}
        >
          <h2 style={{ color: "#111827", margin: 0 }}></h2>
          <button style={buttons.primary} onClick={openCreateModal}>
            + New Task
          </button>
        </div>

        {error && <p style={feedback.error}>{error}</p>}

        {loading ? (
          <p style={taskListStyles.loadingText}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div style={taskListStyles.empty}>
            <p>No tasks found. Create your first task!</p>
          </div>
        ) : (
          <div style={tableStyles.containerOverflow}>
            <div style={tableStyles.toolbar}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <span style={{ ...tableStyles.count, color: "#000000" }}>
                  Show
                </span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(
                      e.target.value === "all"
                        ? filtered.length
                        : Number(e.target.value),
                    );
                    setCurrentPage(1);
                  }}
                  style={{
                    color: "#000000",
                    padding: "0.4rem 0.5rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "4px",
                    fontSize: "0.85rem",
                    backgroundColor: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value="all">All</option>
                </select>
                <span style={{ ...tableStyles.count, color: "#000000" }}>
                  of {filtered.length} task{filtered.length !== 1 ? "s" : ""}
                </span>
                {statusFilter && (
                  <button
                    onClick={() => setStatusFilter("")}
                    style={{
                      padding: "0.3rem 0.75rem",
                      backgroundColor: "#fee2e2",
                      color: "#dc2626",
                      border: "1px solid #fca5a5",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "0.8rem",
                    }}
                  >
                    ✕ {statusFilter}
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Search by title, ticket, status, priority..."
                value={search}
                onChange={handleSearch}
                style={tableStyles.searchInput}
              />
            </div>

            <table style={taskListStyles.table}>
              <thead>
                <tr style={tableStyles.head}>
                  <th style={tableStyles.thCenter}>Task Id</th>
                  <th style={tableStyles.thCenter}>Title</th>
                  <th style={tableStyles.thCenter}>Debut Date</th>
                  <th style={tableStyles.thCenter}>End Date</th>
                  <th style={tableStyles.thCenter}>Ticket ID</th>
                  <th style={tableStyles.thCenter}>Shift</th>
                  <th style={tableStyles.thCenter}>Priority</th>
                  <th style={tableStyles.thCenter}>Status</th>
                  <th style={tableStyles.thCenter}>Assigned To</th>
                  <th style={tableStyles.thCenter}>Supporters</th>
                  <th style={tableStyles.thCenter}>Due Date</th>
                  <th style={tableStyles.thCenter}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="12" style={feedback.noData}>
                      No tasks match your search.
                    </td>
                  </tr>
                ) : (
                  paginated.map((task) => (
                    <tr
                      key={task.id}
                      style={{
                        ...tableStyles.row,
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
                      <td style={tableStyles.tdCenter}>{task.id}</td>
                      <td
                        style={{
                          ...tableStyles.tdCenter,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: "200px",
                        }}
                      >
                        {renderCell(task, "title", task.title)}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(
                          task,
                          "debut_date",
                          new Date(task.debut_date).toLocaleDateString(),
                        )}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(
                          task,
                          "end_date",
                          task.end_date
                            ? new Date(task.end_date).toLocaleDateString()
                            : "—",
                        )}
                      </td>
                      <td
                        style={{
                          ...tableStyles.tdCenter,
                          whiteSpace: "nowrap",
                          maxWidth: "100px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {renderCell(task, "ticket_id", task.ticket_id || "—")}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(task, "shift", task.shift)}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(
                          task,
                          "priority",
                          <span style={priorityBadge(task.priority)}>
                            {task.priority}
                          </span>,
                        )}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(
                          task,
                          "status",
                          <span style={statusBadge(task.status)}>
                            {task.status}
                          </span>,
                        )}
                      </td>
                      <td
                        style={{
                          ...tableStyles.tdCenter,
                          whiteSpace: "nowrap",
                          maxWidth: "100px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {renderCell(
                          task,
                          "assignees",
                          task.assignees.map((a) => a.name).join(", ") || "—",
                        )}
                      </td>
                      <td
                        style={{
                          ...tableStyles.tdCenter,
                          whiteSpace: "nowrap",
                          maxWidth: "100px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {renderCell(
                          task,
                          "supporters",
                          task.supporters.map((s) => s.name).join(", ") || "—",
                        )}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        {renderCell(
                          task,
                          "due_date",
                          new Date(task.due_date).toLocaleDateString(),
                        )}
                      </td>
                      <td style={tableStyles.tdCenter}>
                        <div style={tableStyles.actionsCenter}>
                          <button
                            style={buttons.view}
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
          <div style={modalStyles.box}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!saving) handleCreateTask();
              }}
              style={{ display: "block" }}
            >
              <h3 style={modalStyles.title}>Create New Task</h3>

              {formError && <p style={form.formError}>{formError}</p>}

              <div style={form.field}>
                <label style={form.label}>Title *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  style={form.input}
                  placeholder="Task title"
                />
              </div>

              <div style={form.row}>
                <div style={form.field}>
                  <label style={form.label}>Debut Date *</label>
                  <input
                    type="date"
                    value={taskForm.debut_date}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, debut_date: e.target.value })
                    }
                    style={form.input}
                  />
                </div>
                <div style={form.field}>
                  <label style={form.label}>End Date</label>
                  <input
                    type="date"
                    value={taskForm.end_date}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, end_date: e.target.value })
                    }
                    style={form.input}
                  />
                </div>
              </div>

              <div style={form.field}>
                <label style={form.label}>Ticket ID</label>
                <input
                  type="text"
                  value={taskForm.ticket_id}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, ticket_id: e.target.value })
                  }
                  style={form.input}
                  placeholder="TKT-001"
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>Shift *</label>
                <select
                  value={taskForm.shift}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, shift: e.target.value })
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
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, priority: e.target.value })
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
                    value={taskForm.status}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, status: e.target.value })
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
                    value={taskForm.assignees}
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
                  value={taskForm.supporters}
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
                  value={taskForm.due_date}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, due_date: e.target.value })
                  }
                  style={form.input}
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>Resolution</label>
                <textarea
                  value={taskForm.resolution}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, resolution: e.target.value })
                  }
                  style={form.textarea}
                  rows={2}
                  placeholder="How was this resolved?"
                />
              </div>

              <div style={form.field}>
                <label style={form.label}>Comment</label>
                <textarea
                  value={taskForm.comment}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, comment: e.target.value })
                  }
                  style={form.textarea}
                  rows={2}
                  placeholder="Additional notes..."
                />
              </div>

              {/* Attachments - admin only */}
              {user?.role === "admin" && (
                <div style={form.field}>
                  <label style={form.label}>Attachments</label>

                  {pendingFiles.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.4rem",
                        marginBottom: "0.75rem",
                      }}
                    >
                      {pendingFiles.map((file, index) => (
                        <div
                          key={index}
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
                              style={{ fontSize: "0.85rem", color: "#374151" }}
                            >
                              {file.name}
                            </span>
                            <span
                              style={{ fontSize: "0.75rem", color: "#6b7280" }}
                            >
                              · {formatFileSize(file.size)}
                            </span>
                          </div>
                          <button
                            onClick={() => handlePendingFileRemove(index)}
                            style={{
                              ...buttons.delete,
                              padding: "0.2rem 0.5rem",
                              fontSize: "0.75rem",
                            }}
                          >
                            Remove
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
                      cursor: "pointer",
                      fontSize: "0.85rem",
                    }}
                  >
                    + Add File
                    <input
                      type="file"
                      onChange={handlePendingFileAdd}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
              )}

              <div style={modalStyles.buttons}>
                <button
                  type="button"
                  style={buttons.cancel}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" style={buttons.primary} disabled={saving}>
                  {saving ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
