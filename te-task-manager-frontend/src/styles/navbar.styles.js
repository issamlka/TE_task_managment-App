import theme from "../theme";

export const navbarStyles = {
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
    border: "none",
    padding: "0.4rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.3s ease",
  },
  logoutButton: {
    backgroundColor: "transparent",
    color: "#ffffff",
    border: "none",
    padding: "0.4rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.3s ease",
  },
};
