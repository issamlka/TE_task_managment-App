import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  // 1. wait until we know if the user is logged in or not
  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  // 2. if not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. if a role is required and user doesn't have it, redirect to dashboard
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. everything is fine, show the page
  return children;
}

const styles = {
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    fontSize: "1.2rem",
    color: "#6b7280",
  },
};
