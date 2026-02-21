import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function EditTask() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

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

  // fetch task data and users list when page loads
  useEffect(() => {
    Promise.all([api.get(`/tasks/${id}`), api.get("/users")])
      .then(([taskResponse, usersResponse]) => {
        const task = taskResponse.data;
        setUsers(usersResponse.data);
        setForm({
          title: task.title,
          ticket_id: task.ticket_id,
          shift: task.shift,
          debut_date: task.debut_date.split("T")[0],
          end_date: task.end_date ? task.end_date.split("T")[0] : "",
          due_date: task.due_date.split("T")[0],
          priority: task.priority,
          status: task.status,
          resolution: task.resolution || "",
          comment: task.comment || "",
          assignees: task.assignees.map((a) => a.id),
          supporters: task.supporters.map((s) => s.id),
        });
      })
      .catch(() => {
        setError("Failed to load task data.");
      })
      .finally(() => {
        setFetching(false);
      });
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMultiSelect = (e, field) => {
    const selected = Array.from(e.target.selectedOptions, (option) =>
      Number(option.value),
    );
    setForm({ ...form, [field]: selected });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.put(`/tasks/${id}`, form);
      navigate(`/tasks/${id}`);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0][0];
        setError(firstError);
      } else {
        setError("Failed to update task. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div style={styles.loadingScreen}>Loading task...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <h1 style={styles.navTitle}>TE Task Manager</h1>
        <div style={styles.navRight}>
          <span style={styles.navUser}>
            {user?.name} — {user?.role}
          </span>
          <button
            style={styles.navButton}
            onClick={() => navigate(`/tasks/${id}`)}
          >
            Back to Task
          </button>
        </div>
      </nav>

      {/* Form */}
      <div style={styles.content}>
        <h2 style={styles.title}>Edit Task</h2>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Title */}
          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          {/* Debut & End Date */}
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Debut Date *</label>
              <input
                type="date"
                name="debut_date"
                value={form.debut_date}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>End Date</label>
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>

          {/* Ticket ID */}
          <div style={styles.field}>
            <label style={styles.label}>Ticket ID *</label>
            <input
              type="text"
              name="ticket_id"
              value={form.ticket_id}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          {/* Shift */}
          <div style={styles.field}>
            <label style={styles.label}>Shift *</label>
            <select
              name="shift"
              value={form.shift}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="night">Night</option>
            </select>
          </div>

          {/* Priority & Status */}
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Priority *</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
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
                name="status"
                value={form.status}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="ongoing">Ongoing</option>
                <option value="closed">Closed</option>
                <option value="on hold">On Hold</option>
              </select>
            </div>
          </div>

          {/* Assignees */}
          {user?.role === "admin" ? (
            <div style={styles.field}>
              <label style={styles.label}>
                Assignees * (hold Ctrl to select multiple)
              </label>
              <select
                multiple
                value={form.assignees}
                onChange={(e) => handleMultiSelect(e, "assignees")}
                style={styles.multiSelect}
              >
                {users.map((u) => (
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

          {/* Supporters */}
          <div style={styles.field}>
            <label style={styles.label}>
              Supporters (hold Ctrl to select multiple)
            </label>
            <select
              multiple
              value={form.supporters}
              onChange={(e) => handleMultiSelect(e, "supporters")}
              style={styles.multiSelect}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div style={styles.field}>
            <label style={styles.label}>Due Date *</label>
            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          {/* Resolution */}
          <div style={styles.field}>
            <label style={styles.label}>Resolution</label>
            <textarea
              name="resolution"
              value={form.resolution}
              onChange={handleChange}
              style={styles.textarea}
              rows={3}
            />
          </div>

          {/* Comment */}
          <div style={styles.field}>
            <label style={styles.label}>Comment</label>
            <textarea
              name="comment"
              value={form.comment}
              onChange={handleChange}
              style={styles.textarea}
              rows={3}
            />
          </div>

          <div style={styles.buttonRow}>
            <button
              type="button"
              style={styles.cancelButton}
              onClick={() => navigate(`/tasks/${id}`)}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  loadingScreen: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    color: "#6b7280",
    fontSize: "1.2rem",
  },
  container: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
  },
  navbar: {
    backgroundColor: "#2563eb",
    padding: "1rem 2rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  navTitle: {
    color: "#ffffff",
    margin: 0,
    fontSize: "1.25rem",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  navUser: {
    color: "#bfdbfe",
    fontSize: "0.9rem",
  },
  navButton: {
    backgroundColor: "transparent",
    color: "#ffffff",
    border: "1px solid #ffffff",
    padding: "0.4rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  content: {
    padding: "2rem",
    maxWidth: "800px",
    margin: "0 auto",
  },
  title: {
    color: "#111827",
    marginBottom: "1.5rem",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  form: {
    backgroundColor: "#ffffff",
    padding: "2rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  },
  field: {
    marginBottom: "1.25rem",
  },
  label: {
    display: "block",
    marginBottom: "0.25rem",
    color: "#374151",
    fontWeight: "500",
    fontSize: "0.9rem",
  },
  input: {
    width: "100%",
    padding: "0.625rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  multiSelect: {
    width: "100%",
    padding: "0.5rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "0.9rem",
    height: "120px",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: "0.625rem",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
    resize: "vertical",
  },
  buttonRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1rem",
    marginTop: "1rem",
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
  submitButton: {
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
  },
};
