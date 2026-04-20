import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Authcontext } from "../../authentication/Auth";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, readStoredUser, resolveAvatarUrl } from "../../common/profileUtils";
import "../../../css/ClientInterface/Clientsidebar.css";

const ClientSidebar = ({ darkMode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authUser, logout } = useContext(Authcontext);
  const { t } = useLanguage();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const storedUser = readStoredUser();
  const user = authUser || storedUser || {};
  const userName = user.name || t("Utilisateur", "User", "مستخدم");
  const userRole = user.role || t("Client", "Client", "عميل");
  const avatarUrl = resolveAvatarUrl(user);

  const handleLogout = () => {
    if (window.confirm(t("Etes-vous sur de vouloir vous deconnecter ?", "Are you sure you want to sign out?", "هل انت متاكد من تسجيل الخروج؟"))) {
      logout();
      navigate("/");
    }
  };

  const isActive = (path) => location.pathname === path;

  const navGroups = [
    {
      label: t("Menu", "Menu", "القائمة"),
      items: [
        {
          path: "/client/clienthomepage",
          label: t("Hebergements", "Listings", "العقارات"),
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
          ),
        },
        {
          path: "/client/reservations",
          label: t("Reservations", "Bookings", "الحجوزات"),
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          ),
          badge: 2
        },
        {
          path: "/client/favoris",
          label: t("Favoris", "Favorites", "المفضلة"),
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          ),
        },
        {
          path: "/client/messages",
          label: t("Messages", "Messages", "الرسائل"),
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          ),
        },
      ],
    },
    {
      label: t("Compte", "Account", "الحساب"),
      items: [
        {
          path: "/client/settings",
          label: t("Parametres", "Settings", "الاعدادات"),
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          ),
        },
      ],
    },
  ];

  return (
    <aside className={`tl-sidebar${isCollapsed ? " tl-sidebar--collapsed" : ""}${darkMode ? " tl-dark" : ""}`}>
      {/* Toggle collapse */}
      <button className="tl-sidebar__toggle" onClick={() => setIsCollapsed(!isCollapsed)} title={isCollapsed ? t("Deplier", "Expand", "توسيع") : t("Reduire", "Collapse", "تصغير") }>
        {isCollapsed ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="13" height="13">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        )}
      </button>

      {/* Logo */}
      <div className="tl-sidebar__logo" onClick={() => navigate("/client/clienthomepage")}>
        <div className="tl-sidebar__logo-icon">T</div>
        {!isCollapsed && <span className="tl-sidebar__logo-text">TuniLoc</span>}
      </div>

      {/* Navigation */}
      <nav className="tl-sidebar__nav">
        {navGroups.map((group) => (
          <div key={group.label} className="tl-sidebar__group">
            {!isCollapsed && <p className="tl-sidebar__group-label">{group.label}</p>}
            {group.items.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  className={`tl-sidebar__item${active ? " tl-sidebar__item--active" : ""}`}
                  onClick={() => navigate(item.path)}
                  title={isCollapsed ? item.label : ""}
                >
                  <span className={`tl-sidebar__item-icon${active ? " tl-sidebar__item-icon--active" : ""}`}>
                    {item.icon}
                  </span>
                  {!isCollapsed && (
                    <>
                      <span className="tl-sidebar__item-label">{item.label}</span>
                      {item.badge ? (
                        <span
                          className="tl-badge"
                          style={{ background: "var(--c-blue-bg)", color: "var(--c-blue)", fontSize: ".63rem", padding: ".15rem .6rem", borderRadius: "10px" }}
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

      {/* Footer */}
      <div className="tl-sidebar__footer">
        {!isCollapsed && (
          <div className="tl-sidebar__promo" onClick={() => navigate("/client/partner-request")}>
            <p className="tl-sidebar__promo-title">🚀 {t("Devenir partenaire", "Become partner", "كن شريكا")}</p>
            <p className="tl-sidebar__promo-sub">{t("Mettez votre logement en location sur TuniLoc", "List your property on TuniLoc", "اعرض عقارك للايجار على تونيلوك")}</p>
            <span className="tl-sidebar__promo-link">{t("En savoir plus", "Learn more", "اعرف المزيد")} →</span>
          </div>
        )}

        <div className="tl-sidebar__user">
          <div className="tl-avatar tl-avatar--md">
            {avatarUrl ? <img src={avatarUrl} alt={userName} className="tl-avatar__img" /> : getInitials(userName)}
          </div>
          {!isCollapsed && (
            <div className="tl-sidebar__user-info">
              <p className="tl-sidebar__user-name">{userName}</p>
              <p className="tl-sidebar__user-role">{userRole}</p>
            </div>
          )}
          {!isCollapsed && (
            <button className="tl-sidebar__logout" onClick={handleLogout} title={t("Deconnexion", "Sign out", "تسجيل الخروج")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default ClientSidebar;
