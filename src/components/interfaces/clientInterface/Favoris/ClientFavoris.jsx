import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { apiUrl, fileUrl, token } from "../../../common/http";
import "../ListeServices/ClientListingsPage.css";
import "./ClientFavoritesPage.css";

const ClientFavoritesPage = () => {
  const navigate = useNavigate();
  const { darkMode } = useOutletContext?.() || {};

  const [favorites, setFavorites] = useState([]);
  const [removing, setRemoving] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${apiUrl}favorites`, {
          headers: { Accept: "application/json", Authorization: "Bearer " + token() },
        });
        const data = await res.json();
        setFavorites(data.data || []);
      } catch { /* ignore favorites fetch errors */ }
      setLoading(false);
    };
    load();
  }, []);

  const handleRemove = async (favoriteId, serviceId) => {
    setRemoving((prev) => [...prev, serviceId]);
    setTimeout(async () => {
      try {
        const res = await fetch(`${apiUrl}favorites/${serviceId}`, {
          method: "DELETE",
          headers: { Authorization: "Bearer " + token() },
        });

        if (!res.ok) {
          throw new Error("DELETE failed");
        }

        const payload = await res.json().catch(() => null);
        if (payload && payload.removed === false) {
          throw new Error("Favorite not removed");
        }

        setFavorites((prev) => prev.filter((f) => (f.service_id ?? f.service?.id ?? f.id) !== serviceId));
        window.dispatchEvent(
          new CustomEvent("favorites:changed", {
            detail: { serviceId, isFavorite: false },
          })
        );
      } catch {
        setRemoving((prev) => prev.filter((id) => id !== serviceId));
      } finally {
        setRemoving((prev) => prev.filter((id) => id !== serviceId));
      }
    }, 300);
  };

  const SkeletonCard = () => (
    <div className="tl-property-card" style={{ pointerEvents: "none" }}>
      <div className="tl-skeleton" style={{ height: 224, borderRadius: 0 }} />
      <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="tl-skeleton" style={{ height: 16, width: "75%" }} />
        <div className="tl-skeleton" style={{ height: 12, width: "50%" }} />
        <div className="tl-skeleton" style={{ height: 12, width: "90%", marginTop: 4 }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--c-border)" }}>
          <div className="tl-skeleton" style={{ height: 24, width: "35%" }} />
          <div className="tl-skeleton" style={{ height: 34, width: "38%", borderRadius: 10 }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>
      {/* ── En-tête ── */}
      <div className="tl-page-header">
        <div>
          <h1 className="tl-page-title">
            <span className="tl-favorites-header-icon">❤️</span>
            Mes Favoris
            {favorites.length > 0 && (
              <span className="tl-favorites-count">{favorites.length}</span>
            )}
          </h1>
          <p className="tl-page-sub">
            {favorites.length > 0
              ? `${favorites.length} hébergement${favorites.length > 1 ? "s" : ""} sauvegardé${favorites.length > 1 ? "s" : ""}`
              : "Sauvegardez vos hébergements préférés pour y revenir facilement"}
          </p>
        </div>
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className="tl-listings-grid">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* ── Liste vide ── */}
      {!loading && favorites.length === 0 && (
        <div className="tl-favorites-empty">
          <span className="tl-favorites-empty__icon">💔</span>
          <h3 className="tl-favorites-empty__title">Aucun favori pour le moment</h3>
          <p className="tl-favorites-empty__sub">
            Vous n'avez pas encore ajouté d'hébergements à vos favoris. Explorez nos annonces
            et cliquez sur ❤️ pour sauvegarder ceux qui vous plaisent.
          </p>
          <button className="tl-btn tl-btn--primary tl-btn--lg" onClick={() => navigate("/client/clienthomepage")}>
            Explorer les hébergements
          </button>
        </div>
      )}

      {/* ── Grille de favoris ── */}
      {!loading && favorites.length > 0 && (
        <div className="tl-listings-grid">
          {favorites.map((fav, i) => {
            const s = fav.service || fav;
            const isRemoving = removing.includes(s.id);
            const isAvailable = s.availability !== 0 && s.availability !== false && s.availability !== "unavailable";

            return (
              <div
                key={fav.id}
                className={`tl-property-card${isRemoving ? " tl-property-card--removing" : ""}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Image */}
                <div className="tl-property-card__img-wrap" onClick={() => navigate(`/client/service/${s.id}`)}>
                  {s.images?.[0]?.name ? (
                    <img
                      className="tl-property-card__img"
                      src={`${fileUrl}uploads/services/small/${s.images[0].name}`}
                      alt={s.title}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <div className="tl-property-card__no-img">
                      <span style={{ fontSize: "2.5rem" }}>🏠</span>
                      <span>Aucune photo</span>
                    </div>
                  )}

                  {/* Badges */}
                  {s.type && <span className="tl-property-card__type-badge">{s.type}</span>}
                  <span className={`tl-property-card__avail-badge${!isAvailable ? " tl-property-card__avail-badge--unavailable" : ""}`}>
                    {isAvailable ? "✓ Disponible" : "✗ Indisponible"}
                  </span>

                  {/* Bouton retrait */}
                  <button
                    className="tl-property-card__remove"
                    onClick={(e) => { e.stopPropagation(); handleRemove(fav.id, s.id); }}
                    title="Retirer des favoris"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" width="15" height="15">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </div>

                {/* Corps */}
                <div className="tl-property-card__body">
                  <h3 className="tl-property-card__title">{s.title}</h3>
                  {s.location && (
                    <p className="tl-property-card__location">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                      {s.location}
                    </p>
                  )}
                  {s.short_description && (
                    <p className="tl-property-card__desc">
                      {s.short_description.length > 80 ? s.short_description.slice(0, 80) + "..." : s.short_description}
                    </p>
                  )}

                  <div className="tl-property-card__footer">
                    <div>
                      {s.rental_type === 'daily' ? (
                        <>
                          <span className="tl-property-card__price-amount">{parseFloat(s.price_per_day || 0).toFixed(0)} DT</span>
                          <span className="tl-property-card__price-unit"> / jour</span>
                        </>
                      ) : s.rental_type === 'monthly' ? (
                        <>
                          <span className="tl-property-card__price-amount">{parseFloat(s.price_per_month || 0).toFixed(0)} DT</span>
                          <span className="tl-property-card__price-unit"> / mois</span>
                        </>
                      ) : s.rental_type === 'both' ? (
                        <>
                          <span className="tl-property-card__price-amount">{parseFloat(s.price_per_day || 0).toFixed(0)} DT</span>
                          <span className="tl-property-card__price-unit"> / jour</span>
                        </>
                      ) : (
                        <>
                          <span className="tl-property-card__price-amount">{parseFloat(s.price_per_month || s.price_per_day || 0).toFixed(0)} DT</span>
                          <span className="tl-property-card__price-unit"> / mois</span>
                        </>
                      )}
                    </div>
                    <button
                      className="tl-btn tl-btn--primary tl-btn--sm"
                      disabled={!isAvailable}
                      onClick={() => navigate(`/client/details/${s.id}`)}
                    >
                      {isAvailable ? "Réserver →" : "Indisponible"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientFavoritesPage;