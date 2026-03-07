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
  Settings,
  Activity,
} from "lucide-react";

const AdminSidebar = ({ currentPath }) => {
  const navigate = useNavigate();
  const { logout } = useContext(Authcontext);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeLink, setActiveLink] = useState("dashboard");

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/admin/adminhomepage",
    },
    { id: "listings", label: "Listings", icon: Home, path: "/admin/listings" },
    {
      id: "testimonials",
      label: "Testimonials",
      icon: MessageSquare,
      path: "/admin/testimonials",
    },
    { id: "clients", label: "Clients", icon: Users, path: "/admin/clients" },
    {
      id: "partners",
      label: "Partners",
      icon: Handshake,
      path: "/admin/partners",
    },
    { id: "partners-requests", label: "Partners Requests",icon: Handshake, path: "/admin/partners-requests" },
    { id: "contact", label: "Contact", icon: Users, path: "/admin/contact" },
  ];

  // Synchroniser activeLink avec le currentPath (URL actuelle)
  useEffect(() => {
    const currentItem = menuItems.find((item) => currentPath === item.path);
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
    <div
      style={{
        ...styles.sidebar,
        width: isCollapsed ? "80px" : "280px",
      }}
    >
      {/* Header */}
      <div style={styles.header}>
        {!isCollapsed && (
          <div style={styles.logoContainer}>
            <div style={styles.logoIcon}>
              <Activity size={20} color="#667eea" />
            </div>
            <div>
              <h2 style={styles.logoText}>Admin</h2>
              <p style={styles.logoSubtext}>TuniLoc</p>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div style={styles.logoIconCollapsed}>
            <Activity size={24} color="#667eea" />
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={styles.collapseButton}
          className="collapse-btn"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Menu Items */}
      <nav style={styles.nav}>
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeLink === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id, item.path)} 
              style={{
                ...styles.menuItem,
                backgroundColor: isActive ? "rgba(102, 126, 234, 0.1)" : "transparent",
                animationDelay: `${index * 0.05}s`,
              }}
              className={`menu-item ${isActive ? 'menu-item-active' : ''}`}
              title={isCollapsed ? item.label : ""}
            >
              {isActive && <div style={styles.activeIndicator} />}
              <div style={{
                ...styles.iconWrapper,
                backgroundColor: isActive ? "#667eea" : "#f3f4f6",
              }}>
                <Icon 
                  style={{
                    color: isActive ? "white" : "#6b7280",
                  }} 
                  size={20}
                />
              </div>
              {!isCollapsed && (
                <span style={{
                  ...styles.menuLabel,
                  color: isActive ? "#667eea" : "#4b5563",
                  fontWeight: isActive ? "700" : "500",
                }}>
                  {item.label}
                </span>
              )}
              {!isCollapsed && isActive && (
                <div style={styles.activeDot} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div style={styles.divider}>
      <div style={styles.dividerLine} />
      </div>

      {/* Bottom Section */}
      <div style={styles.bottomSection}>
        <button
          style={styles.menuItem}
          title={isCollapsed ? "Paramètres" : ""}
          className="menu-item"
          onClick={() => navigate("/admin/settings")}
        >
          <div style={styles.iconWrapper}>
            <Settings style={styles.menuIcon} size={22} />
          </div>
          {!isCollapsed && <span style={styles.menuLabel}>Paramètres</span>}
        </button>
      </div>

      {/* User Info */}
      {!isCollapsed && (
        <div style={styles.userInfo} className="user-info">
          <div style={styles.userAvatarContainer}>
            <div style={styles.userAvatar}>
              <span>AD</span>
            </div>
            <div style={styles.statusIndicator} />
          </div>
          <div style={styles.userDetails}>
            <p style={styles.userName}>Admin User</p>
            <p style={styles.userRole}>Administrateur</p>
          </div>
        </div>
      )}
      
      {isCollapsed && (
        <div style={styles.userInfoCollapsed} className="user-info-collapsed">
          <div style={styles.userAvatarContainer}>
            <div style={styles.userAvatar}>
              <span>AD</span>
            </div>
            <div style={styles.statusIndicator} />
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  sidebar: {
    height: "100vh",
    background: "linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "sticky",
    top: 0,
    boxShadow: "4px 0 24px rgba(0, 0, 0, 0.04)",
  },
  header: {
    padding: "1.5rem 1.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #f3f4f6",
    minHeight: "80px",
    position: "relative",
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
  },
  logoIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(102, 126, 234, 0.15)",
  },
  logoIconCollapsed: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
    boxShadow: "0 2px 8px rgba(102, 126, 234, 0.15)",
  },
  logoText: {
    fontSize: "1.125rem",
    fontWeight: "800",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
    letterSpacing: "-0.3px",
    lineHeight: "1.2",
  },
  logoSubtext: {
    fontSize: "0.75rem",
    color: "#9ca3af",
    margin: "0.125rem 0 0 0",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  collapseButton: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "0.5rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#6b7280",
    transition: "all 0.3s",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
  },
  nav: {
    flex: 1,
    padding: "1.5rem 0.75rem",
    overflowY: "auto",
    overflowX: "hidden",
  },
  menuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "0.875rem 1rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    textAlign: "left",
    position: "relative",
    borderRadius: "12px",
    marginBottom: "0.375rem",
    animation: "slideIn 0.4s ease-out forwards",
    opacity: 0,
  },
  activeIndicator: {
    position: "absolute",
    left: 0,
    top: "50%",
    transform: "translateY(-50%)",
    width: "4px",
    height: "28px",
    backgroundColor: "#667eea",
    borderRadius: "0 4px 4px 0",
    boxShadow: "2px 0 8px rgba(102, 126, 234, 0.3)",
  },
  iconWrapper: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.3s",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
  },
  menuLabel: {
    fontSize: "0.9375rem",
    transition: "all 0.3s",
    flex: 1,
    letterSpacing: "-0.2px",
  },
  activeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#667eea",
    boxShadow: "0 0 8px rgba(102, 126, 234, 0.6)",
    animation: "pulse 2s infinite",
  },
  divider: {
    padding: "0 1.25rem",
  },
  dividerLine: {
    borderTop: "1px solid #f3f4f6",
    background: "linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%)",
  },
  bottomSection: {
    padding: "1rem 0.75rem",
    borderTop: "1px solid #f3f4f6",
  },
  logoutButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "0.875rem 1rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.3s",
    textAlign: "left",
    borderRadius: "12px",
  },
  logoutIconWrapper: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.3s",
  },
  logoutLabel: {
    fontSize: "0.9375rem",
    color: "#dc2626",
    fontWeight: "600",
    letterSpacing: "-0.2px",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "1.25rem 1rem",
    borderTop: "1px solid #f3f4f6",
    background: "linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)",
    animation: "slideUp 0.5s ease-out",
  },
  userInfoCollapsed: {
    display: "flex",
    justifyContent: "center",
    padding: "1.25rem 0",
    borderTop: "1px solid #f3f4f6",
    background: "linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)",
  },
  userAvatarContainer: {
    position: "relative",
  },
  userAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "800",
    fontSize: "0.875rem",
    letterSpacing: "0.5px",
    boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
  },
  statusIndicator: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    border: "3px solid white",
    boxShadow: "0 0 0 2px #10b981",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: "0.9375rem",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
    lineHeight: "1.3",
    letterSpacing: "-0.2px",
  },
  userRole: {
    fontSize: "0.8125rem",
    color: "#9ca3af",
    margin: "0.25rem 0 0 0",
    fontWeight: "500",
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

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.7;
      transform: scale(1.2);
    }
  }
  
  .menu-item:hover {
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.05) 100%) !important;
    transform: translateX(4px);
  }

  .menu-item-active:hover {
    background: rgba(102, 126, 234, 0.15) !important;
  }
  
  .collapse-btn:hover {
    background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%) !important;
    border-color: #667eea !important;
    color: #667eea !important;
    transform: scale(1.05);
  }

  .logout-btn:hover {
    background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%) !important;
    transform: translateX(4px);
  }

  .user-info:hover {
    background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
  }

  .user-info-collapsed:hover {
    background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
  }

  /* Scrollbar personnalisé */
  nav::-webkit-scrollbar {
    width: 6px;
  }

  nav::-webkit-scrollbar-track {
    background: transparent;
  }

  nav::-webkit-scrollbar-thumb {
    background: #e5e7eb;
    border-radius: 10px;
  }

  nav::-webkit-scrollbar-thumb:hover {
    background: #667eea;
  }
`;
document.head.appendChild(styleSheet);

export default AdminSidebar;