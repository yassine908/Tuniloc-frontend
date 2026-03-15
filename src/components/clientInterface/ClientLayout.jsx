import React, { useState, useEffect } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ClientNavbar from "./ClientNavbar";
import ClientSidebar from "./ClientSidebar";
import "../../css/ClientInterface/Clientlayout.css";

const AdminLayout = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("tuniloc_dark") === "true";
  });

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      localStorage.setItem("tuniloc_dark", String(!prev));
      return !prev;
    });
  };

  useEffect(() => {
    document.body.setAttribute("data-theme", darkMode ? "dark" : "light");
    if (darkMode) document.body.classList.add("tl-dark");
    else document.body.classList.remove("tl-dark");
  }, [darkMode]);

  return (
    <div className={`tl-root${darkMode ? " tl-dark" : ""}`}>
      <ClientNavbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      <div className="tl-body">
        <ClientSidebar darkMode={darkMode} />
        <main className="tl-main">
          <Outlet context={{ darkMode, toggleDarkMode }} />
        </main>
      </div>
      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
        toastStyle={{
          borderRadius: "14px",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 600,
          fontSize: "0.875rem",
        }}
      />
    </div>
  );
};

export default AdminLayout;
