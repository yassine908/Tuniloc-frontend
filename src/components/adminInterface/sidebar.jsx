import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { Authcontext } from "../authentication/Auth";
import { 
  LayoutDashboard, 
  Home, 
  MessageSquare, 
  Users, 
  Handshake,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings
} from "lucide-react";

const AdminSidebar = ({ currentPath }) => {
  const navigate = useNavigate(); 
  const { logout } = useContext(Authcontext);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeLink, setActiveLink] = useState("dashboard");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/admin/adminhomepage" },
    { id: "listings", label: "Listings", icon: Home, path: "/admin/listings" }, 
    { id: "testimonials", label: "Testimonials", icon: MessageSquare, path: "/admin/testimonials" },
    { id: "clients", label: "Clients", icon: Users, path: "/admin/clients" },
    { id: "partners", label: "Partners", icon: Handshake, path: "/admin/partners" },
    { id: "partners-requests", label: "Partners Requests",icon: Handshake, path: "/admin/partners-requests" },
    { id: "contact", label: "Contact", icon: Users, path: "/admin/contact" },
  ];

  // Synchroniser activeLink avec le currentPath (URL actuelle)
  useEffect(() => {
    const currentItem = menuItems.find(item => currentPath === item.path);
    if (currentItem) {
      setActiveLink(currentItem.id);
    }
  }, [currentPath]);

  const handleLinkClick = (id, path) => {
    setActiveLink(id);
    navigate(path);
  };

  const handleLogout = () => {
    if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      logout(); 
      navigate("/"); 
    }
  };

  return (
    <div style={{
      ...styles.sidebar,
      width: isCollapsed ? "80px" : "280px",
    }}>
      {/* Header */}
      <div style={styles.header}>
        {!isCollapsed && (
          <div style={styles.logoContainer}>
            <h2 style={styles.logoText}>Admin</h2>
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={styles.collapseButton}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Menu Items */}
      <nav style={styles.nav}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeLink === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id, item.path)} 
              style={{
                ...styles.menuItem,
                backgroundColor: isActive ? "rgba(102, 126, 234, 0.15)" : "transparent",
                borderLeft: isActive ? "4px solid #667eea" : "4px solid transparent",
              }}
              title={isCollapsed ? item.label : ""}
            >
              <Icon 
                style={{
                  ...styles.menuIcon,
                  color: isActive ? "#667eea" : "#6b7280",
                }} 
                size={22}
              />
              {!isCollapsed && (
                <span style={{
                  ...styles.menuLabel,
                  color: isActive ? "#667eea" : "#374151",
                  fontWeight: isActive ? "600" : "500",
                }}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div style={styles.divider}></div>

      {/* Bottom Section */}
      <div style={styles.bottomSection}>
        <button 
          style={styles.menuItem} 
          title={isCollapsed ? "Paramètres" : ""}
          onClick={() => navigate("/admin/settings")} 
        >
          <Settings style={styles.menuIcon} size={22} />
          {!isCollapsed && <span style={styles.menuLabel}>Paramètres</span>}
        </button>
        
        <button 
          style={styles.logoutButton} 
          title={isCollapsed ? "Déconnexion" : ""}
          onClick={handleLogout}
        >
          <LogOut style={styles.logoutIcon} size={22} />
          {!isCollapsed && <span style={styles.logoutLabel}>Déconnexion</span>}
        </button>
      </div>

      {/* User Info */}
      {!isCollapsed && (
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>
            <Users size={20} color="#667eea" />
          </div>
          <div style={styles.userDetails}>
            <p style={styles.userName}>Admin User</p>
            <p style={styles.userRole}>Administrateur</p>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  sidebar: {
    height: "100vh",
    background: "linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    transition: "width 0.3s ease",
    position: "sticky",
    top: 0,
    boxShadow: "2px 0 10px rgba(0, 0, 0, 0.05)",
  },
  header: {
    padding: "1.5rem 1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #e5e7eb",
    minHeight: "80px",
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
  },
  logoText: {
    fontSize: "1.5rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #0A3D62 0%, #667eea 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
  },
  collapseButton: {
    background: "transparent",
    border: "1px solid #e5e7eb",
    borderRadius: "0.5rem",
    padding: "0.5rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#6b7280",
    transition: "all 0.2s",
  },
  nav: {
    flex: 1,
    padding: "1rem 0",
    overflowY: "auto",
  },
  menuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "0.875rem 1.5rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    position: "relative",
  },
  menuIcon: {
    flexShrink: 0,
    transition: "color 0.2s",
  },
  menuLabel: {
    fontSize: "0.95rem",
    transition: "all 0.2s",
  },
  divider: {
    borderTop: "1px solid #e5e7eb",
    margin: "0.5rem 1rem",
  },
  bottomSection: {
    padding: "1rem 0",
    borderTop: "1px solid #e5e7eb",
  },
  logoutButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "0.875rem 1.5rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
  },
  logoutIcon: {
    flexShrink: 0,
    color: "#dc2626",
  },
  logoutLabel: {
    fontSize: "0.95rem",
    color: "#dc2626",
    fontWeight: "500",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "1rem 1.5rem",
    borderTop: "1px solid #e5e7eb",
    backgroundColor: "rgba(102, 126, 234, 0.05)",
  },
  userAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #667eea",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: "0.875rem",
    fontWeight: "600",
    color: "#111827",
    margin: 0,
  },
  userRole: {
    fontSize: "0.75rem",
    color: "#6b7280",
    margin: "0.125rem 0 0 0",
  },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  button:hover {
    background-color: rgba(102, 126, 234, 0.08) !important;
  }
  
  .collapse-button:hover {
    background-color: #f3f4f6 !important;
  }
`;
document.head.appendChild(styleSheet);

export default AdminSidebar;