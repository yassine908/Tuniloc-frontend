import React, { useState, useContext, useEffect, useRef } from "react";
import { Bell, DollarSign, Star, Settings, LogOut, Menu, X, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Authcontext } from "../authentication/Auth";
import "../../css/ClientInterface/ClientNavbar.css";
import "../../css/ClientInterface/PartnerNavbar.css";


const PartnerNavbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(Authcontext);
  const [notifOpen, setNotifOpen]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  const getName    = () => (user?.name || user?.username || "Partenaire").split(" ")[0];
  const getInitials = () => (user?.name || user?.username || "P").slice(0, 2).toUpperCase();
  const getEmail   = () => user?.email || "";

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
    { id: 1, emoji: "📅", msg: "Nouvelle réservation reçue",       time: "Il y a 5 min", unread: true  },
    { id: 2, emoji: "⭐", msg: "Nouveau commentaire 5 étoiles",     time: "Il y a 2h",    unread: true  },
    { id: 3, emoji: "💰", msg: "Paiement reçu : 450 DT",            time: "Hier",          unread: false },
  ];
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <>
      <nav className="tl-navbar">
        <div className="tl-navbar__inner">

          {/* ── Logo + badge ── */}
          <div
            className="tl-navbar__logo"
            onClick={() => navigate("/partner/partnerhomepage")}
          >
            <div className="tl-logo-icon">🏠</div>
            <span className="tl-logo-text">TuniLoc</span>
            <span className="tl-partner-badge">Partenaire</span>
          </div>

          {/* ── Stats bar (desktop) ── */}
          <div className="tl-stats-bar">
            <div className="tl-stats-bar__item">
              <DollarSign className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">Gains ce mois</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
            <div className="tl-stats-bar__div" />
            <div className="tl-stats-bar__item">
              <Star className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">Note moyenne</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
            <div className="tl-stats-bar__div" />
            <div className="tl-stats-bar__item">
              <TrendingUp className="tl-stats-bar__icon" size={15} />
              <div className="tl-stats-bar__content">
                <span className="tl-stats-bar__label">Réservations</span>
                <span className="tl-stats-bar__value">—</span>
              </div>
            </div>
          </div>

          {/* ── Actions droite ── */}
          <div className="tl-navbar__actions">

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
                    <span>Notifications</span>
                    <span className="tl-dropdown__action">Tout lire</span>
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
                <div className="tl-avatar tl-avatar--sm">{getInitials()}</div>
                <span className="tl-profile-btn__name">{getName()}</span>
              </button>
              {profileOpen && (
                <div className="tl-dropdown tl-profile-dropdown">
                  <div className="tl-profile-dropdown__head">
                    <div className="tl-avatar tl-avatar--md">{getInitials()}</div>
                    <div>
                      <p className="tl-profile-dropdown__name">{getName()}</p>
                      <p className="tl-profile-dropdown__email">{getEmail()}</p>
                    </div>
                  </div>
                  <div className="tl-dropdown__divider" />
                  <button
                    className="tl-dropdown__item"
                    onClick={() => { navigate("/Partner/settings"); setProfileOpen(false); }}
                  >
                    <Settings size={17} />
                    <span>Paramètres</span>
                  </button>
                  <div className="tl-dropdown__divider" />
                  <button
                    className="tl-dropdown__item tl-dropdown__item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>Déconnexion</span>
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
              <div className="tl-avatar tl-avatar--md">{getInitials()}</div>
              <div>
                <p className="tl-mobile-menu__name">{getName()}</p>
                <p className="tl-mobile-menu__email">{getEmail()}</p>
              </div>
            </div>
            <div className="tl-mobile-menu__body">
              <button
                className="tl-mobile-menu__item"
                onClick={() => { navigate("/partner/partnerhomepage"); setMobileOpen(false); }}
              >
                <span>🏠</span><span>Tableau de bord</span>
              </button>
              <button
                className="tl-mobile-menu__item"
                onClick={() => { navigate("/partner/properties"); setMobileOpen(false); }}
              >
                <span>🏢</span><span>Mes Propriétés</span>
              </button>
              <button
                className="tl-mobile-menu__item"
                onClick={() => { navigate("/partner/reservations"); setMobileOpen(false); }}
              >
                <span>📅</span><span>Réservations</span>
              </button>
              <div className="tl-mobile-menu__divider" />
              <button
                className="tl-mobile-menu__item"
                onClick={() => { navigate("/Partner/settings"); setMobileOpen(false); }}
              >
                <span>⚙️</span><span>Paramètres</span>
              </button>
              <button className="tl-mobile-menu__logout" onClick={handleLogout}>
                <LogOut size={18} />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default PartnerNavbar;