import React, { useRef, useState, useEffect, useContext } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { Authcontext } from "../../authentication/Auth";
import LanguageDropdown from "../../common/LanguageDropdown";
import { useTheme } from "../../common/ThemeContext";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, readStoredUser, resolveAvatarUrl } from "../../common/profileUtils";


import "../../../css/ClientInterface/ClientNavbar.css";

const ClientNavbar = ({ darkMode, toggleDarkMode }) => {
  const theme = useTheme();
  const { t } = useLanguage();
  const isDarkMode = typeof darkMode === "boolean" ? darkMode : theme.darkMode;
  const handleToggleDarkMode = typeof toggleDarkMode === "function" ? toggleDarkMode : theme.toggleDarkMode;

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user: authUser, logout } = useContext(Authcontext);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const storedUser = readStoredUser();
  const user = authUser || storedUser || {};
  const userName = user.name || "Utilisateur";
  const rawEmail = user.email || "";
  const isFacebookPlaceholder = rawEmail.includes("@facebook.placeholder");
  const userEmail = isFacebookPlaceholder ? t("Connecte via Facebook", "Connected via Facebook", "متصل عبر فيسبوك") : rawEmail;
  const avatarUrl = resolveAvatarUrl(user);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) setSearchParams({ search: searchQuery });
    else setSearchParams({});
  }, [searchQuery]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (location.pathname !== "/client/clienthomepage" && e.target.value.trim()) {
      navigate("/client/clienthomepage");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      logout();
      navigate("/auth/signin");
    }
  };

  const NOTIFS = [
    { emoji: "✅", text: t("Réservation confirmée — Villa Azur Hammamet", "Booking confirmed — Villa Azur Hammamet", "تم تاكيد الحجز — فيلا آزور الحمامات"), time: t("Il y a 2h", "2h ago", "منذ ساعتين"), unread: true },
    { emoji: "💳", text: t("Paiement confirmé — 1 200 DT", "Payment confirmed — 1,200 DT", "تم تاكيد الدفع — 1200 دينار"), time: t("Hier", "Yesterday", "أمس"), unread: true },
    { emoji: "🏷️", text: t("Offre spéciale : -20 % sur les villas à Djerba", "Special offer: -20% on villas in Djerba", "عرض خاص: خصم 20٪ على فلل جربة"), time: t("Il y a 2j", "2 days ago", "منذ يومين"), unread: false },
  ];

  const SearchBar = ({ mobile }) => (
    <div className={`tl-search${mobile ? " tl-search--mobile" : ""}`}>
      <svg className="tl-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        type="text"
        className="tl-search__input"
        placeholder={mobile ? t("Rechercher...", "Search...", "ابحث...") : t("Rechercher par titre, type, localisation, prix...", "Search by title, type, location, price...", "ابحث حسب العنوان والنوع والموقع والسعر...")}
        value={searchQuery}
        onChange={handleSearchChange}
      />
      {!mobile && <button className="tl-search__btn" onClick={() => navigate("/client/clienthomepage")}>{t("Rechercher", "Search", "بحث")}</button>}
    </div>
  );

  return (
    <>
      <nav className="tl-navbar">
        {/* ── Ligne principale ── */}
        <div className="tl-navbar__inner">

          {/* Logo */}
          <div className="tl-navbar__logo" onClick={() => navigate("/client/clienthomepage")}>
            <div className="tl-logo-icon">T</div>
            <span className="tl-logo-text">TuniLoc</span>
          </div>

          {/* Barre de recherche desktop */}
          <div className="tl-navbar__search">
            <SearchBar />
          </div>

          {/* Actions droite */}
          <div className="tl-navbar__actions">
            <LanguageDropdown onDark className="dashboard-lang-dropdown" />

            {/* Devenir Partenaire */}
            <button className="tl-btn-partner" onClick={() => navigate("/client/partner-request")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="2" y="7" width="20" height="14" rx="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              <span>{t("Devenir Partenaire", "Become a Partner", "كن شريكا")}</span>
            </button>

            {/* Dark mode */}
            <button className="tl-icon-btn" onClick={handleToggleDarkMode} title={isDarkMode ? t("Mode clair", "Light mode", "الوضع الفاتح") : t("Mode sombre", "Dark mode", "الوضع الداكن") }>
              {isDarkMode ? (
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

            {/* Notifications */}
            <div className="tl-notif-wrap" ref={notifRef}>
              <button className="tl-icon-btn" onClick={() => setNotifOpen(!notifOpen)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className="tl-notif-badge">3</span>
              </button>

              {notifOpen && (
                <div className="tl-dropdown tl-notif-dropdown">
                  <div className="tl-dropdown__header">
                    <span>{t("Notifications", "Notifications", "الإشعارات")}</span>
                    <button className="tl-dropdown__action">{t("Tout marquer lu", "Mark all as read", "تحديد الكل كمقروء")}</button>
                  </div>
                  {NOTIFS.map((n, i) => (
                    <div key={i} className={`tl-notif-item${n.unread ? " tl-notif-item--unread" : ""}`}>
                      <span className="tl-notif-item__emoji">{n.emoji}</span>
                      <div className="tl-notif-item__body">
                        <p>{n.text}</p>
                        <span>{n.time}</span>
                      </div>
                      {n.unread && <span className="tl-notif-item__dot" />}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profil */}
            <div className="tl-profile-wrap" ref={profileRef}>
              <button className="tl-profile-btn" onClick={() => setIsProfileOpen(!isProfileOpen)}>
                <div className="tl-avatar tl-avatar--sm">
                  {avatarUrl ? <img src={avatarUrl} alt={userName} className="tl-avatar__img" /> : getInitials(userName)}
                </div>
                <span className="tl-profile-btn__name">{userName.split(" ")[0] || "Moi"}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12"
                  style={{ color: "rgba(255,255,255,.85)", transition: "transform .2s", transform: isProfileOpen ? "rotate(180deg)" : "none" }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isProfileOpen && (
                <div className="tl-dropdown tl-profile-dropdown">
                  <div className="tl-profile-dropdown__head">
                    <div className="tl-avatar tl-avatar--lg">
                      {avatarUrl ? <img src={avatarUrl} alt={userName} className="tl-avatar__img" /> : getInitials(userName)}
                    </div>
                    <div>
                      <p className="tl-profile-dropdown__name">{userName}</p>
                      <p className="tl-profile-dropdown__email">{userEmail}</p>
                    </div>
                  </div>
                  <div className="tl-dropdown__divider" />
                  {[
                    { label: t("Mes réservations", "My bookings", "حجوزاتي"), path: "/client/reservations", icon: "📅" },
                    { label: t("Mes favoris", "My favorites", "مفضلتي"),       path: "/client/favoris",       icon: "❤️" },
                    { label: t("Paramètres", "Settings", "الإعدادات"),         path: "/client/settings",      icon: "⚙️" },
                  ].map((item) => (
                    <button key={item.path} className="tl-dropdown__item"
                      onClick={() => { navigate(item.path); setIsProfileOpen(false); }}>
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                  <div className="tl-dropdown__divider" />
                  <button className="tl-dropdown__item tl-dropdown__item--danger" onClick={handleLogout}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Hamburger mobile */}
          <button className="tl-hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
                <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {/* Recherche mobile sous la navbar */}
        <div className="tl-navbar__mobile-search">
          <SearchBar mobile />
        </div>
      </nav>

      {/* ── Menu mobile overlay ── */}
      {isMobileMenuOpen && (
        <div className="tl-mobile-overlay" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="tl-mobile-menu" onClick={(e) => e.stopPropagation()}>
            <div className="tl-mobile-menu__head">
              <div className="tl-avatar tl-avatar--xl">
                {avatarUrl ? <img src={avatarUrl} alt={userName} className="tl-avatar__img" /> : getInitials(userName)}
              </div>
              <div>
                <p className="tl-mobile-menu__name">{userName}</p>
                <p className="tl-mobile-menu__email">{userEmail}</p>
              </div>
            </div>
            <div className="tl-mobile-menu__body">
              <button className="tl-mobile-menu__partner"
                onClick={() => { navigate("/client/partner-request"); setIsMobileMenuOpen(false); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                {t("Devenir Partenaire", "Become a Partner", "كن شريكا")}
              </button>
              {[
                { label: t("Hébergements", "Listings", "العقارات"),  path: "/client/clienthomepage" },
                { label: t("Réservations", "Bookings", "الحجوزات"),  path: "/client/reservations" },
                { label: t("Favoris", "Favorites", "المفضلة"),       path: "/client/favoris" },
                { label: t("Paramètres", "Settings", "الإعدادات"),    path: "/client/settings" },
              ].map((item) => (
                <button key={item.path} className="tl-mobile-menu__item"
                  onClick={() => { navigate(item.path); setIsMobileMenuOpen(false); }}>
                  {item.label}
                </button>
              ))}
              <div className="tl-mobile-menu__divider" />
              <button className="tl-mobile-menu__item" onClick={handleToggleDarkMode}>
                {isDarkMode ? t("☀️  Mode Clair", "☀️  Light Mode", "☀️  الوضع الفاتح") : t("🌙  Mode Sombre", "🌙  Dark Mode", "🌙  الوضع الداكن")}
              </button>
              <div className="tl-mobile-menu__lang">
                <LanguageDropdown className="dashboard-lang-dropdown" />
              </div>
              <button className="tl-mobile-menu__logout" onClick={handleLogout}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                {t("Déconnexion", "Sign out", "تسجيل الخروج")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ClientNavbar;