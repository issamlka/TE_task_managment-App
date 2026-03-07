import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, useRef } from "react";
import theme from "../theme";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <nav ref={menuRef} style={styles.navbar}>
      {/* Logo + Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <img
          src="/assets/images/te_te.png"
          style={{ width: "45px", height: "45px", objectFit: "contain" }}
          alt="logo"
        />
        <h1 style={styles.navTitle}>Task Manager</h1>
      </div>

      {/* Desktop nav */}
      {!isMobile && (
        <div style={styles.navRight}>
          <span style={styles.navUser}>
            {user?.name} — {user?.role}
          </span>
          <NavBtn onClick={() => navigate("/dashboard")}>Dashboard</NavBtn>
          <NavBtn onClick={() => navigate("/tasks")}>Tasks</NavBtn>
          {user?.role === "admin" && (
            <NavBtn onClick={() => navigate("/admin")}>Users</NavBtn>
          )}
          <NavBtn onClick={handleLogout}>Logout</NavBtn>
        </div>
      )}

      {/* Mobile hamburger */}
      {isMobile && (
        <button
          onClick={() => setMenuOpen((o) => !o)}
          style={styles.hamburger}
          aria-label="Toggle menu"
        >
          <span
            style={{
              ...styles.bar,
              transform: menuOpen
                ? "rotate(45deg) translate(5px, 6px)"
                : "none",
            }}
          />
          <span
            style={{
              ...styles.bar,
              opacity: menuOpen ? 0 : 1,
              transform: menuOpen ? "translateX(-8px)" : "none",
            }}
          />
          <span
            style={{
              ...styles.bar,
              transform: menuOpen
                ? "rotate(-45deg) translate(5px, -6px)"
                : "none",
            }}
          />
        </button>
      )}

      {/* Mobile dropdown menu */}
      {isMobile && menuOpen && (
        <div style={styles.mobileMenu}>
          <div style={styles.mobileUser}>
            {user?.name} — {user?.role}
          </div>
          <div style={styles.mobileDivider} />
          <MobileBtn onClick={() => navTo("/dashboard")}>
            🏠 Dashboard
          </MobileBtn>
          <MobileBtn onClick={() => navTo("/tasks")}>📋 Tasks</MobileBtn>
          {user?.role === "admin" && (
            <MobileBtn onClick={() => navTo("/admin")}>👥 Users</MobileBtn>
          )}
          <div style={styles.mobileDivider} />
          <MobileBtn onClick={handleLogout} danger>
            🚪 Logout
          </MobileBtn>
        </div>
      )}
    </nav>
  );
}

function NavBtn({ onClick, children }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        backgroundColor: hover ? theme.orangeHover : "transparent",
        color: "#ffffff",
        border: "none",
        padding: "0.4rem 1rem",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "0.9rem",
        transition: "background-color 0.2s",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

function MobileBtn({ onClick, children, danger }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        backgroundColor: hover ? "rgba(255,255,255,0.1)" : "transparent",
        color: danger ? "#fecaca" : "#ffffff",
        border: "none",
        padding: "0.75rem 1rem",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "0.95rem",
        textAlign: "left",
        width: "100%",
        transition: "background-color 0.15s",
      }}
    >
      {children}
    </button>
  );
}

const styles = {
  navbar: {
    backgroundColor: theme.primary,
    padding: "0.75rem 1.5rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "sticky",
    top: 0,
    zIndex: 999,
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  navTitle: {
    color: "#ffffff",
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: "600",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    flexWrap: "wrap",
  },
  navUser: {
    color: "#ffffff",
    fontSize: "0.85rem",
    opacity: 0.85,
    padding: "0 0.5rem",
  },
  hamburger: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "0.3rem",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    alignItems: "center",
    justifyContent: "center",
  },
  bar: {
    display: "block",
    width: "24px",
    height: "2px",
    backgroundColor: "#ffffff",
    borderRadius: "2px",
    transition: "all 0.25s ease",
  },
  mobileMenu: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "0.1rem",
    paddingTop: "0.5rem",
  },
  mobileUser: {
    color: "#ffffff",
    fontSize: "0.85rem",
    opacity: 0.75,
    padding: "0.25rem 1rem 0.5rem",
  },
  mobileDivider: {
    height: "1px",
    backgroundColor: "rgba(255,255,255,0.2)",
    margin: "0.25rem 0",
  },
};
