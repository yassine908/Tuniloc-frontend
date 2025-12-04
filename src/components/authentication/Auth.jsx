import { createContext, useState } from "react";

export const Authcontext = createContext(null);

export const AuthProvider = ({ children }) => {

    const storedUser = localStorage.getItem("userInfo");
    const [user, setUser] = useState(
        storedUser ? JSON.parse(storedUser) : null
    );

    const login = (userData) => {
        localStorage.setItem("userInfo", JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("userInfo");
        setUser(null);
    };

    return (
        <Authcontext.Provider
            value={{
                user,
                login,
                logout,
            }}
        >
            {children}
        </Authcontext.Provider>
    );
};
