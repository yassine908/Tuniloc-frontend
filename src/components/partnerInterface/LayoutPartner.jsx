import React from "react";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PartnerNavbar from "./PartnerNavbar";
import PartnerSidebar from "./PartnerSidebar";

function PartnerLayout() {
  return (
    <div style={{ flex: 1 }}>
        <PartnerNavbar />
    <div style={{ display: "flex" }}>
      <PartnerSidebar />
      
        <div style={{ padding: "2rem" }}>
          <Outlet />
        <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        pauseOnHover
        theme="colored"
      /> {/* Les pages enfants s'affichent ici */}
        </div>
      </div>
    </div>
  );
}

export default PartnerLayout;