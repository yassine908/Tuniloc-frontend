  import React, { useState, useRef , useEffect } from "react";
  import { token } from "../common/http.jsx";
  import { useNavigate, useLocation, useSearchParams,Link } from "react-router-dom";
  import { useContext } from "react";
  import { Authcontext } from "../authentication/Auth";
  


  import {
    Search,
    BookmarkCheck,
    Heart,
    User,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Briefcase,
  } from "lucide-react";


  const ClientNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const { logout } = useContext(Authcontext);
    const [user, setUser] = useState({ name: "", email: "" });
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState(
      searchParams.get("search") || ""
    );
    const profileRef = useRef(null);

    const handleLogout = () => {
      if (window.confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
        logout();
        navigate("/auth/signin");
      }
    };

    useEffect(() => {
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

      // Effet de scroll pour la navbar
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 10);
      };
      window.addEventListener("scroll", handleScroll);

      const handleClickOutside = (event) => {
        if (profileRef.current && !profileRef.current.contains(event.target)) {
          setIsProfileOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);

      return () => {
        window.removeEventListener("scroll", handleScroll);
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    // Synchronisation de la recherche avec l'URL
    useEffect(() => {
      if (searchQuery.trim() !== "") {
        setSearchParams({ search: searchQuery });
      } else {
        setSearchParams({});
      }
    }, [searchQuery, setSearchParams]);

    const handleSearchChange = (e) => {
      const value = e.target.value;
      setSearchQuery(value);

      if (location.pathname !== "/client/clienthomepage" && value.trim() !== "") {
        navigate("/client/clienthomepage");
      }
    };

    const handleSearch = (e) => {
      e.preventDefault();
    };

    const getInitials = (name) => {
      return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    };

    const handleBecomePartner = () => {
      // Redirection vers la page de demande de partenariat
    navigate('/client/partner-request');
    };

    return (
      <>
        <nav
          style={{
            ...styles.navbar,
            boxShadow: isScrolled
              ? styles.navbarScrolled.boxShadow
              : styles.navbar.boxShadow,
            background: isScrolled
              ? styles.navbarScrolled.background
              : styles.navbar.background,
          }}
        >
          <div style={styles.container}>
            <div style={styles.content}>
              {/* Logo */}
              <div
                style={styles.logo}
                onClick={() => navigate("/client/clienthomepage")}
              >
                <div style={styles.logoIcon}>
                  <span style={styles.logoIconText}>T</span>
                </div>
                <span style={styles.logoText}>TuniLoc</span>
              </div>

              {/* Search Bar - Desktop */}
              <form
                onSubmit={handleSearch}
                style={styles.searchDesktop}
                className="search-desktop"
              >
                <div style={styles.searchContainer}>
                  <Search style={styles.searchIcon} />
                  <input
                    type="text"
                    placeholder="Rechercher par titre, type, localisation, prix..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    style={styles.searchInput}
                  />
                  <button type="submit" style={styles.searchButton}>
                    <span>Rechercher</span>
                  </button>
                </div>
              </form>

            {/* Navigation Items - Desktop */}
            <div style={styles.navItemsDesktop}>
              {/* 🆕 Bouton Devenir Partenaire */}
              <button onClick={handleBecomePartner} style={styles.becomePartnerButton}>
                <Briefcase style={styles.navIcon} />
                <span style={styles.navText}>Devenir Partenaire</span>
              </button>
              {/* Notifications */}
                <button style={styles.notificationButton} className="icon-btn" title="Notifications">
                  <Bell style={styles.navIcon} />
                  <span style={styles.notificationBadge}>3</span>
                </button>

                {/* Profil */}
                <div style={styles.profileDropdown} ref={profileRef}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsProfileOpen(!isProfileOpen);
                    }}
                    style={styles.profileButton}
                    className="profile-btn"
                  >
                    <div style={styles.profileAvatar}>
                      <span style={styles.avatarText}>
                        {getInitials(user.name || "User")}
                      </span>
                    </div>
                    <div style={styles.profileInfo}>
                      <span style={styles.profileName}>
                        {user.name || "Utilisateur"}
                      </span>
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div
                        style={styles.dropdownOverlay}
                        onClick={() => setIsProfileOpen(false)}
                      />
                      <div style={styles.dropdownMenu} className="dropdown-animate">
                        <div style={styles.dropdownHeader}>
                          <div style={styles.dropdownAvatar}>
                            {getInitials(user.name || "User")}
                          </div>
                          <div>
                            <p style={styles.userName}>
                              {user.name || "Utilisateur"}
                            </p>
                            <p style={styles.userEmail}>
                              {user.email || "email@gmail.com"}
                            </p>
                          </div>
                        </div>
                        <div style={styles.dropdownDivider}></div>
                        <button
                          style={styles.dropdownItem}
                          className="dropdown-item"
                          onClick={() => {
                            navigate("/client/settings");
                            setIsProfileOpen(false);
                          }}
                        >
                          <Settings size={18} style={styles.dropdownIcon} />
                          <span>Paramètres</span>
                        </button>
                        <div style={styles.dropdownDivider}></div>
                        <button
                          style={styles.dropdownItemLogout}
                          className="dropdown-item-logout"
                          onClick={handleLogout}
                        >
                          <LogOut size={18} style={styles.dropdownIconLogout} />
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
            <form
              onSubmit={handleSearch}
              style={styles.searchMobile}
              className="search-mobile"
            >
              <div style={styles.searchContainer}>
                <Search style={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Rechercher par titre, type, localisation, prix..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  style={styles.searchInput}
                />
              </div>
            </form>
          </div>
        </nav>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div
            style={styles.mobileMenuOverlay}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div style={styles.mobileMenu} onClick={(e) => e.stopPropagation()}>
              <div style={styles.mobileMenuHeader}>
                <div style={styles.mobileUserInfo}>
                  <div style={styles.mobileAvatar}>
                    {getInitials(user.name || "User")}
                  </div>
                  <div>
                    <p style={styles.mobileUserName}>
                      {user.name || "Utilisateur"}
                    </p>
                    <p style={styles.mobileUserEmail}>
                      {user.email || "email@gmail.com"}
                    </p>
                  </div>
                </div>
              </div>

              <div style={styles.mobileMenuContent}>
                {/* 🆕 Bouton Devenir Partenaire Mobile */}
              <button onClick={handleBecomePartner} style={styles.mobileMenuItemPartner}>
                <Briefcase size={20} />
                <span>Devenir Partenaire</span>
              </button>
              <div style={styles.mobileDivider}></div>
              <button
                  style={styles.mobileMenuItem}
                  onClick={() => {
                    navigate("/client/reservations");
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <BookmarkCheck size={20} />
                  <span>Mes Réservations</span>
                </button>
                <button
                  style={styles.mobileMenuItem}
                  onClick={() => {
                    navigate("/client/favoris");
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Heart size={20} />
                  <span>Favoris</span>
                </button>
                <button style={styles.mobileMenuItem}>
                  <Bell size={20} />
                  <span>Notifications</span>
                  <span style={styles.mobileBadge}>3</span>
                </button>
                <div style={styles.mobileDivider}></div>
                <button
                  style={styles.mobileMenuItem}
                  onClick={() => {
                    navigate("/client/settings");
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Settings size={20} />
                  <span>Paramètres</span>
                </button>
                <button
                  style={styles.mobileMenuItemLogout}
                  onClick={handleLogout}
                >
                  <LogOut size={20} />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{styleSheet}</style>
      </>
    );
  };

  const styles = {
    navbar: {
      background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    navbarScrolled: {
      background: "rgba(10, 61, 98, 0.95)",
      backdropFilter: "blur(20px)",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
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
      height: "75px",
      gap: "2rem",
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "0.75rem",
      cursor: "pointer",
      transition: "transform 0.3s ease",
    },
    logoIcon: {
      width: "42px",
      height: "42px",
      background: "white",
      borderRadius: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    },
    logoIconText: {
      fontSize: "1.5rem",
      fontWeight: "800",
      background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    },
    logoText: {
      fontSize: "1.6rem",
      fontWeight: "700",
      color: "white",
      letterSpacing: "-0.5px",
    },
    searchDesktop: {
      display: "flex",
      flex: 1,
      maxWidth: "600px",
    },
    searchMobile: {
    display: "none",
    paddingBottom: "1rem",
  },
  searchContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    borderRadius: "50px",
    padding: "0.5rem 0.75rem 0.5rem 1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    transition: "all 0.3s ease",
    width: "100%",
  },
  searchIcon: {
    height: "1.25rem",
    width: "1.25rem",
    color: "rgba(255, 255, 255, 0.8)",
    flexShrink: 0,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "transparent",
    outline: "none",
    color: "white",
    fontSize: "0.95rem",
    border: "none",
    minWidth: "0",
  },
  searchButton: {
    background: "white",
    color: "#0A3D62",
    border: "none",
    borderRadius: "50px",
    padding: "0.5rem 1.25rem",
    fontSize: "0.9rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    whiteSpace: "nowrap",
  },
  navItemsDesktop: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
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
  notificationButton: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "42px",
    height: "42px",
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginLeft: "0.5rem",
    color: "white",
  },
  notificationBadge: {
    position: "absolute",
    top: "-4px",
    right: "-4px",
    background: "#ef4444",
    color: "white",
    fontSize: "0.7rem",
    fontWeight: "600",
    padding: "0.15rem 0.4rem",
    borderRadius: "50px",
    border: "2px solid #0A3D62",
  },
  profileDropdown: {
    position: "relative",
    marginLeft: "0.5rem",
  },
  profileButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.375rem 0.75rem 0.375rem 0.375rem",
    background: "rgba(255, 255, 255, 0.15)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    borderRadius: "50px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  profileAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
  },
  avatarText: {
    fontSize: "0.85rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  profileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  profileName: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "white",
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
    top: "calc(100% + 0.75rem)",
    width: "280px",
    backgroundColor: "white",
    borderRadius: "16px",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
    padding: "0.5rem",
    zIndex: 999,
    border: "1px solid #e5e7eb",
  },
  dropdownHeader: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "1rem",
    borderRadius: "12px",
    background: "linear-gradient(135deg, rgba(10, 61, 98, 0.05) 0%, rgba(50, 120, 224, 0.05) 100%)",
    marginBottom: "0.5rem",
  },
  dropdownAvatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1rem",
    fontWeight: "700",
    flexShrink: 0,
  },
  userName: {
    fontSize: "0.95rem",
    fontWeight: "600",
    color: "#111827",
    margin: 0,
  },
  userEmail: {
    fontSize: "0.8rem",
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
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "left",
    fontSize: "0.9rem",
    fontWeight: "500",
  },
  dropdownIcon: {
    height: "1.25rem",
    width: "1.25rem",
    color: "#0A3D62",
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
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "left",
    fontSize: "0.9rem",
    fontWeight: "500",
  },
  dropdownIconLogout: {
    height: "1.25rem",
    width: "1.25rem",
  },
  mobileMenuButton: {
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    padding: "0.5rem",
    background: "rgba(255, 255, 255, 0.15)",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  mobileMenuOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(4px)",
    zIndex: 999,
    animation: "fadeIn 0.3s ease",
  },
  mobileMenu: {
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    width: "320px",
    maxWidth: "85vw",
    background: "white",
    boxShadow: "-4px 0 20px rgba(0, 0, 0, 0.15)",
    display: "flex",
    flexDirection: "column",
    animation: "slideInRight 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  mobileMenuHeader: {
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    padding: "2rem 1.5rem",
  },
  mobileUserInfo: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  mobileAvatar: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "white",
    color: "#0A3D62",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.25rem",
    fontWeight: "700",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  },
  mobileUserName: {
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "white",
    margin: 0,
  },
  mobileUserEmail: {
    fontSize: "0.85rem",
    color: "rgba(255, 255, 255, 0.8)",
    margin: "0.25rem 0 0 0",
  },
  mobileMenuContent: {
    flex: 1,
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    overflowY: "auto",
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
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    fontWeight: "500",
    transition: "all 0.2s ease",
    position: "relative",
  },
  mobileBadge: {
    marginLeft: "auto",
    background: "#ef4444",
    color: "white",
    fontSize: "0.75rem",
    fontWeight: "600",
    padding: "0.25rem 0.5rem",
    borderRadius: "50px",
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
    borderTop: "1px solid #e5e7eb",
    margin: "0.5rem 0",
  },
  mobileMenuItemLogout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "1rem",
    color: "#dc2626",
    background: "rgba(239, 68, 68, 0.05)",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "1rem",
    fontWeight: "500",
    transition: "all 0.2s ease",
  },
};

