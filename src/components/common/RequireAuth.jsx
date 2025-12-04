import React, { useContext } from "react";
import { Authcontext } from "../authentication/Auth";
import { Navigate } from "react-router-dom";

const RequireAuth = ({ children, role }) => {
    const { user } = useContext(Authcontext);

    console.log("==========================================");
    console.log("🔒 RequireAuth Check");
    console.log("User object:", user);
    console.log("User exists?", !!user);
    console.log("Required role:", role);
    console.log("User role:", user?.role);
    console.log("localStorage:", localStorage.getItem("userInfo"));
    console.log("==========================================");

    // Si pas connecté, rediriger vers la page de connexion
    if (!user) {
        console.log("❌ NO USER - Redirecting to /auth/signin");
        return <Navigate to="/auth/signin" replace />;
    }

    // Si un rôle est requis et que l'utilisateur n'a pas ce rôle
    if (role && user.role !== role) {
        console.log(` WRONG ROLE - Need "${role}", got "${user.role}" - Redirecting to /`);
        return <Navigate to="/" replace />;
    }

    console.log(" AUTH SUCCESS - Rendering protected content");
    return children;
};

export default RequireAuth;