import React, { useState, useContext, useEffect, useRef } from "react";
import {
  LogOut, Menu, X, PlusCircle, ChevronDown,
  LayoutDashboard, Home, Calendar, Settings,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../../../authentication/Auth";
import LanguageDropdown from "../../../common/Language/LanguageDropdown";
import { useLanguage } from "../../../common/Language/LanguageContext";
import { getInitials, resolveAvatarUrl } from "../../../common/Avatar/profileUtils";
import NotificationBell from "../../../common/notifications/NotificationBell";
import logo from "../../../../assets/logo.png";
import "./PartnerNavbar.css";

const PartnerNavbar = () => {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user, logout } = useContext(Authcontext);
  const { t } = useLanguage();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const profileRef = useRef(null);

  const getName  = () => (user?.name || user?.username || "Partenaire").split(" ")[0];
  const getEmail = () => user?.email || "";
  const avatarUrl = resolveAvatarUrl(user);
  const initials  = getInitials(user?.name || user?.username || "P", "P");

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const handleLogout = () => { logout(); navigate("/auth/signin"); };

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const mobileNavItems = [
    { label: t("Tableau de bord", "Dashboard", "لوحة التحكم"), icon: LayoutDashboard, path: "/partner/partnerhomepage" },
    { label: t("Mes Propriétés", "My Properties", "عقاراتي"),  icon: Home,            path: "/partner/properties" },
    { label: t("Réservations",  "Bookings",     "الحجوزات"),   icon: Calendar,        path: "/partner/reservations" },
    { label: t("Paramètres",    "Settings",     "الإعدادات"),  icon: Settings,        path: "/partner/settings" },
  ];

  return (
    <>
      <nav className="tl-navbar pn-navbar">
        <div className="tl-navbar__inner">

          {/* ── Logo ── */}
          <div className="tl-navbar__logo pn-logo" onClick={() => navigate("/partner/partnerhomepage")}>
            <img src={logo} alt="TuniLoc" className="tl-logo-img" />
            <div className="pn-logo-text-wrap">
              <span className="pn-partner-chip">{t("Partenaire", "Partner", "شريك")}</span>
            </div>
          </div>

          {/* ── Spacer ── */}
          <div style={{ flex: 1 }} />

          {/* ── Actions droite ── */}
          <div className="tl-navbar__actions">
            <LanguageDropdown className="dashboard-lang-dropdown" />

            {/* Add property CTA */}
            <button className="pn-cta-btn" onClick={() => navigate("/partner/listings/create")}>
              <PlusCircle size={15} />
              <span>{t("Ajouter", "Add property", "إضافة")}</span>
            </button>

            {/* Notification bell — prominent */}
            <div className="pn-notif-wrap">
              <NotificationBell />
            </div>

            {/* Profile dropdown */}
            <div className="tl-profile-wrap" ref={profileRef}>
              <button className="tl-profile-btn pn-profile-btn"
                onClick={() => setProfileOpen((v) => !v)}>
                <div className="tl-avatar tl-avatar--sm pn-avatar">
                  {avatarUrl
                    ? <img src={avatarUrl} alt={getName()} className="tl-avatar__img" />
                    : <span>{initials}</span>}
                </div>
                <span className="tl-profile-btn__name">{getName()}</span>
                <ChevronDown size={13} style={{ color: "rgba(255,255,255,.75)", transition: "transform .2s", transform: profileOpen ? "rotate(180deg)" : "none" }} />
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
                    { label: t("Mes Propriétés", "My Properties", "عقاراتي"), path: "/partner/properties",  icon: Home },
                    { label: t("Réservations",  "Bookings",      "الحجوزات"), path: "/partner/reservations", icon: Calendar },
                    { label: t("Paramètres",    "Settings",      "الإعدادات"),path: "/partner/settings",    icon: Settings },
                  ].map(({ label, path, icon: Icon }) => (
                    <button key={path} className="tl-dropdown__item"
                      onClick={() => { navigate(path); setProfileOpen(false); }}>
                      <Icon size={16} /><span>{label}</span>
                    </button>
                  ))}
                  <div className="tl-dropdown__divider" />
                  <button className="tl-dropdown__item tl-dropdown__item--danger" onClick={handleLogout}>
                    <LogOut size={16} /><span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Hamburger */}
            <button className="tl-hamburger" onClick={() => setMobileOpen((v) => !v)}>
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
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
              <button className="tl-mobile-menu__add-btn"
                onClick={() => { navigate("/partner/listings/create"); setMobileOpen(false); }}>
                <PlusCircle size={18} />
                <span>{t("Ajouter un bien", "Add property", "إضافة عقار")}</span>
              </button>
              {mobileNavItems.map(({ label, path, icon: Icon }) => {
                const active = isActive(path);
                return (
                  <button key={path}
                    className={`tl-mobile-menu__item${active ? " tl-mobile-menu__item--active" : ""}`}
                    onClick={() => { navigate(path); setMobileOpen(false); }}>
                    <Icon size={18} /><span>{label}</span>
                    {active && <span className="tl-mobile-menu__active-dot" />}
                  </button>
                );
              })}
              <div className="tl-mobile-menu__divider" />
              <div className="tl-mobile-menu__lang">
                <LanguageDropdown className="dashboard-lang-dropdown" />
              </div>
              <button className="tl-mobile-menu__logout" onClick={handleLogout}>
                <LogOut size={18} /><span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default PartnerNavbar;