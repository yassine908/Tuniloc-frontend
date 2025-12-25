import React, { useState, useEffect } from "react";
import { token } from "../common/http.jsx";
import { Search, BookmarkCheck, Heart, User, Settings, LogOut, Menu, X, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const ClientNavbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "", email: "" });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchData, setSearchData] = useState({
    city: "",
  });

  useEffect(() => {
    // Récupère les infos de l'utilisateur depuis le localStorage
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      try {
        const data = JSON.parse(userInfo);
        setUser({
          name: data.name || "Utilisateur",
          email: data.email || "email@gmail.com",
        });
      } catch (err) {
        console.error("Erreur parsing userInfo:", err);
      }
    }
  }, []);

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchData({ ...searchData, [name]: value });
  };

  const handleSearch = () => {
    console.log("Recherche:", searchData);
    alert("Recherche lancée !");
  };

  const handleBecomePartner = () => {
    // Redirection vers la page de demande de partenariat
   navigate('/client/partner-request');
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <div style={styles.content}>
          {/* Logo */}
          <div style={styles.logo}>
            <span style={styles.logoText}>TuniLoc</span>
          </div>

          {/* Search Bar - Desktop */}
          <div style={styles.searchDesktop}>
            <div style={styles.searchContainer}>
              <Search style={styles.searchIcon} />
              <input
                type="text"
                name="city"
                placeholder="Rechercher une ville..."
                value={searchData.city}
                onChange={handleSearchChange}
                style={styles.searchInput}
              />
            </div>
          </div>

          {/* Navigation Items - Desktop */}
          <div style={styles.navItemsDesktop}>
            {/* 🆕 Bouton Devenir Partenaire */}
            <button onClick={handleBecomePartner} style={styles.becomePartnerButton}>
              <Briefcase style={styles.navIcon} />
              <span style={styles.navText}>Devenir Partenaire</span>
            </button>

            {/* Profil */}
            <div style={styles.profileDropdown}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={styles.profileButton}
              >
                <div style={styles.profileIconWrapper}>
                  <User style={styles.profileIcon} />
                </div>
                <span style={styles.navText}>Profil</span>
              </button>

              {/* Dropdown Menu */}
              {isProfileOpen && (
                <div style={styles.dropdownMenu}>
                  <div style={styles.dropdownHeader}>
                    <p style={styles.userName}>{user.name || "Utilisateur"}</p>
                    <p style={styles.userEmail}>{user.email || "email@gmail.com"}</p>
                  </div>
                  <button style={styles.dropdownItem}>
                    <Settings style={styles.dropdownIcon} />
                    <span>Paramètres</span>
                  </button>
                  <div style={styles.dropdownDivider}></div>
                  <button style={styles.dropdownItemLogout}>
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

        {/* Mobile Search */}
        <div style={styles.searchMobile}>
          <div style={styles.searchContainer}>
            <Search style={styles.searchIcon} />
            <input
              type="text"
              name="city"
              placeholder="Rechercher une ville..."
              value={searchData.city}
              onChange={handleSearchChange}
              style={styles.searchInput}
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div style={styles.mobileMenu}>
          <div style={styles.mobileMenuContent}>
            {/* 🆕 Bouton Devenir Partenaire Mobile */}
            <button onClick={handleBecomePartner} style={styles.mobileMenuItemPartner}>
              <Briefcase size={20} />
              <span>Devenir Partenaire</span>
            </button>
            <div style={styles.mobileDivider}></div>
            <button style={styles.mobileMenuItem}>
              <BookmarkCheck size={20} />
              <span>Mes Réservations</span>
            </button>
            <button style={styles.mobileMenuItem}>
              <Heart size={20} />
              <span>Favoris</span>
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
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "0 1rem",
  },
  content: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    height: "80px",
  },
  logo: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
  },
  logoText: {
    fontSize: "1.8rem",
    fontWeight: "700",
    color: "white",
  },
  searchDesktop: {
    display: "flex",
    flex: 1,
    maxWidth: "28rem",
    margin: "0 2rem",
  },
  searchMobile: {
    display: "none",
    paddingBottom: "1rem",
  },
  searchContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "9999px",
    padding: "0.5rem 1rem",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    transition: "all 0.2s",
    width: "100%",
  },
  searchIcon: {
    height: "1.25rem",
    width: "1.25rem",
    color: "white",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
    outline: "none",
    color: "white",
    fontSize: "0.875rem",
    border: "none",
  },
  navItemsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  navItem: {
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
  // 🆕 Style pour le bouton "Devenir Partenaire"
  becomePartnerButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.6rem 1.2rem",
    color: "#0A3D62",
    background: "white",
    border: "none",
    borderRadius: "0.75rem",
    transition: "all 0.3s",
    cursor: "pointer",
    fontSize: "0.95rem",
    fontWeight: "600",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
    marginRight: "0.5rem",
  },
  navIcon: {
    height: "1.25rem",
    width: "1.25rem",
  },
  navText: {
    fontWeight: "500",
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
    marginLeft: "0.5rem",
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
    color: "#667eea",
  },
  dropdownMenu: {
    position: "absolute",
    right: 0,
    top: "100%",
    marginTop: "0.5rem",
    width: "14rem",
    backgroundColor: "white",
    borderRadius: "0.75rem",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    padding: "0.5rem 0",
    zIndex: 1000,
    animation: "slideDown 0.2s ease-out",
  },
  dropdownHeader: {
    padding: "0.75rem 1rem",
    borderBottom: "1px solid #f3f4f6",
  },
  userName: {
    fontSize: "0.875rem",
    fontWeight: "600",
    color: "#111827",
    margin: 0,
  },
  userEmail: {
    fontSize: "0.75rem",
    color: "#6b7280",
    margin: "0.25rem 0 0 0",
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
    color: "#667eea",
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
    backgroundColor: "#5b6fc7",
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
  },
  // 🆕 Style pour le bouton mobile "Devenir Partenaire"
  mobileMenuItemPartner: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    color: "#0A3D62",
    background: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    fontWeight: "600",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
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

// Add media queries via CSS-in-JS
const styleSheet = document.createElement("style");
styleSheet.textContent = `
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
  @media (min-width: 1024px) {
    .mobile-menu {
      display: none !important;
    }
  }
  
  /* 🆕 Hover effects pour le bouton Devenir Partenaire */
  button:hover {
    transform: translateY(-1px);
  }
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(styleSheet);

export default ClientNavbar;