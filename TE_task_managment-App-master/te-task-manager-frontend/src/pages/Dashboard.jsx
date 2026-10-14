import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { layout, badges } from "../styles/common.styles";
import { dashboardStyles as styles } from "../styles/dashboard.styles";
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
const PRIORITY_COLORS = { high: "#ef4444", medium: "#f97316", low: "#22c55e" };

// â”€â”€â”€ Declared OUTSIDE Dashboard to avoid "created during render" error â”€â”€â”€â”€â”€â”€â”€â”€
function ChartCard({ title, children, wide }) {
  return (
    <div
      style={{
        flex: wide ? "1 1 100%" : "1 1 280px",
        minWidth: wide ? "100%" : "260px",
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
        {title}
      </h3>
      {children}
    </div>
  );
}

// â”€â”€â”€ Also declared outside â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function CustomDonutLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) {
  if (percent < 0.05) return null;
  const R = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * R);
  const y = cy + radius * Math.sin(-midAngle * R);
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
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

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
        setShiftData([
          {
            name: "Morning",
            value: tasks.filter((t) => t.shift === "morning").length,
          },
          {
            name: "Afternoon",
            value: tasks.filter((t) => t.shift === "afternoon").length,
          },
          {
            name: "Night",
            value: tasks.filter((t) => t.shift === "night").length,
          },
        ]);
      }
      if (user?.role !== "admin") {
        setMyTasks(
          tasks
            .filter((t) => t.assignees?.some((a) => a.id === user?.id))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5),
        );
      }
    });
  }, [user]);

  const statusBadge = (status) =>
    status === "on hold" ? badges.onHold : badges[status] || badges.ongoing;
  const priorityBadge = (priority) => badges[priority] || badges.low;

  return (
    <div style={layout.container}>
      <Navbar />
      <div style={layout.content}>
        <h2 style={styles.welcome}>Welcome back, {user?.name} </h2>
        <span
          style={user?.role === "admin" ? styles.badgeAdmin : styles.badgeUser}
        >
          {user?.role === "admin" ? "Administrator" : "User"}
        </span>

        {/* Stats */}
        <div style={styles.cards}>
          {[
            { label: "Total Tasks", value: stats.total, filter: null },
            { label: "Ongoing", value: stats.ongoing, filter: "ongoing" },
            { label: "Closed", value: stats.closed, filter: "closed" },
            { label: "On Hold", value: stats.onHold, filter: "on hold" },
          ].map(({ label, value, filter }) => (
            <div
              key={label}
              style={{ ...styles.card, cursor: "pointer" }}
              onClick={() =>
                filter
                  ? navigate("/tasks", { state: { filter } })
                  : navigate("/tasks")
              }
            >
              <h3 style={styles.cardNumber}>{value}</h3>
              <p style={styles.cardLabel}>{label}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            marginTop: "1.5rem",
          }}
        >
          <ChartCard title="Tasks by Status">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={78}
                  dataKey="value"
                  labelLine={false}
                  label={CustomDonutLabel}
                >
                  {statusData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Tasks by Priority">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={priorityData} barSize={36}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{ fill: "#f9fafb" }} />
                <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                  {priorityData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {user?.role === "admin" && (
            <ChartCard title="Tasks by Shift">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={shiftData} barSize={36}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f3f4f6"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip cursor={{ fill: "#f9fafb" }} />
                  <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                    <Cell fill="#87e6f9" />
                    <Cell fill="#374ced" />
                    <Cell fill="#9b02d2" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {user?.role === "admin" && assigneeData.length > 0 && (
            <ChartCard title="Tasks per Assignee" wide>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={assigneeData} barSize={36}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f3f4f6"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#6b7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#6b7280" }}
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
            </ChartCard>
          )}
        </div>

        {/* Admin section */}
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

        {/* My Tasks */}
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
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.boxShadow =
                        "0 2px 8px rgba(0,0,0,0.08)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.boxShadow = "none")
                    }
                  >
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: "600",
                          color: "#111827",
                          fontSize: "0.95rem",
                          wordBreak: "break-word",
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
                        {task.ticket_id ? `${task.ticket_id} Â· ` : ""}Due{" "}
                        {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.4rem",
                        alignItems: "center",
                        flexShrink: 0,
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

