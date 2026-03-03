import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { layout } from "../styles/common.styles";
import { dashboardStyles as styles } from "../styles/Dashboard.styles";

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
    <div style={layout.container}>
      <Navbar />

      <div style={layout.content}>
        <h2 style={styles.welcome}>Welcome back, {user?.name} </h2>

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

        {/* Tasks section */}
        <div style={styles.tasksSection}>
          <div style={styles.taskHeader}>
            <h3 style={styles.taskTitle}>My Tasks</h3>
            <button
              style={styles.viewAllButton}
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
