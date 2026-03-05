import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { layout, badges } from "../styles/common.styles";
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
  const [myTasks, setMyTasks] = useState([]);

  useEffect(() => {
    api.get("/tasks").then((response) => {
      const tasks = response.data;
      setStats({
        total: tasks.length,
        ongoing: tasks.filter((t) => t.status === "ongoing").length,
        closed: tasks.filter((t) => t.status === "closed").length,
        onHold: tasks.filter((t) => t.status === "on hold").length,
      });

      // for users: filter tasks assigned to them, sort by latest, take 5
      if (user?.role !== "admin") {
        const assigned = tasks
          .filter((t) => t.assignees?.some((a) => a.id === user?.id))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 5);
        setMyTasks(assigned);
      }
    });
  }, [user]);

  const statusBadge = (status) => {
    if (status === "on hold") return badges.onHold;
    return badges[status] || badges.ongoing;
  };

  const priorityBadge = (priority) => badges[priority] || badges.low;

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
          <div
            style={{ ...styles.card, cursor: "pointer" }}
            onClick={() => navigate("/tasks")}
          >
            <h3 style={styles.cardNumber}>{stats.total}</h3>
            <p style={styles.cardLabel}>Total Tasks</p>
          </div>
          <div
            style={{ ...styles.card, cursor: "pointer" }}
            onClick={() => navigate("/tasks", { state: { filter: "ongoing" } })}
          >
            <h3 style={styles.cardNumber}>{stats.ongoing}</h3>
            <p style={styles.cardLabel}>Ongoing</p>
          </div>
          <div
            style={{ ...styles.card, cursor: "pointer" }}
            onClick={() => navigate("/tasks", { state: { filter: "closed" } })}
          >
            <h3 style={styles.cardNumber}>{stats.closed}</h3>
            <p style={styles.cardLabel}>Closed</p>
          </div>
          <div
            style={{ ...styles.card, cursor: "pointer" }}
            onClick={() => navigate("/tasks", { state: { filter: "on hold" } })}
          >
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

        {/* My Tasks — users only */}
        {user?.role !== "admin" && (
          <div style={styles.tasksSection}>
            <div style={styles.taskHeader}>
              <h3 style={styles.taskTitle}>My Latest Tasks</h3>
              <button
                style={styles.viewAllButton}
                onClick={() => navigate("/tasks")}
              >
                View All Tasks
              </button>
            </div>

            {myTasks.length === 0 ? (
              <p style={styles.noTasks}>No tasks assigned to you yet.</p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {myTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "0.75rem 1rem",
                      cursor: "pointer",
                      transition: "box-shadow 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.boxShadow =
                        "0 2px 8px rgba(0,0,0,0.08)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.boxShadow = "none")
                    }
                  >
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: "600",
                          color: "#111827",
                          fontSize: "0.95rem",
                        }}
                      >
                        {task.title}
                      </p>
                      <p
                        style={{
                          margin: "0.2rem 0 0",
                          fontSize: "0.78rem",
                          color: "#6b7280",
                        }}
                      >
                        {task.ticket_id} · Due{" "}
                        {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.4rem",
                        alignItems: "center",
                      }}
                    >
                      <span style={priorityBadge(task.priority)}>
                        {task.priority}
                      </span>
                      <span style={statusBadge(task.status)}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
