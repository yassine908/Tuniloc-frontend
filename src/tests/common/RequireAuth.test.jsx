import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../authentication/Auth";

const ROLE_HOME = {
  admin: "/admin/adminhomepage",
  client: "/client/clienthomepage",
  partner: "/partner/partnerhomepage",
};

export default function RequireAuth({ children, role }) {
  const { user, isReady } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isReady) return; // attend l'hydratation

    if (!user) {
      navigate("/auth/signin", { replace: true });
      return;
    }

    if (role && user.role !== role) {
      const fallback = ROLE_HOME[user.role] || "/client/clienthomepage";
      navigate(fallback, { replace: true });
    }
  }, [isReady, user, role, navigate]);

  // Pas de rendu tant que l'auth n'est pas résolue (évite le flash de redirection)
  if (!isReady || !user) return null;
  if (role && user.role !== role) return null;

  return children;
}