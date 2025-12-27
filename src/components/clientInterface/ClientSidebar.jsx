import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { Authcontext } from "../authentication/Auth";
import {
  LayoutDashboard,
  Home,
  Heart,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User
} from "lucide-react";

const ClientSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useContext(Authcontext);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [user, setUser] = useState({ name: "", email: "" });

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        const data = JSON.parse(userInfo);
        setUser({
          name: data.name || "Utilisateur",
          email: data.email || "email@gmail.com",
        });
      } catch (err) {
        console.error("Erreur parsing userInfo:", err);
      }
    }
  }, []);

  const menuItems = [
    { 
      id: "listings", 
      label: "Hébergements", 
      icon: LayoutDashboard, 
      path: "/client/clienthomepage" 
    },
    { 
      id: "reservations", 
      label: "Réservations", 
      icon: Home, 
      path: "/client/reservations" 
    },
    { 
      id: "favoris", 
      label: "Favoris", 
      icon: Heart, 
      path: "/client/favoris" 
    }
  ];

  const handleLinkClick = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      logout();
      navigate("/");
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <div style={{
        ...styles.sidebar,
        width: isCollapsed ? "80px" : "280px",
      }}>
        {/* Header with Logo */}
        <div style={styles.header}>
          {!isCollapsed && (
            <div style={styles.logoContainer}>
              <div style={styles.logoIcon}>
                <span style={styles.logoIconText}>T</span>
              </div>
              <h1 style={styles.logoText}>TuniLoc</h1>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            style={styles.collapseButton}
            title={isCollapsed ? "Développer" : "Réduire"}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Menu Items */}
        <nav style={styles.nav}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.path)}
                style={{
                  ...styles.menuItem,
                  background: active 
                    ? "linear-gradient(135deg, rgba(10, 61, 98, 0.1) 0%, rgba(50, 120, 224, 0.1) 100%)"
                    : "transparent",
                  borderLeft: active ? "4px solid #0A3D62" : "4px solid transparent",
                }}
                title={isCollapsed ? item.label : ""}
                className="menu-item"
              >
                <div style={{
                  ...styles.iconWrapper,
                  background: active 
                    ? "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)"
                    : "transparent",
                }}>
                  <Icon
                    style={{
                      ...styles.menuIcon,
                      color: active ? "#ffffff" : "#6b7280",
                    }}
                    size={20}
                  />
                </div>
                {!isCollapsed && (
                  <span style={{
                    ...styles.menuLabel,
                    color: active ? "#0A3D62" : "#374151",
                    fontWeight: active ? "600" : "500",
                  }}>
                    {item.label}
                  </span>
                )}
                {active && !isCollapsed && (
                  <div style={styles.activeIndicator}></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div style={styles.divider}></div>

        {/* Settings */}
        <div style={styles.bottomSection}>
          <button
            style={styles.menuItem}
            title={isCollapsed ? "Paramètres" : ""}
            onClick={() => navigate("/client/settings")}
            className="menu-item"
          >
            <div style={styles.iconWrapper}>
              <Settings style={styles.menuIcon} size={20} />
            </div>
            {!isCollapsed && <span style={styles.menuLabel}>Paramètres</span>}
          </button>
        </div>

        {/* User Info */}
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>
            <span style={styles.avatarText}>
              {getInitials(user.name || "User")}
            </span>
          </div>
          {!isCollapsed && (
            <div style={styles.userDetails}>
              <p style={styles.userName}>{user.name || "Utilisateur"}</p>
              <p style={styles.userRole}>Client</p>
            </div>
          )}
        </div>
      </div>

      <style>{styleSheet}</style>
    </>
  );
};

