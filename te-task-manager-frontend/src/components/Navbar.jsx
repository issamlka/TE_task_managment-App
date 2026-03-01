import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import theme from "../theme";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutHover, setLogoutHover] = useState(false);
  const [adminHover, setAdminHover] = useState(false);
  const [tasksHover, setTasksHover] = useState(false);
  const [dashboardHover, setDashboardHover] = useState(false);
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav style={styles.navbar}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <img
          src="/assets/images/te_te.png"
          style={{ width: "50px", height: "50px", objectFit: "contain" }}
          alt="logo"
        />
        <h1 style={styles.navTitle}>Task Manager</h1>
      </div>
      <div style={styles.navRight}>
        <span style={styles.navUser}>
          {user?.name} — {user?.role}
        </span>
        <button
          style={{
            ...styles.navButton,
            backgroundColor: dashboardHover ? theme.orangeHover : "transparent",
          }}
          onMouseEnter={() => setDashboardHover(true)}
          onMouseLeave={() => setDashboardHover(false)}
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>
        <button
          style={{
            ...styles.navButton,
            backgroundColor: tasksHover ? theme.orangeHover : "transparent",
          }}
          onMouseEnter={() => setTasksHover(true)}
          onMouseLeave={() => setTasksHover(false)}
          onClick={() => navigate("/tasks")}
        >
          Tasks
        </button>
        {user?.role === "admin" && (
          <button
            style={{
              ...styles.navButton,
              backgroundColor: adminHover ? theme.orangeHover : "transparent",
            }}
            onMouseEnter={() => setAdminHover(true)}
            onMouseLeave={() => setAdminHover(false)}
            onClick={() => navigate("/admin")}
          >
            Users
          </button>
        )}
        <button
          style={{
            ...styles.logoutButton,
            backgroundColor: logoutHover ? theme.orangeHover : "transparent",
          }}
          onMouseEnter={() => setLogoutHover(true)}
          onMouseLeave={() => setLogoutHover(false)}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    backgroundColor: theme.primary,
    padding: "1rem 2rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "sticky",
    top: 0,
    zIndex: 999,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  navTitle: { color: "#ffffff", margin: 0, fontSize: "1.25rem" },
  navRight: { display: "flex", alignItems: "center", gap: "1rem" },
  navUser: { color: "#ffffff", fontSize: "0.9rem" },
  navButton: {
    backgroundColor: "transparent",
    color: "#ffffff",
    padding: "0.4rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.3s ease", // Add this line for smooth transition
  },
  logoutButton: {
    backgroundColor: "transparent",
    color: "#ffffff",
    padding: "0.4rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.3s ease", // Add this line for smooth transition
  },
};
