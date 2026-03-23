import React, { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../../authentication/Auth";
import {
  LayoutDashboard,
  Home,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PlusCircle,
  FileText,
} from "lucide-react";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, resolveAvatarUrl } from "../../common/profileUtils";
import "../../../css/ClientInterface/Clientsidebar.css";

const PartnerSidebar = () => {
  const navigate = useNavigate();
  const loc      = useLocation();
  const { user, logout } = useContext(Authcontext);
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) =>
    loc.pathname === path || loc.pathname.startsWith(path + "/");

  const getName    = () => (user?.name || user?.username || t("Partenaire", "Partner", "شريك")).split(" ")[0];
  const initials = getInitials(user?.name || user?.username || "P", "P");
  const avatarUrl = resolveAvatarUrl(user);

  const navGroups = [
    {
      label: t("Gestion", "Management", "الادارة"),
      items: [
        { label: t("Tableau de bord", "Dashboard", "لوحة التحكم"), icon: LayoutDashboard, path: "/partner/partnerhomepage" },
        { label: t("Mes proprietes", "My properties", "عقاراتي"), icon: Home, path: "/partner/properties" },
        { label: t("Ajouter un bien", "Add property", "اضافة عقار"), icon: PlusCircle, path: "/partner/listings/create" },
        { label: t("Reservations", "Bookings", "الحجوزات"), icon: Calendar, path: "/partner/reservations", badge: 5 },
      ],
    },
    {
      label: t("Analytique", "Analytics", "التحليلات"),
      items: [
        { label: t("Statistiques", "Statistics", "الاحصاءات"), icon: BarChart3, path: "/partner/analytics" },
        { label: t("Rapports", "Reports", "التقارير"), icon: FileText, path: "/partner/reports" },
      ],
    },
    {
      label: t("Compte", "Account", "الحساب"),
      items: [
        { label: t("Parametres", "Settings", "الاعدادات"), icon: Settings, path: "/partner/settings" },
      ],
    },
  ];

  return (
    <div className={`tl-sidebar${collapsed ? " tl-sidebar--collapsed" : ""}`}>

      {/* ── Toggle ── */}
      <button
        className="tl-sidebar__toggle"
        onClick={() => setCollapsed((v) => !v)}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* ── Logo ── */}
      <div
        className="tl-sidebar__logo"
        onClick={() => navigate("/partner/partnerhomepage")}
      >
        <div className="tl-sidebar__logo-icon">🏠</div>
        {!collapsed && <span className="tl-sidebar__logo-text">TuniLoc</span>}
      </div>

      {/* ── Navigation ── */}
      <nav className="tl-sidebar__nav">
        {navGroups.map((group) => (
          <div key={group.label} className="tl-sidebar__group">
            {!collapsed && (
              <p className="tl-sidebar__group-label">{group.label}</p>
            )}
            {group.items.map((item) => {
              const active = isActive(item.path);
              const Icon   = item.icon;
              return (
                <button
                  key={item.path}
                  className={`tl-sidebar__item${active ? " tl-sidebar__item--active" : ""}`}
                  onClick={() => navigate(item.path)}
                  title={collapsed ? item.label : undefined}
                >
                  <span className={`tl-sidebar__item-icon${active ? " tl-sidebar__item-icon--active" : ""}`}>
                    <Icon size={18} />
                  </span>
                  {!collapsed && (
                    <>
                      <span className="tl-sidebar__item-label">{item.label}</span>
                      {item.badge ? (
                        <span
                          className="tl-badge"
                          style={{ background: "var(--c-blue-bg)", color: "var(--c-blue)", fontSize: ".63rem", padding: ".15rem .6rem" }}
                        >
                          {item.badge}
                        </span>
                      ) : active ? (
                        <span className="tl-sidebar__item-dot" />
                      ) : null}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="tl-sidebar__footer">
        <div className="tl-sidebar__user">
          <div className="tl-avatar tl-avatar--sm" style={{ border: "2px solid var(--c-border2)" }}>
            {avatarUrl ? <img src={avatarUrl} alt={getName()} className="tl-avatar__img" /> : initials}
          </div>
          {!collapsed && (
            <div className="tl-sidebar__user-info">
              <p className="tl-sidebar__user-name">{getName()}</p>
              <p className="tl-sidebar__user-role">{t("Partenaire", "Partner", "شريك")}</p>
            </div>
          )}
          <button
            className="tl-sidebar__logout"
            title={t("Deconnexion", "Sign out", "تسجيل الخروج")}
            onClick={() => { logout(); navigate("/auth/signin"); }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartnerSidebar;



