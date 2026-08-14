import { createContext, useState, useEffect, useContext } from "react";
import { httpGet } from "../common/http";

// eslint-disable-next-line react-refresh/only-export-components
export const Authcontext = createContext(null);

export const useAuth = () => useContext(Authcontext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false); // ← nouveau flag

  const validateToken = async (token) => {
    try {
      const response = await httpGet("user", {
        Authorization: `Bearer ${token}`,
      });

      if (response.status === 401 || response.status === 403) {
        return { invalid: true };
      }

      if (!response.ok) {
        return { networkError: true };
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Erreur validation token (réseau):", error);
      return { networkError: true };
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem("userInfo");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);

          if (parsedUser?.token) {
            if (parsedUser?.expires_at) {
              const expirationDate = new Date(parsedUser.expires_at);
              if (Date.now() > expirationDate.getTime()) {
                console.warn("Token expiré - déconnexion automatique");
                localStorage.removeItem("userInfo");
                setUser(null);
                setLoading(false);
                setIsReady(true);
                return;
              }
            }

            const validatedUser = await validateToken(parsedUser.token);

            if (validatedUser?.invalid) {
              console.warn("Session expirée ou invalide - déconnexion automatique");
              localStorage.removeItem("userInfo");
              setUser(null);
            } else if (validatedUser?.networkError) {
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
              localStorage.removeItem("userInfo");
              setUser(null);
            }
          } else {
            localStorage.removeItem("userInfo");
            setUser(null);
          }
        } else {
          console.log("Aucun utilisateur");
        }
      } catch (error) {
        console.error("Erreur initialisation auth:", error);
        localStorage.removeItem("userInfo");
        setUser(null);
      } finally {
        setLoading(false);
        setIsReady(true); // ← init terminée, même en cas d'erreur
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
    <Authcontext.Provider value={{ user, login, logout, loading, isReady }}>
      {children}
    </Authcontext.Provider>
  );
};