const styles = {
  sidebar: {
    height: "100vh",
    background: "linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "sticky",
    top: 0,
    boxShadow: "4px 0 24px rgba(0, 0, 0, 0.04)",
    zIndex: 100,
  },
  header: {
    padding: "1.5rem 1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #e5e7eb",
    minHeight: "85px",
    gap: "1rem",
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    flex: 1,
  },
  logoIcon: {
    width: "40px",
    height: "40px",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(10, 61, 98, 0.2)",
    flexShrink: 0,
  },
  logoIconText: {
    fontSize: "1.4rem",
    fontWeight: "800",
    color: "white",
  },
  logoText: {
    fontSize: "1.4rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
    letterSpacing: "-0.5px",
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
    transition: "all 0.3s ease",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
  },
  nav: {
    flex: 1,
    padding: "1.5rem 0.75rem",
    overflowY: "auto",
    overflowX: "hidden",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  menuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "0.875rem 1rem",
    background: "transparent",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    textAlign: "left",
    position: "relative",
  },
  iconWrapper: {
    width: "38px",
    height: "38px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "10px",
    flexShrink: 0,
    transition: "all 0.3s ease",
  },
  menuIcon: {
    flexShrink: 0,
    transition: "color 0.3s ease",
  },
  menuLabel: {
    fontSize: "0.95rem",
    transition: "all 0.3s ease",
    flex: 1,
  },
  activeIndicator: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    marginLeft: "auto",
    animation: "pulse 2s ease-in-out infinite",
  },
  divider: {
    borderTop: "1px solid #e5e7eb",
    margin: "0.75rem 1rem",
  },
  bottomSection: {
    padding: "0.75rem",
    borderTop: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  logoutButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "0.875rem 1rem",
    background: "transparent",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    textAlign: "left",
  },
  logoutIconWrapper: {
    width: "38px",
    height: "38px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "10px",
    background: "rgba(239, 68, 68, 0.1)",
    flexShrink: 0,
    transition: "all 0.3s ease",
  },
  logoutIcon: {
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
    gap: "0.875rem",
    padding: "1.25rem",
    borderTop: "1px solid #e5e7eb",
    background: "linear-gradient(135deg, rgba(10, 61, 98, 0.05) 0%, rgba(50, 120, 224, 0.05) 100%)",
    position: "relative",
  },
  userAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(10, 61, 98, 0.2)",
    flexShrink: 0,
  },
  avatarText: {
    color: "white",
    fontSize: "0.95rem",
    fontWeight: "700",
  },
  userDetails: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "#111827",
    margin: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  userRole: {
    fontSize: "0.75rem",
    color: "#6b7280",
    margin: "0.125rem 0 0 0",
  },
};

const styleSheet = `
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.5;
      transform: scale(1.2);
    }
  }

  .menu-item:hover {
    background: rgba(10, 61, 98, 0.06) !important;
    transform: translateX(4px);
  }

  .menu-item:hover .iconWrapper {
    transform: scale(1.1);
  }

  .logout-button:hover {
    background: rgba(239, 68, 68, 0.05) !important;
    transform: translateX(4px);
  }

  .logout-button:hover .logoutIconWrapper {
    background: rgba(239, 68, 68, 0.15) !important;
    transform: scale(1.1);
  }

  button[style*="collapseButton"]:hover {
    background: #f3f4f6 !important;
    border-color: #d1d5db !important;
    transform: scale(1.1);
  }

  /* Scrollbar custom */
  nav::-webkit-scrollbar {
    width: 6px;
  }

  nav::-webkit-scrollbar-track {
    background: transparent;
  }

  nav::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 10px;
  }

  nav::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
  }

  /* Animation d'entrée */
  @keyframes slideInLeft {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .menu-item {
    animation: slideInLeft 0.3s ease-out;
  }

  .menu-item:nth-child(1) { animation-delay: 0.1s; }
  .menu-item:nth-child(2) { animation-delay: 0.15s; }
  .menu-item:nth-child(3) { animation-delay: 0.2s; }

  /* Focus visible pour accessibilité */
  button:focus-visible {
    outline: 2px solid #0A3D62;
    outline-offset: 2px;
  }

  /* Responsive */
  @media (max-width: 768px) {
    div[style*="position: sticky"] {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 1001;
    }
  }
`;

export default ClientSidebar;