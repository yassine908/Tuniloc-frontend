import React from "react";
import { Outlet } from "react-router-dom";
import PartnerNavbar from "./Navbar/PartnerNavbar";
import PartnerSidebar from "./Sidebar/PartnerSidebar";

function PartnerLayout() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', minHeight: '100vh',
      background: '#f1f5f9',
      fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
    }}>
      {/* Sticky navbar — flush top */}
      <PartnerNavbar />

      {/* Sidebar + content side by side */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <PartnerSidebar />
        <main style={{
          flex: 1, overflowY: 'auto',
          background: '#f1f5f9',
          color: '#0f172a',
          minHeight: 'calc(100vh - 66px)',
          padding: 24,
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PartnerLayout;