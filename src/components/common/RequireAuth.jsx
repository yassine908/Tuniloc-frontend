import React, { useContext } from "react";
import { Authcontext } from "../authentication/Auth";
import { Navigate } from "react-router-dom";

const RequireAuth = ({ children, role }) => {
    const { user, loading } = useContext(Authcontext);

    console.log("==========================================");
    console.log("🔒 RequireAuth Check");
    console.log("Loading:", loading);
    console.log("User object:", user);
    console.log("Required role:", role);
    console.log("User role:", user?.role);
    console.log("==========================================");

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

    // Si pas connecté, rediriger vers la page de connexion
    if (!user) {
        console.log("❌ NO USER - Redirecting to /auth/signin");
        return <Navigate to="/auth/signin" replace />;
    }

    // Si un rôle est requis et que l'utilisateur n'a pas ce rôle
    if (role && user.role !== role) {
        console.log(`❌ WRONG ROLE - Need "${role}", got "${user.role}"`);
        
        // Rediriger vers la page d'accueil appropriée selon le rôle
        const roleRedirects = {
            admin: "/admin/adminhomepage",
            client: "/client/clienthomepage",
            partner: "/partner/partnerhomepage",
        };
        
        const redirectPath = roleRedirects[user.role] || "/";
        console.log(`🔄 Redirecting to: ${redirectPath}`);
        
        return <Navigate to={redirectPath} replace />;
    }

    // Tout est OK, afficher le contenu protégé
    console.log("✅ AUTH SUCCESS - Rendering protected content");
    return children;
};

export default RequireAuth;