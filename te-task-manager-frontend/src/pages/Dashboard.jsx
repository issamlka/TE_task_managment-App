import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { layout, badges } from "../styles/common.styles";
import { dashboardStyles as styles } from "../styles/Dashboard.styles";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

const STATUS_COLORS = {
  ongoing: "#f59e0b",
  closed: "#22c55e",
  "on hold": "#60a5fa",
};

const PRIORITY_COLORS = {
  high: "#ef4444",
  medium: "#f97316",
  low: "#22c55e",
};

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
  const [statusData, setStatusData] = useState([]);
  const [priorityData, setPriorityData] = useState([]);
  const [assigneeData, setAssigneeData] = useState([]);
  const [shiftData, setShiftData] = useState([]);

  useEffect(() => {
    api.get("/tasks").then((response) => {
      const tasks = response.data;

      setStats({
        total: tasks.length,
        ongoing: tasks.filter((t) => t.status === "ongoing").length,
        closed: tasks.filter((t) => t.status === "closed").length,
        onHold: tasks.filter((t) => t.status === "on hold").length,
      });

      // status donut data
      setStatusData([
        {
          name: "Ongoing",
          value: tasks.filter((t) => t.status === "ongoing").length,
          color: STATUS_COLORS.ongoing,
        },
        {
          name: "Closed",
          value: tasks.filter((t) => t.status === "closed").length,
          color: STATUS_COLORS.closed,
        },
        {
          name: "On Hold",
          value: tasks.filter((t) => t.status === "on hold").length,
          color: STATUS_COLORS["on hold"],
        },
      ]);

      // priority bar data
      setPriorityData([
        {
          name: "High",
          value: tasks.filter((t) => t.priority === "high").length,
          color: PRIORITY_COLORS.high,
        },
        {
          name: "Medium",
          value: tasks.filter((t) => t.priority === "medium").length,
          color: PRIORITY_COLORS.medium,
        },
        {
          name: "Low",
          value: tasks.filter((t) => t.priority === "low").length,
          color: PRIORITY_COLORS.low,
        },
      ]);

      // assignee workload data (admin only)
      if (user?.role === "admin") {
        const assigneeMap = {};
        tasks.forEach((task) => {
          task.assignees?.forEach((a) => {
            assigneeMap[a.name] = (assigneeMap[a.name] || 0) + 1;
          });
        });
        setAssigneeData(
          Object.entries(assigneeMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value),
        );
      }

      if (user?.role === "admin") {
        setShiftData([
          { name: "Morning", value: tasks.filter((t) => t.shift === "morning").length },
          { name: "Afternoon", value: tasks.filter((t) => t.shift === "afternoon").length },
          { name: "Night", value: tasks.filter((t) => t.shift === "night").length },
        ]);
      }

      // my latest tasks (user only)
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

  const CustomDonutLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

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

        {/* Charts row */}
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            marginTop: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          {/* Donut chart — status */}
          <div
            style={{
              flex: 1,
              minWidth: "280px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "1.25rem",
            }}
          >
            <h3
              style={{
                margin: "0 0 1rem",
                fontSize: "0.95rem",
                fontWeight: "600",
                color: "#111827",
              }}
            >
              Tasks by Status
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  dataKey="value"
                  labelLine={false}
                  label={CustomDonutLabel}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar chart — priority */}
          <div
            style={{
              flex: 1,
              minWidth: "280px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "1.25rem",
            }}
          >
            <h3
              style={{
                margin: "0 0 1rem",
                fontSize: "0.95rem",
                fontWeight: "600",
                color: "#111827",
              }}
            >
              Tasks by Priority
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={priorityData} barSize={40}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 13, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{ fill: "#f9fafb" }} />
                <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                  {priorityData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {user?.role === "admin" && (
            <div style={{
              flex: 1,
              minWidth: "280px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              padding: "1.25rem",
            }}>
              <h3 style={{ margin: "0 0 1rem", fontSize: "0.95rem", fontWeight: "600", color: "#111827" }}>
                Tasks by Shift
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={shiftData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{ fontSize: 13, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "#f9fafb" }} />
                  <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                    <Cell fill="#87e6f9" />
                    <Cell fill="#374ced" />
                    <Cell fill="#9b02d2" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Bar chart — assignee workload (admin only) */}
          {user?.role === "admin" && assigneeData.length > 0 && (
            <div
              style={{
                flex: 1,
                minWidth: "280px",
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #e5e7eb",
                padding: "1.25rem",
              }}
            >
              <h3
                style={{
                  margin: "0 0 1rem",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                Tasks per Assignee
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={assigneeData} barSize={40}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f3f4f6"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 13, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip cursor={{ fill: "#f9fafb" }} />
                  <Bar
                    dataKey="value"
                    name="Tasks"
                    fill="#ec5a1b"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Admin only section */}
        {user?.role === "admin" && (
          <div style={{ ...styles.adminSection, marginTop: "1.5rem" }}>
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
          <div style={{ ...styles.tasksSection, marginTop: "1.5rem" }}>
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
                        {task.ticket_id ? `${task.ticket_id} · ` : ""}Due{" "}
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
