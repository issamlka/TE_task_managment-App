import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function TaskList() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/tasks")
      .then((response) => {
        setTasks(response.data);
      })
      .catch(() => {
        setError("Failed to load tasks.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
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
      {/* Navbar */}
      <nav style={styles.navbar}>
        <h1 style={styles.navTitle}>TE Task Manager</h1>
        <div style={styles.navRight}>
          <span style={styles.navUser}>
            {user?.name} — {user?.role}
          </span>
          <button
            style={styles.navButton}
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
          {user?.role === "admin" && (
            <button style={styles.navButton} onClick={() => navigate("/admin")}>
              Admin
            </button>
          )}
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div style={styles.content}>
        <div style={styles.header}>
          <h2 style={styles.title}>Tasks</h2>
          <button
            style={styles.newButton}
            onClick={() => navigate("/tasks/create")}
          >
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
                {tasks.map((task) => (
                  <tr key={task.id} style={styles.tableRow}>
                    <td style={styles.td}>{task.id}</td>
                    <td style={styles.td}>{task.title}</td>
                    <td style={styles.td}>
                      {new Date(task.debut_date).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      {task.end_date
                        ? new Date(task.end_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td style={styles.td}>{task.ticket_id}</td>
                    <td style={styles.td}>{task.shift}</td>
                    <td style={styles.td}>
                      <span style={priorityColor(task.priority)}>
                        {task.priority}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={statusColor(task.status)}>
                        {task.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {task.assignees.map((a) => a.name).join(", ")}
                    </td>
                    <td style={styles.td}>
                      {task.supporters.map((s) => s.name).join(", ")}
                    </td>
                    <td style={styles.td}>
                      {new Date(task.due_date).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          style={styles.viewButton}
                          onClick={() => navigate(`/tasks/${task.id}`)}
                        >
                          View
                        </button>
                        {(user?.role === "admin" ||
                          task.created_by === user?.id) && (
                          <>
                            <button
                              style={styles.editButton}
                              onClick={() => navigate(`/tasks/${task.id}/edit`)}
                            >
                              Edit
                            </button>
                            <button
                              style={styles.deleteButton}
                              onClick={() => handleDelete(task.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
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
  logoutButton: {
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
    maxWidth: "1400px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
  },
  title: {
    color: "#111827",
    margin: 0,
  },
  newButton: {
    backgroundColor: "#2563eb",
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
    color: "#6b7280",
    padding: "2rem",
  },
  empty: {
    textAlign: "center",
    color: "#9ca3af",
    padding: "3rem",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  tableContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflow: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "900px",
  },
  tableHead: {
    backgroundColor: "#f9fafb",
  },
  th: {
    padding: "0.75rem 1rem",
    textAlign: "left",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  tableRow: {
    borderBottom: "1px solid #f3f4f6",
  },
  td: {
    padding: "0.75rem 1rem",
    color: "#374151",
    fontSize: "0.9rem",
    verticalAlign: "middle",
  },
  actions: {
    display: "flex",
    gap: "0.5rem",
  },
  viewButton: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    border: "none",
    padding: "0.3rem 0.75rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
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
};
