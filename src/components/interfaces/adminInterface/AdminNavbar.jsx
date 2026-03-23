import React, { useState, useContext, useEffect } from "react";
import { Search, User, Settings, LogOut, Menu, X, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Authcontext } from "../../authentication/Auth";
import LanguageDropdown from "../../common/LanguageDropdown";
import { useTheme } from "../../common/ThemeContext";
import { useLanguage } from "../../common/LanguageContext";
import { getInitials, readStoredUser, resolveAvatarUrl } from "../../common/profileUtils";

const AdminNavbar = ({ onSearchChange, searchQuery = "" }) => {
  const navigate = useNavigate();
  const { user, logout } = useContext(Authcontext);
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const storedUser = readStoredUser();
  const currentUser = user || storedUser || {};
  const displayName = currentUser.name || "Admin User";
  const displayEmail = currentUser.email || "admin@tuniloc.com";
  const displayRole = currentUser.role || "Admin";
  const avatarUrl = resolveAvatarUrl(currentUser);
  const showAvatarImage = Boolean(avatarUrl) && !avatarLoadFailed;
  const initials = getInitials(displayName, "AD");

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [avatarUrl]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const handleSearchClear = () => {
    if (onSearchChange) {
      onSearchChange("");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      navigate("/auth/signin");
      logout();
    }
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <div style={styles.content}>
          {/* Logo avec effet de dégradé */}
          <div style={styles.logo}>
            <div style={styles.logoIcon}>TL</div>
            <span style={styles.logoText}>TuniLoc</span>
            <span style={styles.logoBadge}>Admin</span>
          </div>

          {/* Search Bar - Desktop avec effet glassmorphism */}
          <div style={styles.searchDesktop} className="search-desktop">
            <div style={styles.searchContainer}>
              <Search style={styles.searchIcon} />
              <input
                type="text"
                placeholder={t("Rechercher par nom, localisation, type...", "Search by name, location, type...", "ابحث بالاسم أو الموقع أو النوع...")}
                value={searchQuery}
                onChange={handleSearchChange}
                style={styles.searchInput}
              />
              {searchQuery && (
                <button
                  onClick={handleSearchClear}
                  style={styles.clearButton}
                  className="clear-btn"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Navigation Items - Desktop */}
          <div style={styles.navItemsDesktop} className="nav-items-desktop">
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

            {/* Notifications */}
            <button style={styles.iconButton} className="icon-btn">
              <Bell size={20} />
              <span style={styles.notificationBadge}>3</span>
            </button>

            {/* Profil avec dropdown amélioré */}
            <div style={styles.profileDropdown}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={styles.profileButton}
                className="profile-btn"
              >
                <div style={styles.profileAvatar}>
                  {showAvatarImage ? <img src={avatarUrl} alt={displayName} style={styles.avatarImage} onError={() => setAvatarLoadFailed(true)} /> : <span>{initials}</span>}
                </div>
                <div style={styles.profileInfo}>
                  <span style={styles.profileName}>{displayName}</span>
                  <span style={styles.profileRole}>{displayRole}</span>
                </div>
              </button>

              {/* Dropdown Menu avec animation */}
              {isProfileOpen && (
                <>
                  <div
                    style={styles.dropdownOverlay}
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div style={styles.dropdownMenu} className="dropdown-animate">
                    <div style={styles.dropdownHeader}>
                      <div style={styles.dropdownAvatar}>
                        {showAvatarImage ? <img src={avatarUrl} alt={displayName} style={styles.avatarImage} onError={() => setAvatarLoadFailed(true)} /> : initials}
                      </div>
                      <div>
                        <p style={styles.userName}>{displayName}</p>
                        <p style={styles.userEmail}>{displayEmail}</p>
                      </div>
                    </div>

                    <div style={styles.dropdownDivider}></div>

                    <button
                      style={styles.dropdownItem}
                      className="dropdown-item"
                      onClick={() => navigate("/admin/settings")}
                    >
                      <Settings size={18} />
                      <span>{t("Paramètres", "Settings", "الإعدادات")}</span>
                    </button>

                    <div style={styles.dropdownDivider}></div>

                    <button
                      style={styles.dropdownItemLogout}
                      className="dropdown-item-logout"
                      onClick={handleLogout}
                    >
                      <LogOut size={18} />
                      <span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={styles.mobileMenuButton}
            className="mobile-menu-button"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Search */}
        <div style={styles.searchMobile} className="search-mobile">
          <div style={styles.searchContainer}>
            <Search style={styles.searchIcon} />
            <input
              type="text"
              placeholder={t("Rechercher...", "Search...", "ابحث...")}
              value={searchQuery}
              onChange={handleSearchChange}
              style={styles.searchInput}
            />
            {searchQuery && (
              <button onClick={handleSearchClear} style={styles.clearButton}>
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu amélioré */}
      {isMobileMenuOpen && (
        <>
          <div
            style={styles.mobileMenuOverlay}
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div style={styles.mobileMenu} className="mobile-menu-animate">
            <div style={styles.mobileMenuContent}>
              <div style={styles.mobileProfile}>
                <div style={styles.mobileAvatar}>
                  {showAvatarImage ? <img src={avatarUrl} alt={displayName} style={styles.avatarImage} onError={() => setAvatarLoadFailed(true)} /> : initials}
                </div>
                <div>
                  <p style={styles.mobileName}>{displayName}</p>
                  <p style={styles.mobileEmail}>{displayEmail}</p>
                </div>
              </div>

              <div style={styles.mobileDivider}></div>

              <button style={styles.mobileMenuItem} className="mobile-item">
                <Bell size={20} />
                <span>{t("Notifications", "Notifications", "الإشعارات")}</span>
                <span style={styles.mobileBadge}>3</span>
              </button>

              <div style={{ padding: "0.75rem 1rem" }}>
                <LanguageDropdown onDark className="dashboard-lang-dropdown" />
              </div>

              <button style={styles.mobileMenuItem} className="mobile-item" onClick={toggleDarkMode}>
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

              <button style={styles.mobileMenuItem} className="mobile-item">
                <Settings size={20} />
                <span>{t("Paramètres", "Settings", "الإعدادات")}</span>
              </button>

              <div style={styles.mobileDivider}></div>

              <button
                style={styles.mobileMenuItemLogout}
                className="mobile-item-logout"
                onClick={handleLogout}
              >
                <LogOut size={20} />
                <span>{t("Déconnexion", "Sign out", "تسجيل الخروج")}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </nav>
  );
};

const styles = {
  navbar: {
    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
    boxShadow: "0 8px 32px rgba(29, 78, 216, 0.25)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    backdropFilter: "blur(10px)",
  },
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "0 1.5rem",
  },
  content: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "80px",
    gap: "2rem",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    cursor: "pointer",
  },
  logoIcon: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "1rem",
    color: "#1d4ed8",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  },
  logoText: {
    fontSize: "1.5rem",
    fontWeight: "800",
    color: "white",
    letterSpacing: "-0.5px",
  },
  logoBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    color: "white",
    padding: "0.25rem 0.625rem",
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  searchDesktop: {
    flex: 1,
    maxWidth: "600px",
  },
  searchMobile: {
    display: "none",
    paddingBottom: "1rem",
  },
  searchContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    borderRadius: "14px",
    padding: "0.75rem 1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
  },
  searchIcon: {
    color: "rgba(255, 255, 255, 0.9)",
    flexShrink: 0,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
    outline: "none",
    color: "white",
    fontSize: "0.9375rem",
    border: "none",
    fontWeight: "500",
  },
  clearButton: {
    background: "rgba(255, 255, 255, 0.25)",
    border: "none",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: "0.375rem",
    borderRadius: "8px",
    transition: "all 0.2s",
    flexShrink: 0,
  },
  navItemsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  iconButton: {
    position: "relative",
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    color: "white",
    cursor: "pointer",
    padding: "0.625rem",
    borderRadius: "12px",
    transition: "all 0.3s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationBadge: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "0.625rem",
    fontWeight: "700",
    padding: "0.125rem 0.375rem",
    borderRadius: "10px",
    border: "2px solid #1d4ed8",
  },
  profileDropdown: {
    position: "relative",
  },
  profileButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.5rem 0.875rem",
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    borderRadius: "14px",
    cursor: "pointer",
    transition: "all 0.3s",
  },
  profileAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #fff 0%, #f0f0f0 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "0.875rem",
    color: "#1d4ed8",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
  },
  profileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  profileName: {
    color: "white",
    fontSize: "0.875rem",
    fontWeight: "600",
    lineHeight: "1.2",
  },
  profileRole: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: "0.75rem",
    fontWeight: "500",
  },
  dropdownOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 998,
  },
  dropdownMenu: {
    position: "absolute",
    right: 0,
    top: "calc(100% + 12px)",
    width: "280px",
    backgroundColor: "white",
    borderRadius: "16px",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
    padding: "0.5rem",
    zIndex: 999,
    border: "1px solid rgba(0, 0, 0, 0.05)",
  },
  dropdownHeader: {
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "1rem",
    backgroundColor: "#f9fafb",
    borderRadius: "12px",
    marginBottom: "0.5rem",
  },
  dropdownAvatar: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "1rem",
    color: "white",
    flexShrink: 0,
  },
  userName: {
    fontSize: "0.9375rem",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
    lineHeight: "1.3",
  },
  userEmail: {
    fontSize: "0.8125rem",
    color: "#6b7280",
    margin: "0.25rem 0 0 0",
  },
  dropdownItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "0.875rem 1rem",
    color: "#374151",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    fontSize: "0.9375rem",
    fontWeight: "500",
    borderRadius: "10px",
  },
  dropdownDivider: {
    height: "1px",
    backgroundColor: "#e5e7eb",
    margin: "0.5rem 0",
  },
  dropdownItemLogout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.875rem",
    padding: "0.875rem 1rem",
    color: "#dc2626",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    fontSize: "0.9375rem",
    fontWeight: "600",
    borderRadius: "10px",
  },
  mobileMenuButton: {
    display: "none",
    color: "white",
    padding: "0.625rem",
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
  },
  mobileMenuOverlay: {
    position: "fixed",
    top: "72px",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    zIndex: 998,
    backdropFilter: "blur(4px)",
  },
  mobileMenu: {
    position: "relative",
    backgroundColor: "white",
    zIndex: 999,
    borderBottomLeftRadius: "20px",
    borderBottomRightRadius: "20px",
    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.15)",
  },
  mobileMenuContent: {
    padding: "1rem",
  },
  mobileProfile: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "1rem",
    backgroundColor: "#f9fafb",
    borderRadius: "14px",
    marginBottom: "1rem",
  },
  mobileAvatar: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "1rem",
    color: "white",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "inherit",
  },
  mobileName: {
    fontSize: "1rem",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
  },
  mobileEmail: {
    fontSize: "0.875rem",
    color: "#6b7280",
    margin: "0.25rem 0 0 0",
  },
  mobileDivider: {
    height: "1px",
    backgroundColor: "#e5e7eb",
    margin: "0.75rem 0",
  },
  mobileMenuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "1rem",
    color: "#374151",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    fontWeight: "500",
    borderRadius: "12px",
    transition: "all 0.2s",
    position: "relative",
  },
  mobileBadge: {
    marginLeft: "auto",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "0.75rem",
    fontWeight: "700",
    padding: "0.25rem 0.5rem",
    borderRadius: "8px",
  },
  mobileMenuItemLogout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "1rem",
    color: "#dc2626",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    fontWeight: "600",
    borderRadius: "12px",
    transition: "all 0.2s",
  },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  input::placeholder {
    color: rgba(255, 255, 255, 0.7);
    font-weight: 400;
  }

  .search-desktop:hover .search-container,
  .search-mobile:hover .search-container {
    backgroundColor: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.35);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }

  .clear-btn:hover {
    background: rgba(255, 255, 255, 0.35) !important;
    transform: scale(1.05);
  }

  .icon-btn:hover {
    background: rgba(255, 255, 255, 0.25) !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .profile-btn:hover {
    background: rgba(255, 255, 255, 0.25) !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .dropdown-item:hover {
    background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
    transform: translateX(4px);
  }

  .dropdown-item-logout:hover {
    background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%) !important;
    transform: translateX(4px);
  }

  .mobile-item:hover {
    background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
  }

  .mobile-item-logout:hover {
    background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%) !important;
  }

  @keyframes dropdown-in {
    from {
      opacity: 0;
      transform: translateY(-10px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes mobile-menu-in {
    from {
      opacity: 0;
      transform: translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .dropdown-animate {
    animation: dropdown-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .mobile-menu-animate {
    animation: mobile-menu-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  @media (max-width: 1023px) {
    .nav-items-desktop {
      display: none !important;
    }
    .search-desktop {
      display: none !important;
    }
    .search-mobile {
      display: block !important;
    }
    .mobile-menu-button {
      display: flex !important;
    }
  }
`;
document.head.appendChild(styleSheet);

export default AdminNavbar;
