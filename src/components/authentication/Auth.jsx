import { createContext, useState, useEffect, useCallback } from "react";

export const Authcontext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // 🔑 État de chargement

  // Charger les infos utilisateur depuis localStorage au montage
  useEffect(() => {
    
    try {
      const storedUser = localStorage.getItem("userInfo");
      
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } else {
        console.log("Aucun utilisateur");
      }
    } catch (error) {
      localStorage.removeItem("userInfo"); // Nettoyer si corrompu
    } finally {
      setLoading(false); // Toujours mettre loading à false
    }
  }, []);

  const login = useCallback((userData) => {
    localStorage.setItem("userInfo", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("userInfo");
    setUser(null);
  }, []);

  return (
    <Authcontext.Provider value={{ user, login, logout, loading }}>
      {children}
    </Authcontext.Provider>
  );
};