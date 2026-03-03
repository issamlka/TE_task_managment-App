import { authLayoutStyles as styles } from "../styles/auth.styles";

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
