import React from "react";
import { Outlet } from "react-router-dom";
import ClientNavbar from "./Navbar/ClientNavbar";
import ClientSidebar from "./SideBar/ClientSidebar";
import GuestAccountBanner from "./GuestAccountBanner";
import "./Clientlayout.css";

const AdminLayout = () => {
  return (
    <div className="tl-root">
      <ClientNavbar />
      <div className="tl-body">
        <ClientSidebar />
        <main className="tl-main">
          <GuestAccountBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
