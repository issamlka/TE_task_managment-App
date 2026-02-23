import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav style={styles.navbar}>
      <h1 style={styles.navTitle}>TE Task Manager</h1>
      <div style={styles.navRight}>
        <span style={styles.navUser}>
          {user?.name} — {user?.role}
        </span>
        <button style={styles.navButton} onClick={() => navigate("/dashboard")}>
          Dashboard
        </button>
        <button style={styles.navButton} onClick={() => navigate("/tasks")}>
          Tasks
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
  );
}

const styles = {
  navbar: {
    backgroundColor: "#ff5028",
    padding: "1rem 2rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  navTitle: { color: "#ffffff", margin: 0, fontSize: "1.25rem" },
  navRight: { display: "flex", alignItems: "center", gap: "1rem" },
  navUser: { color: "#bfdbfe", fontSize: "0.9rem" },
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
};
