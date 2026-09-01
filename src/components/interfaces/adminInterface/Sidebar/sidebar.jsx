import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { Authcontext } from "../../../authentication/Auth";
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
  MessageCircle,
  Calendar,
} from "lucide-react";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { getInitials, readStoredUser, resolveAvatarUrl } from "../../../common/Avatar/profileUtils";
import "./AdminSidebar.css";

const AdminSidebar = ({ currentPath }) => {
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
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
    { id: "listings", label: t("Logements", "Listings", "العقارات"), icon: Home, path: "/admin/listings" },
    {
      id: "reservations",
      label: t("Réservations", "Reservations", "الحجوزات"),
      icon: Calendar,
      path: "/admin/reservations",
    },
    {
      id: "amenities",
      label: t("Équipements", "Amenities", "المرافق"),
      icon: Star,
      path: "/admin/amenities",
    },
    {
      id: "reviews",
      label: t("Avis", "Reviews", "المراجعات"),
      icon: MessageCircle,
      path: "/admin/reviews",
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

  const [prevPath, setPrevPath] = useState(currentPath);
  if (prevPath !== currentPath) {
    setPrevPath(currentPath);
    const currentItem = menuItems.find((item) => currentPath === item.path);
    if (currentItem) setActiveLink(currentItem.id);
  }

  const handleLinkClick = (id, path) => {
    setActiveLink(id);
    navigate(path);
  };

  return (
    <div
      className="admin-sidebar"
      style={{ width: isCollapsed ? "80px" : "280px" }}
    >
      {/* Header */}
      <div className="admin-sidebar__header">
        {!isCollapsed && (
          <div className="admin-sidebar__logo-container">
            <div className="admin-sidebar__logo-icon">
              <Activity size={20} color="#3b82f6" />
            </div>
            <div>
              <h2 className="admin-sidebar__logo-text">{t("Admin", "Admin", "المشرف")}</h2>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div className="admin-sidebar__logo-icon-collapsed">
            <Activity size={24} color="#3b82f6" />
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="admin-sidebar__collapse-btn"
        >
          {isCollapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="admin-sidebar__nav">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeLink === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id, item.path)}
              className={`admin-sidebar__menu-item ${isActive ? "admin-sidebar__menu-item--active" : ""}`}
              style={{ animationDelay: `${index * 0.05}s` }}
              title={isCollapsed ? item.label : ""}
            >
              {isActive && <div className="admin-sidebar__active-indicator" />}
              <div
                className={`admin-sidebar__icon-wrapper ${
                  isActive
                    ? "admin-sidebar__icon-wrapper--active"
                    : "admin-sidebar__icon-wrapper--inactive"
                }`}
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
                  className={`admin-sidebar__menu-label ${
                    isActive
                      ? "admin-sidebar__menu-label--active"
                      : "admin-sidebar__menu-label--inactive"
                  }`}
                >
                  {item.label}
                </span>
              )}
              {!isCollapsed && isActive && <div className="admin-sidebar__active-dot" />}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="admin-sidebar__divider">
        <div className="admin-sidebar__divider-line" />
      </div>

      {/* Bottom Section */}
      <div className="admin-sidebar__bottom-section">
        <button
          className="admin-sidebar__menu-item"
          title={isCollapsed ? t("Parametres", "Settings", "الاعدادات") : ""}
          onClick={() => navigate("/admin/settings")}
        >
          <div className="admin-sidebar__icon-wrapper admin-sidebar__icon-wrapper--inactive">
            <Settings style={{ color: "#94a3b8" }} size={22} />
          </div>
          {!isCollapsed && (
            <span className="admin-sidebar__menu-label admin-sidebar__menu-label--inactive">
              {t("Parametres", "Settings", "الاعدادات")}
            </span>
          )}
        </button>
      </div>

      {/* User Info */}
      {!isCollapsed && (
        <div className="admin-sidebar__user-info">
          <div className="admin-sidebar__user-avatar-container">
            <div className="admin-sidebar__user-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="admin-sidebar__user-avatar-image"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="admin-sidebar__status-indicator" />
          </div>
          <div className="admin-sidebar__user-details">
            <p className="admin-sidebar__user-name">{displayName}</p>
            <p className="admin-sidebar__user-role">{displayRole}</p>
          </div>
        </div>
      )}

      {isCollapsed && (
        <div className="admin-sidebar__user-info-collapsed">
          <div className="admin-sidebar__user-avatar-container">
            <div className="admin-sidebar__user-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="admin-sidebar__user-avatar-image"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="admin-sidebar__status-indicator" />
          </div>
        </div>
      )}
    </div>
  );
}
export default AdminSidebar;
