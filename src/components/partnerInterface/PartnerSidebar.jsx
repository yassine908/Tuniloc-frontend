import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Authcontext } from "../authentication/Auth";
import { 
  LayoutDashboard, 
  Home, 
  Calendar,
  DollarSign,
  Star,
  MessageSquare, 
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PlusCircle,
  FileText
} from "lucide-react";

const PartnerSidebar = () => {
  const navigate = useNavigate();
  const { logout } = useContext(Authcontext);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeLink, setActiveLink] = useState("dashboard");

  const menuItems = [
    { 
      id: "dashboard", 
      label: "Tableau de bord", 
      icon: LayoutDashboard, 
      path: "/Partner/partnerhomepage" 
    },
    { 
      id: "properties", 
      label: "Mes Propriétés", 
      icon: Home, 
      path: "/Partner/properties"
    },
    { 
      id: "add-property", 
      label: "Ajouter Propriété", 
      icon: PlusCircle, 
      path: "/Partner/listings/create",
      highlight: true
    },
    { 
      id: "reservations", 
      label: "Réservations", 
      icon: Calendar, 
      path: "/Partner/reservations",
      badge: "5"
    },
    { 
      id: "earnings", 
      label: "Gains", 
      icon: DollarSign, 
      path: "/Partner/earnings" 
    },
    { 
      id: "reviews", 
      label: "Avis & Notes", 
      icon: Star, 
      path: "/Partner/reviews" 
    },
    { 
      id: "messages", 
      label: "Messages", 
      icon: MessageSquare, 
      path: "/Partner/messages",
      badge: "3"
    },
    { 
      id: "analytics", 
      label: "Statistiques", 
      icon: BarChart3, 
      path: "/Partner/analytics" 
    },
    { 
      id: "reports", 
      label: "Rapports", 
      icon: FileText, 
      path: "/Partner/reports" 
    },
  ];

  const handleLinkClick = (id, path) => {
    setActiveLink(id);
    navigate(path);
    console.log(`Navigation vers: ${path}`);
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
            <h2 style={styles.logoText}>Espace Partenaire</h2>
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
                backgroundColor: isActive 
                  ? "rgba(5, 150, 105, 0.15)" 
                  : item.highlight 
                  ? "rgba(5, 150, 105, 0.08)" 
                  : "transparent",
                borderLeft: isActive 
                  ? "4px solid #059669" 
                  : item.highlight 
                  ? "4px solid #10b981" 
                  : "4px solid transparent",
              }}
              title={isCollapsed ? item.label : ""}
            >
              <Icon 
                style={{
                  ...styles.menuIcon,
                  color: isActive 
                    ? "#059669" 
                    : item.highlight 
                    ? "#10b981" 
                    : "#6b7280",
                }} 
                size={22}
              />
              {!isCollapsed && (
                <>
                  <span style={{
                    ...styles.menuLabel,
                    color: isActive 
                      ? "#059669" 
                      : item.highlight 
                      ? "#10b981" 
                      : "#374151",
                    fontWeight: isActive ? "600" : item.highlight ? "600" : "500",
                  }}>
                    {item.label}
                  </span>
                  {item.badge && (
                    <span style={{
                      ...styles.badge,
                      backgroundColor: isActive ? "#059669" : "#ef4444",
                    }}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {isCollapsed && item.badge && (
                <span style={styles.collapsedBadge}>{item.badge}</span>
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
          onClick={() => navigate("/Partner/settings")}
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
            <span style={styles.userInitials}>AB</span>
          </div>
          <div style={styles.userDetails}>
            <p style={styles.userName}>Ahmed Benali</p>
            <div style={styles.userRating}>
              <Star size={14} fill="#fbbf24" color="#fbbf24" />
              <span style={styles.userRatingText}>4.8 (24 avis)</span>
            </div>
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
    overflowY: "auto",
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
    fontSize: "1.1rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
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
    flex: 1,
  },
  badge: {
    fontSize: "0.7rem",
    fontWeight: "700",
    color: "white",
    backgroundColor: "#ef4444",
    padding: "0.125rem 0.5rem",
    borderRadius: "9999px",
    marginLeft: "auto",
  },
  collapsedBadge: {
    position: "absolute",
    top: "8px",
    right: "8px",
    fontSize: "0.65rem",
    fontWeight: "700",
    color: "white",
    backgroundColor: "#ef4444",
    padding: "0.125rem 0.375rem",
    borderRadius: "9999px",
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
    backgroundColor: "rgba(5, 150, 105, 0.05)",
  },
  userAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #10b981",
  },
  userInitials: {
    color: "white",
    fontWeight: "700",
    fontSize: "1rem",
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
  userRating: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    marginTop: "0.25rem",
  },
  userRatingText: {
    fontSize: "0.75rem",
    color: "#6b7280",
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
  
  button:hover {
    background-color: rgba(5, 150, 105, 0.08) !important;
  }
  
  .collapse-button:hover {
    background-color: #f3f4f6 !important;
  }
  
  /* Scrollbar styling */
  nav::-webkit-scrollbar {
    width: 6px;
  }
  
  nav::-webkit-scrollbar-track {
    background: transparent;
  }
  
  nav::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
  }
  
  nav::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
  }
`;
document.head.appendChild(styleSheet);

export default PartnerSidebar;