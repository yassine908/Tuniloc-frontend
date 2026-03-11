import React from "react";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../css/ClientInterface/Clientlayout.css";
import PartnerNavbar from "./PartnerNavbar";
import PartnerSidebar from "./PartnerSidebar";

function PartnerLayout() {
  return (
    <div className="tl-root">
      <PartnerNavbar />
      <div className="tl-body">
        <PartnerSidebar />
        <main className="tl-main">
          <Outlet />
          <ToastContainer
            position="top-right"
            autoClose={2500}
            hideProgressBar={false}
            pauseOnHover
            theme="colored"
          />
        </main>
      </div>
    </div>
  );
}

export default PartnerLayout;