// ClientFavoritesPage.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl, fileUrl, token } from "../common/http";
import "bootstrap-icons/font/bootstrap-icons.css";

const ClientFavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  const loadFavorites = async () => {
    const authToken = token();
    if (!authToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(apiUrl + "favorites", {
        headers: {
          Authorization: `Bearer ${authToken}`,
          Accept: "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFavorites(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const translateType = (type) => {
    const map = { apartment: "Appartement", house: "Maison", villa: "Villa" };
    return map[type] || type;
  };

  const removeFromFavorites = async (serviceId) => {
    const authToken = token();
    if (!authToken) return;

    setFavorites((prev) => prev.filter((s) => s.id !== serviceId));
    setRemoving(serviceId);

    try {
      await fetch(apiUrl + `favorites/${serviceId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
    } catch (err) {
      alert("Erreur suppression. Rechargement...");
      loadFavorites();
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingContent}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Chargement de vos favoris...</p>
        </div>
      </div>
    );
  }

  if (!token()) {
    return (
      <div style={styles.page}>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>
            <i className="bi bi-shield-lock"></i>
          </div>
          <h2 style={styles.emptyTitle}>Connexion requise</h2>
          <p style={styles.emptyDescription}>
            Veuillez vous connecter pour accéder à vos favoris
          </p>
          <Link to="/login" style={styles.primaryButton}>
            <i className="bi bi-box-arrow-in-right"></i>
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header Section - Compact */}
        <div style={styles.headerSection}>
          <div style={styles.headerContent}>
            <i className="bi bi-heart-fill" style={styles.headerIcon}></i>
            <div>
              <h1 style={styles.mainTitle}>Mes Favoris</h1>
              <p style={styles.headerSubtitle}>
                {favorites.length} hébergement{favorites.length > 1 ? "s" : ""} sauvegardé{favorites.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {favorites.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIconLarge}>
              <i className="bi bi-heart"></i>
            </div>
            <h2 style={styles.emptyTitle}>Votre liste est vide</h2>
            <p style={styles.emptyDescription}>
              Commencez à sauvegarder vos hébergements préférés
            </p>
            <Link to="/client/clienthomepage" style={styles.primaryButton}>
              <i className="bi bi-search"></i>
              Découvrir les hébergements
            </Link>
          </div>
        ) : (
          /* Grid Section - Horizontal Cards */
          <div style={styles.grid}>
            {favorites.map((service) => (
              <div key={service.id} style={styles.card} className="favorite-card">
                <Link to={`/client/service/${service.id}`} style={styles.cardLink}>
                  {/* Image Container - Smaller */}
                  <div style={styles.imageContainer}>
                    {service.images?.[0]?.name ? (
                      <img
                        src={`${fileUrl}uploads/services/small/${service.images[0].name}`}
                        alt={service.title}
                        style={styles.image}
                        className="card-image"
                        onError={(e) => (e.target.src = "https://via.placeholder.com/300x200")}
                      />
                    ) : (
                      <div style={styles.noImage}>
                        <i className="bi bi-image" style={styles.noImageIcon}></i>
                      </div>
                    )}
                    
                    {/* Remove Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        removeFromFavorites(service.id);
                      }}
                      style={styles.removeButton}
                      className="remove-btn"
                      disabled={removing === service.id}
                    >
                      {removing === service.id ? (
                        <i className="bi bi-hourglass-split" style={styles.removingIcon}></i>
                      ) : (
                        <i className="bi bi-heart-fill" style={styles.heartIcon}></i>
                      )}
                    </button>
                  </div>

                  {/* Card Content - Inline */}
                  <div style={styles.cardContent}>
                    <div style={styles.contentTop}>
                      <div>
                        <div style={styles.badgeType}>
                          <i className="bi bi-building"></i>
                          {translateType(service.type)}
                        </div>
                        <h3 style={styles.cardTitle}>{service.title}</h3>
                        <div style={styles.locationRow}>
                          <i className="bi bi-geo-alt-fill" style={styles.locationIcon}></i>
                          <span style={styles.locationText}>{service.localisation}</span>
                        </div>
                      </div>
                    </div>

                    <div style={styles.cardFooter}>
                      <div style={styles.priceContainer}>
                        <span style={styles.priceAmount}>{service.price}</span>
                        <span style={styles.priceCurrency}>DT</span>
                        <span style={styles.pricePeriod}>/mois</span>
                      </div>
                      {service.availability === "available" && (
                        <span style={styles.availableBadge}>
                          <i className="bi bi-check-circle-fill"></i>
                          Disponible
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inline CSS for animations */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .favorite-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .favorite-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(10, 61, 98, 0.15) !important;
        }

        .favorite-card:hover .card-image {
          transform: scale(1.05);
        }

        .remove-btn:hover {
          transform: scale(1.15);
          background: rgba(239, 68, 68, 0.1) !important;
        }

        .primaryButton:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(10, 61, 98, 0.35) !important;
        }
      `}</style>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f8fafc 0%, #e7eef6 50%, #f1f5f9 100%)",
    padding: "2rem 0 3rem",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 1.5rem",
  },
  
  // Header Styles - More Compact
  headerSection: {
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    borderRadius: "20px",
    padding: "2rem 2.5rem",
    marginBottom: "2rem",
    boxShadow: "0 10px 40px rgba(10, 61, 98, 0.2)",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: "1.25rem",
  },
  headerIcon: {
    fontSize: "2.5rem",
    color: "#ff6b6b",
  },
  mainTitle: {
    fontSize: "2rem",
    fontWeight: "800",
    color: "white",
    margin: "0 0 0.25rem",
    letterSpacing: "-0.02em",
  },
  headerSubtitle: {
    fontSize: "1rem",
    color: "rgba(255, 255, 255, 0.9)",
    margin: 0,
    fontWeight: "500",
  },

  // Grid Styles - Single Column for Horizontal Cards
  grid: {
    display: "flex",
    flexDirection: "row",
    gap: "1.25rem",
    animation: "fadeIn 0.5s ease-in",
  },

  // Card Styles - Horizontal Layout
  card: {
    background: "white",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 2px 15px rgba(0, 0, 0, 0.08)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    display: "flex",
    height: "160px",
  },
  cardLink: {
    textDecoration: "none",
    color: "inherit",
    display: "flex",
    width: "100%",
  },

  // Image Styles - Smaller Width
  imageContainer: {
    position: "relative",
    width: "240px",
    flexShrink: 0,
    overflow: "hidden",
    background: "#f1f5f9",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  noImage: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
  },
  noImageIcon: {
    fontSize: "2.5rem",
    color: "#cbd5e1",
  },

  // Remove Button - Smaller
  removeButton: {
    position: "absolute",
    top: "10px",
    right: "10px",
    width: "36px",
    height: "36px",
    background: "rgba(255, 255, 255, 0.95)",
    border: "none",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    zIndex: 10,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  heartIcon: {
    fontSize: "1.1rem",
    color: "#ef4444",
  },
  removingIcon: {
    fontSize: "1rem",
    color: "#94a3b8",
    animation: "spin 1s linear infinite",
  },

  // Card Content - Flex Layout
  cardContent: {
    flex: 1,
    padding: "1.25rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  contentTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  badgeType: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(10, 61, 98, 0.08)",
    color: "#0A3D62",
    padding: "4px 12px",
    borderRadius: "8px",
    fontSize: "0.75rem",
    fontWeight: "600",
    marginBottom: "0.5rem",
  },
  cardTitle: {
    fontSize: "1.15rem",
    fontWeight: "700",
    color: "#1e293b",
    margin: "0 0 0.5rem",
    lineHeight: "1.3",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  locationRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  locationIcon: {
    fontSize: "0.95rem",
    color: "#0A3D62",
  },
  locationText: {
    color: "#64748b",
    fontSize: "0.875rem",
    fontWeight: "500",
  },

  // Footer - Inline
  cardFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "0.75rem",
    borderTop: "1px solid #f1f5f9",
  },
  priceContainer: {
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
  },
  priceAmount: {
    fontSize: "1.5rem",
    fontWeight: "800",
    color: "#0A3D62",
  },
  priceCurrency: {
    fontSize: "1rem",
    fontWeight: "700",
    color: "#3278e0",
  },
  pricePeriod: {
    fontSize: "0.8rem",
    color: "#94a3b8",
    fontWeight: "500",
  },
  availableBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(16, 185, 129, 0.1)",
    color: "#10b981",
    padding: "6px 14px",
    borderRadius: "8px",
    fontSize: "0.8rem",
    fontWeight: "600",
  },

  // Empty State
  emptyState: {
    textAlign: "center",
    padding: "5rem 2rem",
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 2px 15px rgba(0, 0, 0, 0.06)",
  },
  emptyIconLarge: {
    fontSize: "5rem",
    color: "#cbd5e1",
    marginBottom: "1.5rem",
  },
  emptyIcon: {
    fontSize: "4rem",
    color: "#ef4444",
    marginBottom: "1.5rem",
  },
  emptyTitle: {
    fontSize: "1.75rem",
    fontWeight: "700",
    color: "#1e293b",
    margin: "0 0 0.75rem",
  },
  emptyDescription: {
    fontSize: "1rem",
    color: "#64748b",
    margin: "0 0 2rem",
    maxWidth: "400px",
    marginLeft: "auto",
    marginRight: "auto",
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    padding: "0.875rem 2rem",
    background: "linear-gradient(135deg, #0A3D62 0%, #3278e0 100%)",
    color: "white",
    borderRadius: "12px",
    textDecoration: "none",
    fontSize: "1rem",
    fontWeight: "600",
    boxShadow: "0 6px 20px rgba(10, 61, 98, 0.25)",
    transition: "all 0.3s ease",
  },

  // Loading State
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f8fafc 0%, #e7eef6 50%, #f1f5f9 100%)",
  },
  loadingContent: {
    textAlign: "center",
  },
  spinner: {
    width: "50px",
    height: "50px",
    border: "4px solid rgba(10, 61, 98, 0.1)",
    borderTop: "4px solid #0A3D62",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    margin: "0 auto 1.25rem",
  },
  loadingText: {
    fontSize: "1.1rem",
    color: "#64748b",
    fontWeight: "500",
  },
};

export default ClientFavoritesPage;