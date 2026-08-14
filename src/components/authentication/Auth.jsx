import { createContext, useState, useEffect } from "react";
import { httpGet } from "../common/http";

// eslint-disable-next-line react-refresh/only-export-components -- Context file: exports the context object alongside its Provider.
export const Authcontext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // 🔑 État de chargement

  // Valider le token avec le backend
  const validateToken = async (token) => {
    try {
      const response = await httpGet("user", {
        Authorization: `Bearer ${token}`,
      });

      if (response.status === 401 || response.status === 403) {
        // Token explicitement rejeté par le backend
        return { invalid: true };
      }

      if (!response.ok) {
        // Autre erreur (500, etc.) - ne pas invalider la session
        return { networkError: true };
      }

      const data = await response.json();
      return data; // Retourne les données utilisateur du backend
    } catch (error) {
      // Erreur réseau - ne pas invalider la session
      console.error("Erreur validation token (réseau):", error);
      return { networkError: true };
    }
  };

  // Charger et valider les infos utilisateur depuis localStorage au montage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem("userInfo");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);

          // Vérifier si le token existe
          if (parsedUser?.token) {
            // Vérifier d'abord l'expiration côté frontend
            if (parsedUser?.expires_at) {
              const expirationDate = new Date(parsedUser.expires_at);
              const now = Date.now();

              if (now > expirationDate.getTime()) {
                // Token expiré - nettoyer la session
                console.warn("Token expiré - déconnexion automatique");
                localStorage.removeItem("userInfo");
                setUser(null);
                setLoading(false);
                return;
              }
            }

            // Valider le token avec le backend
            const validatedUser = await validateToken(parsedUser.token);

            if (validatedUser?.invalid) {
              // Token explicitement rejeté - nettoyer la session
              console.warn("Session expirée ou invalide - déconnexion automatique");
              localStorage.removeItem("userInfo");
              setUser(null);
            } else if (validatedUser?.networkError) {
              // Erreur réseau - garder la session locale (pour mode hors-ligne)
              console.warn("Impossible de valider le token (erreur réseau) - session locale conservée");
              setUser(parsedUser);
            } else if (validatedUser?.data) {
              const freshUser = validatedUser.data;
              const updatedUser = {
                ...parsedUser,
                id: freshUser.id ?? parsedUser.id,
                name: freshUser.name ?? parsedUser.name,
                email: freshUser.email ?? parsedUser.email,
                role: freshUser.role ?? parsedUser.role,
                avatar: freshUser.avatar ?? parsedUser.avatar,
                profileImage: freshUser.profileImage ?? parsedUser.profileImage,
                profileImageUrl: freshUser.profileImageUrl ?? parsedUser.profileImageUrl,
                token: parsedUser.token,
                expires_at: parsedUser.expires_at,
              };
              localStorage.setItem("userInfo", JSON.stringify(updatedUser));
              setUser(updatedUser);
            } else if (validatedUser && !validatedUser.networkError) {
              // Cas inattendu - nettoyer par sécurité
              localStorage.removeItem("userInfo");
              setUser(null);
            }
          } else {
            // Pas de token - nettoyer
            localStorage.removeItem("userInfo");
            setUser(null);
          }
        } else {
          console.log("Aucun utilisateur");
        }
      } catch (error) {
        console.error("Erreur initialisation auth:", error);
        localStorage.removeItem("userInfo"); // Nettoyer si corrompu
        setUser(null);
      } finally {
        setLoading(false); // Toujours mettre loading à false
      }
    };

    initAuth();
  }, []);

  const login = (userData) => {
    localStorage.setItem("userInfo", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
  };

  return (
    <Authcontext.Provider value={{ user, login, logout, loading }}>
      {children}
    </Authcontext.Provider>
  );
};