const styleSheet = `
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

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideInRight {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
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

  .dropdown-animate {
    animation: dropdown-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .search-desktop input::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }

  .search-mobile input::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }

  .search-container:hover {
    background-color: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.35);
  }

  .search-container:focus-within {
    background-color: rgba(255, 255, 255, 0.25);
    border-color: rgba(255, 255, 255, 0.5);
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
  }

  .icon-btn:hover {
    background: rgba(255, 255, 255, 0.25) !important;
    transform: translateY(-2px);
  }

  .profile-btn:hover {
    background: rgba(255, 255, 255, 0.25) !important;
    border-color: rgba(255, 255, 255, 0.4) !important;
    transform: translateY(-2px);
  }

  .search-button:hover {
    background: rgba(255, 255, 255, 0.9) !important;
    transform: scale(1.05);
  }

  .dropdown-item:hover {
    background: rgba(10, 61, 98, 0.08) !important;
  }

  .dropdown-item-logout:hover {
    background: rgba(239, 68, 68, 0.1) !important;
  }

  .mobile-menu button:hover {
    background: rgba(10, 61, 98, 0.05) !important;
  }

  .mobile-menu button[style*="mobileMenuItemLogout"]:hover {
    background: rgba(239, 68, 68, 0.1) !important;
  }

  nav[style*="sticky"]:hover .logo {
    transform: scale(1.02);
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

export default ClientNavbar;