import React, { useState, useContext, useEffect, useRef } from "react";
import {
  Bell, DollarSign, Star, Settings, LogOut, Menu, X, TrendingUp,
  PlusCircle, ChevronDown, LayoutDashboard, Home, Calendar, BarChart3, FileText,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../../authentication/Auth";
import LanguageDropdown from "../../common/LanguageDropdown";
import { useTheme } from "../../common/ThemeContext";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, resolveAvatarUrl } from "../../common/profileUtils";
import "../../../css/ClientInterface/ClientNavbar.css";
import "../../../css/ClientInterface/PartnerNavbar.css";


const PartnerNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(Authcontext);
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();
  const [notifOpen, setNotifOpen]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  const getName    = () => (user?.name || user?.username || "Partenaire").split(" ")[0];
  const getEmail   = () => user?.email || "";
  const avatarUrl = resolveAvatarUrl(user);
  const initials = getInitials(user?.name || user?.username || "P", "P");

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const handleLogout = () => { logout(); navigate("/auth/signin"); };

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const notifications = [
    { id: 1, emoji: "📅", msg: t("Nouvelle réservation reçue", "New booking received", "تم استلام حجز جديد"),       time: t("Il y a 5 min", "5 min ago", "منذ 5 دقائق"), unread: true  },
    { id: 2, emoji: "⭐", msg: t("Nouveau commentaire 5 étoiles", "New 5-star review", "تقييم جديد 5 نجوم"),     time: t("Il y a 2h", "2h ago", "منذ ساعتين"),    unread: true  },
    { id: 3, emoji: "💰", msg: t("Paiement reçu : 450 DT", "Payment received: 450 DT", "تم استلام دفعة: 450 دينار"),            time: t("Hier", "Yesterday", "أمس"),          unread: false },
  ];
  const unreadCount = notifications.filter((n) => n.unread).length;

  const mobileNavItems = [
    { label: t("Tableau de bord", "Dashboard", "لوحة التحكم"),  icon: LayoutDashboard, path: "/partner/partnerhomepage" },
    { label: t("Mes Propriétés", "My Properties", "عقاراتي"),   icon: Home,            path: "/partner/properties" },
    { label: t("Réservations", "Bookings", "الحجوزات"),     icon: Calendar,        path: "/partner/reservations" },
    { label: t("Statistiques", "Analytics", "الإحصائيات"),     icon: BarChart3,       path: "/partner/analytics" },
    { label: t("Rapports", "Reports", "التقارير"),         icon: FileText,        path: "/partner/reports" },
  ];

  return (
    <>
      <nav className="tl-navbar">
        <div className="tl-navbar__inner">

          {/* ── Logo + badge ── */}
          <div
            className="tl-navbar__logo"
            onClick={() => navigate("/partner/partnerhomepage")}
          >
            <div className="tl-logo-icon">T</div>
            <span className="tl-logo-text">TuniLoc</span>
            <span className="tl-partner-badge">{t("Partenaire", "Partner", "شريك")}</span>
          </div>

          {/* ── Stats bar (desktop) ── */}
          <div className="tl-stats-bar">
            <div className="tl-stats-bar__item">
              <DollarSign className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">{t("Gains ce mois", "Earnings this month", "الأرباح هذا الشهر")}</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
            <div className="tl-stats-bar__div" />
            <div className="tl-stats-bar__item">
              <Star className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">{t("Note moyenne", "Average rating", "متوسط التقييم")}</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
            <div className="tl-stats-bar__div" />
            <div className="tl-stats-bar__item">
              <TrendingUp className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">{t("Réservations", "Bookings", "الحجوزات")}</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
          </div>

          {/* ── Actions droite ── */}
          <div className="tl-navbar__actions">
            <LanguageDropdown onDark className="dashboard-lang-dropdown" />

            <button className="tl-icon-btn" onClick={toggleDarkMode} title={darkMode ? t("Mode clair", "Light mode", "الوضع الفاتح") : t("Mode sombre", "Dark mode", "الوضع الداكن")}>
              {darkMode ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            {/* Quick action: Ajouter un bien */}
            <button
              className="tl-btn-add-property"
              onClick={() => navigate("/partner/listings/create")}
            >
              <PlusCircle size={16} />
              <span>{t("Ajouter un bien", "Add property", "إضافة عقار")}</span>
            </button>

            {/* Notifications */}
            <div className="tl-notif-wrap" ref={notifRef}>
              <button
                className="tl-icon-btn"
                onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
              >
                <Bell size={20} />
                {unreadCount > 0 && <span className="tl-notif-badge">{unreadCount}</span>}
              </button>
              {notifOpen && (
                <div className="tl-dropdown tl-notif-dropdown">
                  <div className="tl-dropdown__header">
                    <span>{t("Notifications", "Notifications", "الإشعارات")}</span>
                    <span className="tl-dropdown__action">{t("Tout lire", "Mark all read", "قراءة الكل")}</span>
                  </div>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`tl-notif-item${n.unread ? " tl-notif-item--unread" : ""}`}
                    >
                      <span className="tl-notif-item__emoji">{n.emoji}</span>
                      <div className="tl-notif-item__body">
                        <p>{n.msg}</p>
                        <span>{n.time}</span>
                      </div>
                      {n.unread && <div className="tl-notif-item__dot" />}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profil */}
            <div className="tl-profile-wrap" ref={profileRef}>
              <button
                className="tl-profile-btn"
                onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
              >
                <div className="tl-avatar tl-avatar--sm">
                  {avatarUrl ? <img src={avatarUrl} alt={getName()} className="tl-avatar__img" /> : initials}
                </div>
                <span className="tl-profile-btn__name">{getName()}</span>
                <ChevronDown
                  size={14}
                  style={{
                    color: "rgba(255,255,255,.85)",
                    transition: "transform .2s",
                    transform: profileOpen ? "rotate(180deg)" : "none",
                  }}
                />
              </button>
              {profileOpen && (
                <div className="tl-dropdown tl-profile-dropdown">
                  <div className="tl-profile-dropdown__head">
                    <div className="tl-avatar tl-avatar--md">
                      {avatarUrl ? <img src={avatarUrl} alt={getName()} className="tl-avatar__img" /> : initials}
                    </div>
                    <div>
                      <p className="tl-profile-dropdown__name">{getName()}</p>
                      <p className="tl-profile-dropdown__email">{getEmail()}</p>
                    </div>
                  </div>
                  <div className="tl-dropdown__divider" />
                  {[
                    { label: t("Mes Propriétés", "My Properties", "عقاراتي"), path: "/partner/properties",  icon: Home     },
                    { label: t("Réservations", "Bookings", "الحجوزات"),   path: "/partner/reservations", icon: Calendar },
                    { label: t("Statistiques", "Analytics", "الإحصائيات"),   path: "/partner/analytics",   icon: BarChart3 },
                    { label: t("Paramètres", "Settings", "الإعدادات"),     path: "/partner/settings",    icon: Settings },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        className="tl-dropdown__item"
                        onClick={() => { navigate(item.path); setProfileOpen(false); }}
                      >
                        <Icon size={17} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <div className="tl-dropdown__divider" />
                  <button
                    className="tl-dropdown__item tl-dropdown__item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Hamburger (mobile) */}
            <button
              className="tl-hamburger"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile overlay menu ── */}
      {mobileOpen && (
        <>
          <div className="tl-mobile-overlay" onClick={() => setMobileOpen(false)} />
          <div className="tl-mobile-menu">
            <div className="tl-mobile-menu__head">
              <div className="tl-avatar tl-avatar--md">
                {avatarUrl ? <img src={avatarUrl} alt={getName()} className="tl-avatar__img" /> : initials}
              </div>
              <div>
                <p className="tl-mobile-menu__name">{getName()}</p>
                <p className="tl-mobile-menu__email">{getEmail()}</p>
              </div>
            </div>
            <div className="tl-mobile-menu__body">
              {/* Quick action mobile */}
              <button
                className="tl-mobile-menu__add-btn"
                onClick={() => { navigate("/partner/listings/create"); setMobileOpen(false); }}
              >
                <PlusCircle size={18} />
                <span>{t("Ajouter un bien", "Add property", "إضافة عقار")}</span>
              </button>

              {mobileNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    className={`tl-mobile-menu__item${active ? " tl-mobile-menu__item--active" : ""}`}
                    onClick={() => { navigate(item.path); setMobileOpen(false); }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {active && <span className="tl-mobile-menu__active-dot" />}
                  </button>
                );
              })}
              <div className="tl-mobile-menu__divider" />
              <button
                className={`tl-mobile-menu__item${isActive("/partner/settings") ? " tl-mobile-menu__item--active" : ""}`}
                onClick={() => { navigate("/partner/settings"); setMobileOpen(false); }}
              >
                <Settings size={18} />
                <span>{t("Paramètres", "Settings", "الإعدادات")}</span>
              </button>
              <button className="tl-mobile-menu__item" onClick={toggleDarkMode}>
                <span>
                  {darkMode ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                      <circle cx="12" cy="12" r="5" />
                      <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  )}
                </span>
                <span>{darkMode ? t("Mode clair", "Light mode", "الوضع الفاتح") : t("Mode sombre", "Dark mode", "الوضع الداكن")}</span>
              </button>
              <div className="tl-mobile-menu__lang">
                <LanguageDropdown className="dashboard-lang-dropdown" />
              </div>
              <button className="tl-mobile-menu__logout" onClick={handleLogout}>
                <LogOut size={18} />
                <span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default PartnerNavbar;