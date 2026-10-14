import theme from "../theme";

export const authLayoutStyles = {
  container: { display: "flex", minHeight: "100vh" },
  left: {
    width: "42%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundImage: "url(/assets/images/te_login_bg.png)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  },
  formWrapper: {
    backgroundColor: "#ffffff",
    padding: "2rem",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
    width: "100%",
    maxWidth: "400px",
    margin: "2rem",
  },
  right: {
    width: "58%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3f4f6",
  },
  rightContent: { textAlign: "center", padding: "2rem", maxWidth: "500px" },
  rightTitle: {
    color: theme.primary,
    marginBottom: "2rem",
    fontWeight: "600",
    fontSize: "1.5rem",
  },
  illustration: { width: "100%", maxWidth: "420px" },
};

export const authFormStyles = {
  title: {
    textAlign: "center",
    margin: 0,
    color: "#111827",
    fontWeight: "600",
  },
  subtitle: {
    textAlign: "center",
    color: "#6b7280",
    marginBottom: "1.5rem",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
    textAlign: "center",
  },
  field: { marginBottom: "1rem" },
  label: {
    display: "block",
    marginBottom: "0.25rem",
    color: "#374151",
    fontWeight: "500",
  },
  input: {
    width: "100%",
    padding: "0.625rem",
    border: "1px solid #b3b3b3",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
    backgroundColor: "#ffffff",
    color: "black",
  },
  button: {
    width: "100%",
    padding: "0.75rem",
    backgroundColor: theme.primary,
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "1rem",
    cursor: "pointer",
    marginTop: "0.5rem",
  },
  footerText: {
    textAlign: "center",
    marginTop: "1rem",
    color: "#6b7280",
  },
  footerLink: {
    color: theme.primary,
    cursor: "pointer",
    fontWeight: "500",
  },
};
