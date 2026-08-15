import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../authentication/useAuth";

const ROLE_HOME = {
  admin: "/admin/adminhomepage",
  client: "/client/clienthomepage",
  partner: "/partner/partnerhomepage",
};

const RequireAuth = ({ children, role }) => {
  const { user, loading, isReady } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isReady) return;

    if (!user) {
      navigate("/auth/signin", { replace: true });
      return;
    }

    const userRole = typeof user.role === "string"
      ? user.role
      : user.role?.value ?? user.role;

    if (role && userRole !== role) {
      const redirectPath = ROLE_HOME[userRole] || "/";
      navigate(redirectPath, { replace: true });
    }
  }, [isReady, user, role, navigate]);

  if (!isReady || loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        flexDirection: "column",
        gap: "1rem"
      }}>
        <div style={{
          width: "50px",
          height: "50px",
          border: "5px solid #f3f3f3",
          borderTop: "5px solid #667eea",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }}></div>
        <p style={{ color: "#666", fontSize: "1.1rem" }}>Chargement...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  const userRole = typeof user.role === "string"
    ? user.role
    : user.role?.value ?? user.role;

  if (role && userRole !== role) return null;

  return children;
};

export default RequireAuth;