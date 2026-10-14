import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import { authFormStyles as styles } from "../styles/auth.styles";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          marginBottom: "0.25rem",
        }}
      >
        <img
          src="/assets/images/te_square.png"
          style={{ width: "35px", height: "35px", objectFit: "contain" }}
          alt="logo"
        />
        <h3 style={styles.title}>Task Manager</h3>
      </div>
      <p style={styles.subtitle}>Sign in to your account</p>

      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={styles.field}>
          <label style={styles.label}>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            placeholder="Enter your email"
            required
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            placeholder="Enter your password"
            required
          />
        </div>
        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? "Signing in..." : "Log In"}
        </button>
      </form>

      <p style={styles.footerText}>
        Don't have an account?{" "}
        <span style={styles.footerLink} onClick={() => navigate("/register")}>
          Sign up
        </span>
      </p>
    </AuthLayout>
  );
}
