import theme from "../theme";

export default function AuthLayout({ children }) {
  return (
    <div style={styles.container}>
      <div style={styles.left}>
        <div style={styles.formWrapper}>{children}</div>
      </div>

      <div style={styles.right}>
        <div style={styles.rightContent}>
          <h3 style={styles.rightTitle}>
            Manage Your Tasks Efficiently with TE Task Manager
          </h3>
          <img
            src="/assets/images/authentication.svg"
            style={styles.illustration}
            alt="authentication"
          />
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
  },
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
  rightContent: {
    textAlign: "center",
    padding: "2rem",
    maxWidth: "500px",
  },
  rightTitle: {
    color: theme.primary,
    marginBottom: "2rem",
    fontWeight: "600",
    fontSize: "1.5rem",
  },
  illustration: {
    width: "100%",
    maxWidth: "420px",
  },
};
