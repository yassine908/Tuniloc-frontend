import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useOutletContext } from "react-router-dom";
import { apiUrl, fileUrl, token } from "../common/http";
import "../../css/ClientInterface/ClientListingsPage.css";

const ClientListingsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { darkMode } = useOutletContext?.() || {};

  const [services, setServices] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("Tous");

  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [svcRes, favRes] = await Promise.all([
          fetch(`${apiUrl}get-services`, {
            headers: { Accept: "application/json", Authorization: "Bearer " + token() },
          }),
          fetch(`${apiUrl}favorites`, {
            headers: { Accept: "application/json", Authorization: "Bearer " + token() },
          }),
        ]);
        const svcData = await svcRes.json();
        const favData = await favRes.json();
        // Backend retourne { data: [...] } ou tableau direct
        const svcList = svcData.data || svcData || [];
        setServices(Array.isArray(svcList) ? svcList : []);
        // Backend retourne { data: [{id, service_id, service}] }
        const favList = favData.data || favData || [];
        const favIds = Array.isArray(favList)
          ? favList.map((f) => f.service_id ?? f.id)
          : [];
        setFavorites(favIds);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const toggleFavorite = async (serviceId) => {
    const isFav = favorites.includes(serviceId);
    // Optimistic update
    setFavorites((prev) =>
      isFav ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
    try {
      if (isFav) {
        // DELETE /favorites/{serviceId} — le backend cherche par service_id
        const res = await fetch(`${apiUrl}favorites/${serviceId}`, {
          method: "DELETE",
          headers: { Authorization: "Bearer " + token() },
        });
        if (!res.ok) throw new Error("DELETE failed");
      } else {
        const res = await fetch(`${apiUrl}favorites`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
          body: JSON.stringify({ service_id: serviceId }),
        });
        if (!res.ok) throw new Error("POST failed");
      }
    } catch {
      // Rollback en cas d'erreur
      setFavorites((prev) =>
        isFav ? [...prev, serviceId] : prev.filter((id) => id !== serviceId)
      );
    }
  };

  const TYPES = ["Tous", "Villa", "Appartement", "Maison"];

  const filtered = services.filter((s) => {
    const loc = s.localisation || s.location || "";
    const matchSearch =
      !searchQuery ||
      s.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(s.price || "").includes(searchQuery);
    const matchType = typeFilter === "Tous" || s.type === typeFilter;
    return matchSearch && matchType;
  });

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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="26" height="26">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Hébergements
          </h1>
          <p className="tl-page-sub">
            {searchQuery
              ? `${filtered.length} résultat${filtered.length !== 1 ? "s" : ""} pour « ${searchQuery} »`
              : `${services.length} hébergement${services.length !== 1 ? "s" : ""} disponibles`}
          </p>
        </div>
      </div>

      {/* ── Filtres par type ── */}
      <div className="tl-filter-bar">
        {TYPES.map((t) => (
          <button
            key={t}
            className={`tl-chip${typeFilter === t ? " tl-chip--active" : ""}`}
            onClick={() => setTypeFilter(t)}
          >
            {t === "Tous" ? "🏘️" : t === "Villa" ? "🏖️" : t === "Appartement" ? "🏢" : "🏠"} {t}
            <span className="tl-chip__count">
              {t === "Tous" ? services.length : services.filter((s) => s.type === t).length}
            </span>
          </button>
        ))}
      </div>

      {/* ── Grille ── */}
      {loading ? (
        <div className="tl-listings-grid">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="tl-card">
          <div className="tl-state-center">
            <span style={{ fontSize: "3.5rem", animation: "tl-float 3s ease-in-out infinite" }}>🔍</span>
            <h3 style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--c-text)", letterSpacing: "-.3px" }}>
              Aucun résultat trouvé
            </h3>
            <p style={{ color: "var(--c-sub)", fontSize: ".875rem", lineHeight: 1.65 }}>
              Essayez d'autres mots-clés ou modifiez vos filtres.
            </p>
          </div>
        </div>
      ) : (
        <div className="tl-listings-grid">
          {filtered.map((s, i) => {
            const isFav = favorites.includes(s.id);
            const isAvailable = s.availability !== 0 && s.availability !== false && s.availability !== "unavailable";
            return (
              <div key={s.id} className="tl-property-card" style={{ animationDelay: `${i * 55}ms` }}>
                {/* Zone image */}
                <div className="tl-property-card__img-wrap">
                  {s.image ? (
                    <img
                      className="tl-property-card__img"
                      src={`${fileUrl}uploads/services/small/${s.image}`}
                      alt={s.title}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <div className="tl-property-card__no-img">
                      <span style={{ fontSize: "2.5rem" }}>🏠</span>
                      <span>Aucune photo</span>
                    </div>
                  )}

                  {/* Overlay hover */}
                  <div className="tl-property-card__overlay"
                    onClick={() => navigate(`/client/service/${s.id}`)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>Voir les détails</span>
                  </div>

                  {/* Badges */}
                  {s.type && <span className="tl-property-card__type-badge">{s.type}</span>}
                  <span className={`tl-property-card__avail-badge${!isAvailable ? " tl-property-card__avail-badge--unavailable" : ""}`}>
                    {isAvailable ? "✓ Disponible" : "✗ Indisponible"}
                  </span>

                  {/* Bouton favori */}
                  <button
                    className={`tl-property-card__fav${isFav ? " tl-property-card__fav--active" : ""}`}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(s.id); }}
                    title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                  >
                    <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" width="16" height="16">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </div>

                {/* Corps */}
                <div className="tl-property-card__body">
                  <h3 className="tl-property-card__title">{s.title}</h3>
                  {(s.localisation || s.location) && (
                    <p className="tl-property-card__location">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                      {s.localisation || s.location}
                    </p>
                  )}
                  {s.short_description && (
                    <p className="tl-property-card__desc">
                      {s.short_description.length > 80
                        ? s.short_description.slice(0, 80) + "..."
                        : s.short_description}
                    </p>
                  )}

                  {/* Pied de carte */}
                  <div className="tl-property-card__footer">
                    <div>
                      <span className="tl-property-card__price-amount">{parseFloat(s.price || 0).toFixed(0)} DT</span>
                      <span className="tl-property-card__price-unit"> / mois</span>
                    </div>
                    <button
                      className="tl-btn tl-btn--primary tl-btn--sm"
                      onClick={() => navigate(`/client/details/${s.id}`)}
                      disabled={!isAvailable}
                    >
                      {isAvailable ? "Voir →" : "Indisponible"}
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

export default ClientListingsPage;