import { useState, useEffect } from "react";
import theme from "../theme";

export default function AuthLayout({ children }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Mobile: centered card over background
  if (isMobile) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
          backgroundImage: "url(/assets/images/te_login_bg.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Overlay */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            backgroundColor: "#ffffff",
            padding: "2rem 1.5rem",
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
            width: "100%",
            maxWidth: "420px",
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  // Desktop: split layout
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Left: form */}
      <div
        style={{
          width: "42%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "url(/assets/images/te_login_bg.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div
          style={{
            backgroundColor: "#ffffff",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
            width: "100%",
            maxWidth: "400px",
            margin: "2rem",
          }}
        >
          {children}
        </div>
      </div>

      {/* Right: illustration */}
      <div
        style={{
          width: "58%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f3f4f6",
        }}
      >
        <div
          style={{ textAlign: "center", padding: "2rem", maxWidth: "500px" }}
        >
          <h3
            style={{
              color: theme.primary,
              marginBottom: "2rem",
              fontWeight: "600",
              fontSize: "1.5rem",
            }}
          >
            Manage Your Tasks Efficiently with TE Task Manager
          </h3>
          <img
            src="/assets/images/authentication.svg"
            style={{ width: "100%", maxWidth: "420px" }}
            alt="authentication"
          />
        </div>
      </div>
    </div>
  );
}
