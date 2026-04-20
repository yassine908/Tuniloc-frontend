import React from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import ClientNavbar from "./ClientNavbar";
import ClientSidebar from "./ClientSidebar";
import GuestAccountBanner from "../../common/GuestAccountBanner";
import { useTheme } from "../../common/ThemeContext";
import "../../../css/ClientInterface/Clientlayout.css";

const AdminLayout = () => {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <div className={`tl-root${darkMode ? " tl-dark" : ""}`}>
      <ClientNavbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      <div className="tl-body">
        <ClientSidebar darkMode={darkMode} />
        <main className="tl-main">
          <GuestAccountBanner />
          <Outlet context={{ darkMode, toggleDarkMode }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
