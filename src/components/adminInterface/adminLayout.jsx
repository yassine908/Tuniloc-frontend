import React from "react";
import { Outlet } from "react-router-dom";
import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./sidebar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminLayout() {
  return (
    <div style={{ flex: 1 }}>
        <AdminNavbar />
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      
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