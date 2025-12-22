import React, { useState } from "react";
import { Search, User, Settings, LogOut, Menu, X } from "lucide-react";

const AdminNavbar = ({ onSearchChange, searchQuery = '', onNavigateToListings }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    
    // Appeler la fonction de callback pour mettre à jour la recherche
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const handleSearchClear = () => {
    if (onSearchChange) {
      onSearchChange('');
    }
  };

  // Fermer les menus quand on clique ailleurs
  const closeMenus = () => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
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
          <div style={styles.searchDesktop} className="search-desktop">
            <div style={styles.searchContainer}>
              <Search style={styles.searchIcon} />
              <input
                type="text"
                name="city"
                placeholder="Rechercher (nom, localisation, prix, type, availability)..."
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

          {/* Navigation Items - Desktop */}
          <div style={styles.navItemsDesktop} className="nav-items-desktop">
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
                <>
                  <div 
                    style={styles.dropdownOverlay}
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div style={styles.dropdownMenu}>
                    <div style={styles.dropdownHeader}>
                      <p style={styles.userName}>Yassine Ben Ahmed</p>
                      <p style={styles.userEmail}>client@tuniloc.com</p>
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
              name="city"
              placeholder="Rechercher (nom, localisation, prix)..."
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

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <>
          <div 
            style={styles.mobileMenuOverlay}
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div style={styles.mobileMenu} className="mobile-menu">
            <div style={styles.mobileMenuContent}>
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
        </>
      )}
    </nav>
  );
};

const styles = {
  navbar: {
    background: "linear-gradient(135deg, #0A3D62 0%, #7232e0ff 100%)",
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
    flexShrink: 0,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
    outline: "none",
    color: "white",
    fontSize: "0.875rem",
    border: "none",
  },
  clearButton: {
    background: "rgba(255, 255, 255, 0.2)",
    border: "none",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: "0.25rem",
    borderRadius: "50%",
    transition: "background 0.2s",
    flexShrink: 0,
  },
  navItemsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  navText: {
    fontWeight: "500",
    color: "white",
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
  dropdownOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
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
  mobileMenuOverlay: {
    position: "fixed",
    top: "80px",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 999,
  },
  mobileMenu: {
    position: "relative",
    backgroundColor: "#5b6fc7",
    borderTop: "1px solid rgba(255, 255, 255, 0.2)",
    zIndex: 1000,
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
    transition: "background 0.2s",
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
    transition: "background 0.2s",
  },
};

// Add media queries via CSS-in-JS
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  /* Input placeholder color */
  input::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }

  /* Hover effects */
  .clear-button:hover {
    background-color: rgba(255, 255, 255, 0.3) !important;
  }

  /* Dropdown items hover */
  button[style*="dropdownItem"]:hover,
  button[style*="mobileMenuItem"]:hover {
    background-color: rgba(102, 126, 234, 0.1) !important;
  }

  button[style*="dropdownItemLogout"]:hover,
  button[style*="mobileMenuItemLogout"]:hover {
    background-color: rgba(220, 38, 38, 0.1) !important;
  }

  /* Profile button hover */
  button[style*="profileButton"]:hover {
    background-color: rgba(255, 255, 255, 0.1) !important;
  }

  /* Responsive styles */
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
`;
document.head.appendChild(styleSheet);

export default AdminNavbar;