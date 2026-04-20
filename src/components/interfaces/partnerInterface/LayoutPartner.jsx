import React from "react";
import { Outlet } from "react-router-dom";
import "../../../css/ClientInterface/Clientlayout.css";
import PartnerNavbar from "./PartnerNavbar";
import PartnerSidebar from "./PartnerSidebar";
import { useTheme } from "../../common/ThemeContext";

function PartnerLayout() {
  const { darkMode } = useTheme();

  return (
    <div className={`tl-root${darkMode ? " tl-dark" : ""}`}>
      <PartnerNavbar />
      <div className="tl-body">
        <PartnerSidebar />
        <main className="tl-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PartnerLayout;