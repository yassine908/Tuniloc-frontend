import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { Authcontext } from "../../authentication/Auth";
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
  Mail,
  Star,
} from "lucide-react";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, readStoredUser, resolveAvatarUrl } from "../../common/profileUtils";

const AdminSidebar = ({ currentPath }) => {
  const navigate = useNavigate();
  const { user, logout } = useContext(Authcontext);
  const { t } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeLink, setActiveLink] = useState("dashboard");
  const storedUser = readStoredUser();
  const currentUser = user || storedUser || {};
  const displayName = currentUser.name || "Admin User";
  const displayRole = currentUser.role || t("Administrateur", "Administrator", "مدير");
  const avatarUrl = resolveAvatarUrl(currentUser);
  const initials = getInitials(displayName, "AD");

  const menuItems = [
    {
      id: "dashboard",
      label: t("Tableau de bord", "Dashboard", "لوحة التحكم"),
      icon: LayoutDashboard,
      path: "/admin/adminhomepage",
    },
    {
      id: "schedules",
      label: t("Planning", "Schedules", "الجداول"),
      icon: Activity,
      path: "/admin/schedules",
    },
    { id: "listings", label: t("Annonces", "Listings", "الاعلانات"), icon: Home, path: "/admin/listings" },
    {
      id: "amenities",
      label: t("Équipements", "Amenities", "المرافق"),
      icon: Star,
      path: "/admin/amenities",
    },
    {
      id: "testimonials",
      label: t("Temoignages", "Testimonials", "الشهادات"),
      icon: MessageSquare,
      path: "/admin/testimonials",
    },
    { id: "clients", label: t("Clients", "Clients", "العملاء"), icon: Users, path: "/admin/clients" },
    {
      id: "partners",
      label: t("Partenaires", "Partners", "الشركاء"),
      icon: Handshake,
      path: "/admin/partners",
    },
    {
      id: "partners-requests",
      label: t("Demandes partenaires", "Partner requests", "طلبات الشركاء"),
      icon: Handshake,
      path: "/admin/partners-requests",
    },
    { id: "contact", label: t("Contact", "Contact", "التواصل"), icon: Mail, path: "/admin/contact" },
  ];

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
              <Activity size={20} color="#3b82f6" />
            </div>
            <div>
              <h2 style={styles.logoText}>{t("Admin", "Admin", "المشرف")}</h2>
              <p style={styles.logoSubtext}>TuniLoc</p>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div style={styles.logoIconCollapsed}>
            <Activity size={24} color="#3b82f6" />
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={styles.collapseButton}
          className="collapse-btn"
        >
          {isCollapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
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
                backgroundColor: isActive
                  ? "rgba(59, 130, 246, 0.15)"
                  : "transparent",
                animationDelay: `${index * 0.05}s`,
              }}
              className={`menu-item ${isActive ? "menu-item-active" : ""}`}
              title={isCollapsed ? item.label : ""}
            >
              {isActive && <div style={styles.activeIndicator} />}
              <div
                style={{
                  ...styles.iconWrapper,
                  backgroundColor: isActive
                    ? "#3b82f6"
                    : "rgba(255, 255, 255, 0.06)",
                }}
              >
                <Icon
                  style={{
                    color: isActive ? "white" : "#94a3b8",
                  }}
                  size={20}
                />
              </div>
              {!isCollapsed && (
                <span
                  style={{
                    ...styles.menuLabel,
                    color: isActive ? "#f1f5f9" : "#94a3b8",
                    fontWeight: isActive ? "700" : "500",
                  }}
                >
                  {item.label}
                </span>
              )}
              {!isCollapsed && isActive && <div style={styles.activeDot} />}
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
          title={isCollapsed ? t("Parametres", "Settings", "الاعدادات") : ""}
          className="menu-item"
          onClick={() => navigate("/admin/settings")}
        >
          <div
            style={{
              ...styles.iconWrapper,
              backgroundColor: "rgba(255, 255, 255, 0.06)",
            }}
          >
            <Settings style={{ color: "#94a3b8" }} size={22} />
          </div>
          {!isCollapsed && (
            <span style={{ ...styles.menuLabel, color: "#94a3b8" }}>
              {t("Parametres", "Settings", "الاعدادات")}
            </span>
          )}
        </button>
      </div>

      {/* User Info */}
      {!isCollapsed && (
        <div style={styles.userInfo} className="user-info">
          <div style={styles.userAvatarContainer}>
            <div style={styles.userAvatar}>
              {avatarUrl ? <img src={avatarUrl} alt={displayName} style={styles.userAvatarImage} /> : <span>{initials}</span>}
            </div>
            <div style={styles.statusIndicator} />
          </div>
          <div style={styles.userDetails}>
            <p style={styles.userName}>{displayName}</p>
            <p style={styles.userRole}>{displayRole}</p>
          </div>
        </div>
      )}

      {isCollapsed && (
        <div style={styles.userInfoCollapsed} className="user-info-collapsed">
          <div style={styles.userAvatarContainer}>
            <div style={styles.userAvatar}>
              {avatarUrl ? <img src={avatarUrl} alt={displayName} style={styles.userAvatarImage} /> : <span>{initials}</span>}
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
    height: "100%",
    background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
    borderRight: "1px solid rgba(255, 255, 255, 0.06)",
    display: "flex",
    flexDirection: "column",
    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "4px 0 24px rgba(0, 0, 0, 0.2)",
  },
  header: {
    padding: "1.5rem 1.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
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
    background: "rgba(59, 130, 246, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(59, 130, 246, 0.15)",
  },
  logoIconCollapsed: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "rgba(59, 130, 246, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
    boxShadow: "0 2px 8px rgba(59, 130, 246, 0.15)",
  },
  logoText: {
    fontSize: "1.125rem",
    fontWeight: "800",
    background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
    letterSpacing: "-0.3px",
    lineHeight: "1.2",
  },
  logoSubtext: {
    fontSize: "0.75rem",
    color: "#64748b",
    margin: "0.125rem 0 0 0",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  collapseButton: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "0.5rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94a3b8",
    transition: "all 0.3s",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.2)",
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
    backgroundColor: "#3b82f6",
    borderRadius: "0 4px 4px 0",
    boxShadow: "2px 0 8px rgba(59, 130, 246, 0.4)",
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
    backgroundColor: "#3b82f6",
    boxShadow: "0 0 8px rgba(59, 130, 246, 0.6)",
    animation: "pulse 2s infinite",
  },
  divider: {
    padding: "0 1.25rem",
  },
  dividerLine: {
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
  },
  bottomSection: {
    padding: "1rem 0.75rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "1.25rem 1rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(255, 255, 255, 0.03)",
    animation: "slideUp 0.5s ease-out",
  },
  userInfoCollapsed: {
    display: "flex",
    justifyContent: "center",
    padding: "1.25rem 0",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(255, 255, 255, 0.03)",
  },
  userAvatarContainer: {
    position: "relative",
  },
  userAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "800",
    fontSize: "0.875rem",
    letterSpacing: "0.5px",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
  },
  userAvatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "inherit",
  },
  statusIndicator: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    border: "3px solid #0f172a",
    boxShadow: "0 0 0 2px #10b981",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: "0.9375rem",
    fontWeight: "700",
    color: "#f1f5f9",
    margin: 0,
    lineHeight: "1.3",
    letterSpacing: "-0.2px",
  },
  userRole: {
    fontSize: "0.8125rem",
    color: "#64748b",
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
    background: rgba(59, 130, 246, 0.08) !important;
    transform: translateX(4px);
  }

  .menu-item-active:hover {
    background: rgba(59, 130, 246, 0.18) !important;
  }
  
  .collapse-btn:hover {
    background: rgba(59, 130, 246, 0.12) !important;
    border-color: rgba(59, 130, 246, 0.3) !important;
    color: #3b82f6 !important;
    transform: scale(1.05);
  }

  .user-info:hover {
    background: rgba(255, 255, 255, 0.06) !important;
  }

  .user-info-collapsed:hover {
    background: rgba(255, 255, 255, 0.06) !important;
  }

  nav::-webkit-scrollbar {
    width: 6px;
  }

  nav::-webkit-scrollbar-track {
    background: transparent;
  }

  nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }

  nav::-webkit-scrollbar-thumb:hover {
    background: rgba(59, 130, 246, 0.4);
  }
`;
document.head.appendChild(styleSheet);

export default AdminSidebar;
