import React, { useState, useContext } from "react";
import { Search, Bell, DollarSign, Star, User, Settings, LogOut, Menu, X, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Authcontext } from "../authentication/Auth";


const PartnerNavbar = () => {
  const navigate = useNavigate();
  const { logout } = useContext(Authcontext);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Mock notifications
  const notifications = [
    { id: 1, type: "booking", message: "Nouvelle réservation pour Villa Carthage", time: "Il y a 5 min" },
    { id: 2, type: "review", message: "Nouveau commentaire (5 étoiles)", time: "Il y a 2h" },
    { id: 3, type: "payment", message: "Paiement reçu: 450 TND", time: "Hier" },
  ];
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
          {/* Logo */}
          <div style={styles.logo}>
            <span style={styles.logoText}>TuniLoc</span>
            <span style={styles.partnerBadge}>Partenaire</span>
          </div>

          {/* Stats Bar - Desktop */}
          <div style={styles.statsDesktop}>
            <div style={styles.statItem}>
              <DollarSign style={styles.statIcon} size={18} />
              <div style={styles.statContent}>
                <span style={styles.statLabel}>Gains ce mois</span>
                <span style={styles.statValue}>2,450 TND</span>
              </div>
            </div>
            <div style={styles.statDivider}></div>
            <div style={styles.statItem}>
              <Star style={styles.statIcon} size={18} />
              <div style={styles.statContent}>
                <span style={styles.statLabel}>Note moyenne</span>
                <span style={styles.statValue}>4.8/5</span>
              </div>
            </div>
            <div style={styles.statDivider}></div>
            <div style={styles.statItem}>
              <TrendingUp style={styles.statIcon} size={18} />
              <div style={styles.statContent}>
                <span style={styles.statLabel}>Réservations</span>
                <span style={styles.statValue}>12</span>
              </div>
            </div>
          </div>

          {/* Navigation Items - Desktop */}
          <div style={styles.navItemsDesktop}>
            {/* Notifications */}
            <div style={styles.notificationDropdown}>
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                style={styles.notificationButton}
              >
                <div style={styles.notificationIconWrapper}>
                  <Bell style={styles.notificationIcon} />
                  <span style={styles.notificationBadge}>3</span>
                </div>
              </button>

              {/* Notification Dropdown */}
              {isNotificationOpen && (
                <div style={styles.dropdownMenu}>
                  <div style={styles.dropdownHeader}>
                    <p style={styles.notificationTitle}>Notifications</p>
                  </div>
                  {notifications.map((notif) => (
                    <button key={notif.id} style={styles.notificationItem}>
                      <p style={styles.notificationMessage}>{notif.message}</p>
                      <p style={styles.notificationTime}>{notif.time}</p>
                    </button>
                  ))}
                  <button style={styles.viewAllButton}>Voir tout</button>
                </div>
              )}
            </div>

            {/* Profil */}
            <div style={styles.profileDropdown}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={styles.profileButton}
              >
                <div style={styles.profileIconWrapper}>
                  <User style={styles.profileIcon} />
                </div>
                <span style={styles.navText}>Ahmed Benali</span>
              </button>

              {/* Dropdown Menu */}
              {isProfileOpen && (
                <div style={styles.dropdownMenu}>
                  <div style={styles.dropdownHeader}>
                    <p style={styles.userName}>Ahmed Benali</p>
                    <p style={styles.userEmail}>partenaire@tuniloc.com</p>
                    <div style={styles.ratingBadge}>
                      <Star size={14} fill="#fbbf24" color="#fbbf24" />
                      <span style={styles.ratingText}>4.8 (24 avis)</span>
                    </div>
                  </div>
                  <button style={styles.dropdownItem}>
                    <Settings style={styles.dropdownIcon} />
                    <span>Paramètres</span>
                  </button>
                  <div style={styles.dropdownDivider}></div>
                  <button style={styles.dropdownItemLogout}
                  onClick={handleLogout}>
                    <LogOut style={styles.dropdownIconLogout} />
                    <span>Déconnexion</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={styles.mobileMenuButton}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Stats */}
        <div style={styles.statsMobile}>
          <div style={styles.mobileStatItem}>
            <DollarSign size={16} />
            <span>2,450 TND</span>
          </div>
          <div style={styles.mobileStatItem}>
            <Star size={16} />
            <span>4.8/5</span>
          </div>
          <div style={styles.mobileStatItem}>
            <TrendingUp size={16} />
            <span>12 rés.</span>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div style={styles.mobileMenu}>
          <div style={styles.mobileMenuContent}>
            <button style={styles.mobileMenuItem}>
              <Bell size={20} />
              <span>Notifications</span>
              <span style={styles.mobileBadge}>3</span>
            </button>
            <div style={styles.mobileDivider}></div>
            <button style={styles.mobileMenuItem}>
              <User size={20} />
              <span>Mon Profil</span>
            </button>
            <button style={styles.mobileMenuItem}>
              <Settings size={20} />
              <span>Paramètres</span>
            </button>
            <button style={styles.mobileMenuItemLogout}>
              <LogOut size={20} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const styles = {
  navbar: {
    background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "0 1rem",
  },
  content: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "80px",
    gap: "1rem",
  },
  logo: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    cursor: "pointer",
  },
  logoText: {
    fontSize: "1.8rem",
    fontWeight: "700",
    color: "white",
  },
  partnerBadge: {
    fontSize: "0.75rem",
    fontWeight: "600",
    color: "#059669",
    backgroundColor: "white",
    padding: "0.25rem 0.5rem",
    borderRadius: "0.375rem",
  },
  statsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "0.75rem",
    padding: "0.75rem 1.25rem",
  },
  statsMobile: {
    display: "none",
    gap: "0.75rem",
    paddingBottom: "1rem",
    justifyContent: "space-around",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  statIcon: {
    color: "white",
  },
  statContent: {
    display: "flex",
    flexDirection: "column",
  },
  statLabel: {
    fontSize: "0.7rem",
    color: "rgba(255, 255, 255, 0.8)",
    fontWeight: "500",
  },
  statValue: {
    fontSize: "0.95rem",
    color: "white",
    fontWeight: "700",
  },
  statDivider: {
    width: "1px",
    height: "2rem",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  mobileStatItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    color: "white",
    fontSize: "0.8rem",
    fontWeight: "600",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    padding: "0.5rem 0.75rem",
    borderRadius: "0.5rem",
  },
  navItemsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  notificationDropdown: {
    position: "relative",
  },
  notificationButton: {
    display: "flex",
    alignItems: "center",
    padding: "0.5rem",
    color: "white",
    background: "transparent",
    border: "none",
    borderRadius: "0.5rem",
    transition: "all 0.2s",
    cursor: "pointer",
  },
  notificationIconWrapper: {
    position: "relative",
  },
  notificationIcon: {
    height: "1.5rem",
    width: "1.5rem",
  },
  notificationBadge: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "0.65rem",
    fontWeight: "700",
    borderRadius: "9999px",
    width: "18px",
    height: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #059669",
  },
  profileDropdown: {
    position: "relative",
  },
  profileButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.5rem 1rem",
    color: "white",
    background: "transparent",
    border: "none",
    borderRadius: "0.5rem",
    transition: "all 0.2s",
    cursor: "pointer",
    fontSize: "1rem",
  },
  profileIconWrapper: {
    backgroundColor: "white",
    padding: "0.25rem",
    borderRadius: "9999px",
  },
  profileIcon: {
    height: "1.25rem",
    width: "1.25rem",
    color: "#059669",
  },
  navText: {
    fontWeight: "600",
  },
  dropdownMenu: {
    position: "absolute",
    right: 0,
    top: "100%",
    marginTop: "0.5rem",
    width: "16rem",
    backgroundColor: "white",
    borderRadius: "0.75rem",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    padding: "0.5rem 0",
    zIndex: 1000,
  },
  dropdownHeader: {
    padding: "0.75rem 1rem",
    borderBottom: "1px solid #f3f4f6",
  },
  notificationTitle: {
    fontSize: "1rem",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
  },
  notificationItem: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    padding: "0.75rem 1rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    borderBottom: "1px solid #f3f4f6",
  },
  notificationMessage: {
    fontSize: "0.875rem",
    color: "#111827",
    margin: 0,
    fontWeight: "500",
  },
  notificationTime: {
    fontSize: "0.75rem",
    color: "#6b7280",
    margin: "0.25rem 0 0 0",
  },
  viewAllButton: {
    width: "100%",
    padding: "0.75rem 1rem",
    color: "#059669",
    fontWeight: "600",
    fontSize: "0.875rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    textAlign: "center",
  },
  userName: {
    fontSize: "0.95rem",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
  },
  userEmail: {
    fontSize: "0.75rem",
    color: "#6b7280",
    margin: "0.25rem 0 0 0",
  },
  ratingBadge: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    marginTop: "0.5rem",
  },
  ratingText: {
    fontSize: "0.75rem",
    color: "#6b7280",
    fontWeight: "600",
  },
  dropdownItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    color: "#374151",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  dropdownIcon: {
    height: "1.25rem",
    width: "1.25rem",
    color: "#059669",
  },
  dropdownDivider: {
    borderTop: "1px solid #e5e7eb",
    margin: "0.5rem 0",
  },
  dropdownItemLogout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    color: "#dc2626",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  dropdownIconLogout: {
    height: "1.25rem",
    width: "1.25rem",
    color: "#dc2626",
  },
  mobileMenuButton: {
    display: "none",
    color: "white",
    padding: "0.5rem",
    background: "transparent",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
  },
  mobileMenu: {
    display: "block",
    backgroundColor: "#059669",
    borderTop: "1px solid rgba(255, 255, 255, 0.2)",
  },
  mobileMenuContent: {
    padding: "0.75rem 1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  mobileMenuItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    color: "white",
    background: "transparent",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    position: "relative",
  },
  mobileBadge: {
    marginLeft: "auto",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "0.75rem",
    fontWeight: "700",
    borderRadius: "9999px",
    padding: "0.125rem 0.5rem",
  },
  mobileDivider: {
    borderTop: "1px solid rgba(255, 255, 255, 0.2)",
    margin: "0.5rem 0",
  },
  mobileMenuItemLogout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    color: "#fca5a5",
    background: "transparent",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
  },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @media (max-width: 1023px) {
    .nav-items-desktop {
      display: none !important;
    }
    .stats-desktop {
      display: none !important;
    }
    .stats-mobile {
      display: flex !important;
    }
    .mobile-menu-button {
      display: flex !important;
    }
  }
  @media (min-width: 1024px) {
    .mobile-menu {
      display: none !important;
    }
  }
`;
document.head.appendChild(styleSheet);

export default PartnerNavbar;