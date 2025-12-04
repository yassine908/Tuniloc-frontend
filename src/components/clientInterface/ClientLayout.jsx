import React from "react";
import { Outlet } from "react-router-dom";
import ClientNavbar from "./ClientNavbar";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ClientSidebar from "./ClientSidebar";

function AdminLayout() {
  return (
    <div style={{ flex: 1 }}>
        <ClientNavbar />
    <div style={{ display: "flex" }}>
      <ClientSidebar/>
      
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

export default AdminLayout;