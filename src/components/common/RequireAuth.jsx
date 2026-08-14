import React, { useContext } from "react";
import { Authcontext } from "../authentication/Auth";
import { Navigate } from "react-router-dom";

const RequireAuth = ({ children, role }) => {
    const { user, loading } = useContext(Authcontext);

    if (loading) {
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

    if (!user) {
        return <Navigate to="/auth/signin" replace />;
    }

    const userRole = typeof user.role === "string"
        ? user.role
        : user.role?.value ?? user.role;

    if (role && userRole !== role) {
        const roleRedirects = {
            admin: "/admin/adminhomepage",
            client: "/client/clienthomepage",
            partner: "/partner/partnerhomepage",
        };

        const redirectPath = roleRedirects[userRole] || "/";
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};

export default RequireAuth;
