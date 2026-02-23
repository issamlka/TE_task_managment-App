import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    ongoing: 0,
    closed: 0,
    onHold: 0,
  });

  useEffect(() => {
    api.get("/tasks").then((response) => {
      const tasks = response.data;
      setStats({
        total: tasks.length,
        ongoing: tasks.filter((t) => t.status === "ongoing").length,
        closed: tasks.filter((t) => t.status === "closed").length,
        onHold: tasks.filter((t) => t.status === "on hold").length,
      });
    });
  }, []);

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <Navbar />

      {/* Main content */}
      <div style={styles.content}>
        <h2 style={styles.welcome}>Welcome back, {user?.name}! </h2>

        {/* Role badge */}
        <span
          style={user?.role === "admin" ? styles.badgeAdmin : styles.badgeUser}
        >
          {user?.role === "admin" ? "Administrator" : "User"}
        </span>

        {/* Stats cards */}
        <div style={styles.cards}>
          <div style={styles.card}>
            <h3 style={styles.cardNumber}>{stats.total}</h3>
            <p style={styles.cardLabel}>Total Tasks</p>
          </div>
          <div style={styles.card}>
            <h3 style={styles.cardNumber}>{stats.ongoing}</h3>
            <p style={styles.cardLabel}>Ongoing</p>
          </div>
          <div style={styles.card}>
            <h3 style={styles.cardNumber}>{stats.closed}</h3>
            <p style={styles.cardLabel}>Closed</p>
          </div>
          <div style={styles.card}>
            <h3 style={styles.cardNumber}>{stats.onHold}</h3>
            <p style={styles.cardLabel}>On Hold</p>
          </div>
        </div>

        {/* Admin only section */}
        {user?.role === "admin" && (
          <div style={styles.adminSection}>
            <h3 style={styles.adminTitle}>Admin Panel</h3>
            <p style={styles.adminText}>
              You have admin access. You can manage all tasks and users.
            </p>
            <button
              style={styles.adminButton}
              onClick={() => navigate("/admin")}
            >
              Go to Admin Panel
            </button>
          </div>
        )}

        {/* Tasks section placeholder */}
        <div style={styles.tasksSection}>
          <div style={styles.taskHeader}>
            <h3 style={styles.taskTitle}>My Tasks</h3>
            <button
              style={styles.newTaskButton}
              onClick={() => navigate("/tasks")}
            >
              View All Tasks
            </button>
          </div>
          <p style={styles.noTasks}>No tasks yet. Create your first task!</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f3f4f6",
  },

  content: {
    padding: "2rem",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  welcome: {
    color: "#111827",
    marginBottom: "0.5rem",
  },
  badgeAdmin: {
    display: "inline-block",
    backgroundColor: "#fef3c7",
    color: "#d97706",
    padding: "0.25rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.8rem",
    fontWeight: "600",
    marginBottom: "2rem",
  },
  badgeUser: {
    display: "inline-block",
    backgroundColor: "#dbeafe",
    color: "#2563eb",
    padding: "0.25rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.8rem",
    fontWeight: "600",
    marginBottom: "2rem",
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "1rem",
    marginBottom: "2rem",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: "1.5rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  cardNumber: {
    fontSize: "2rem",
    color: "#fb451c",
    margin: "0 0 0.25rem 0",
  },
  cardLabel: {
    color: "#6b7280",
    margin: 0,
    fontSize: "0.9rem",
  },
  adminSection: {
    backgroundColor: "#fffbeb",
    border: "1px solid #fcd34d",
    borderRadius: "8px",
    padding: "1.5rem",
    marginBottom: "2rem",
  },
  adminTitle: {
    color: "#d97706",
    margin: "0 0 0.5rem 0",
  },
  adminText: {
    color: "#92400e",
    margin: "0 0 1rem 0",
  },
  adminButton: {
    backgroundColor: "#d97706",
    color: "#ffffff",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  tasksSection: {
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    padding: "1.5rem",
  },
  taskHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  taskTitle: {
    margin: 0,
    color: "#111827",
  },
  newTaskButton: {
    backgroundColor: "#eb4325",
    color: "#ffffff",
    border: "none",
    padding: "0.6rem 1.25rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  noTasks: {
    textAlign: "center",
    color: "#9ca3af",
    padding: "2rem 0",
  },
};
