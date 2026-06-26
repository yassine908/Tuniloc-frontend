import React, { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { apiUrl, fileUrl, token } from "../../../common/http";
import MapView from "../../../common/Services/MapView";
import "./ClientListingsPage.css";

// ── Image Carousel ────────────────────────────────────────────────────────────
const TLCarousel = ({ images, title }) => {
  const [idx, setIdx] = useState(0);

  const prev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIdx((i) => (i - 1 + images.length) % images.length);
  };
  const next = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIdx((i) => (i + 1) % images.length);
  };

  if (!images || images.length === 0) {
    return (
      <div className="tl-carousel tl-carousel--empty">
        <span className="tl-carousel__placeholder">🏠</span>
        <span className="tl-carousel__empty-text">Aucune photo</span>
      </div>
    );
  }

  return (
    <div className="tl-carousel">
      <img
        className="tl-carousel__img"
        src={`${fileUrl}uploads/services/small/${images[idx].name}`}
        alt={title || "Hébergement"}
        onError={(e) => { e.target.style.display = "none"; }}
      />
      {images.length > 1 && (
        <>
          <button className="tl-carousel__btn tl-carousel__btn--prev" onClick={prev} aria-label="Précédent">‹</button>
          <button className="tl-carousel__btn tl-carousel__btn--next" onClick={next} aria-label="Suivant">›</button>
          <div className="tl-carousel__dots">
            {images.map((_, i) => (
              <button
                key={i}
                className={`tl-carousel__dot${i === idx ? " active" : ""}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIdx(i); }}
                aria-label={`Photo ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ── Skeleton Card ─────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="tl-lc-card tl-lc-card--skeleton">
    <div className="tl-skeleton" style={{ height: 240 }} />
    <div className="tl-lc-card__body">
      <div className="tl-skeleton" style={{ height: 16, width: "72%", borderRadius: 8 }} />
      <div className="tl-skeleton" style={{ height: 12, width: "46%", borderRadius: 8, marginTop: 6 }} />
      <div className="tl-skeleton" style={{ height: 12, width: "88%", borderRadius: 8, marginTop: 8 }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
        <div className="tl-skeleton" style={{ height: 26, width: "35%", borderRadius: 8 }} />
        <div className="tl-skeleton" style={{ height: 34, width: "38%", borderRadius: 999 }} />
      </div>
    </div>
  </div>
);

const ClientListingsPage = () => {
  const navigate = useNavigate();
  const { darkMode } = useOutletContext?.() || {};

  const [services, setServices] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [hoveredServiceId, setHoveredServiceId] = useState(null);

  // Search form state
  const [address, setAddress] = useState("");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [activeAddress, setActiveAddress] = useState("");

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
      } catch { /* ignore favorites fetch errors */ }
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    const onFavoritesChanged = (event) => {
      const rawServiceId = event?.detail?.serviceId;
      const isFavorite = event?.detail?.isFavorite;
      const serviceId = Number(rawServiceId);

      if (!Number.isFinite(serviceId) || typeof isFavorite !== "boolean") {
        return;
      }

      setFavorites((prev) => {
        if (isFavorite) {
          return prev.includes(serviceId) ? prev : [...prev, serviceId];
        }
        return prev.filter((id) => id !== serviceId);
      });
    };

    window.addEventListener("favorites:changed", onFavoritesChanged);
    return () => window.removeEventListener("favorites:changed", onFavoritesChanged);
  }, []);

  const toggleFavorite = async (serviceId) => {
    const isFav = favorites.includes(serviceId);
    setFavorites((prev) =>
      isFav ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
    try {
      if (isFav) {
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
      setFavorites((prev) =>
        isFav ? [...prev, serviceId] : prev.filter((id) => id !== serviceId)
      );
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveAddress(address.trim());
    setTypeFilter("Tous");
  };

  const handleReset = () => {
    setAddress("");
    setArrival("");
    setDeparture("");
    setAdults(2);
    setChildren(0);
    setActiveAddress("");
    setTypeFilter("Tous");
  };

  const TYPES = ["Tous", "Villa", "Appartement", "Maison"];

  const filtered = services.filter((s) => {
    const loc = (s.localisation || s.location || "").toLowerCase();
    const matchAddress =
      !activeAddress ||
      loc.includes(activeAddress.toLowerCase()) ||
      (s.title || "").toLowerCase().includes(activeAddress.toLowerCase());
    const matchType = typeFilter === "Tous" || s.type === typeFilter;
    return matchAddress && matchType;
  });

  const hasActiveFilter = activeAddress !== "" || typeFilter !== "Tous";

  return (
    <div className={`tl-page${darkMode ? " tl-dark" : ""}`}>

      {/* ── Search header ── */}
      <div className="tl-lc-search-wrap">
        <form className="tl-lc-search-bar" onSubmit={handleSearch}>

          {/* Adresse */}
          <div className="tl-lc-search-field tl-lc-search-field--lg">
            <label className="tl-lc-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              Adresse
            </label>
            <input className="tl-lc-search-input" type="text" placeholder="Ville, quartier…"
              value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          <div className="tl-lc-search-divider" />

          {/* Arrivée */}
          <div className="tl-lc-search-field">
            <label className="tl-lc-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Arrivée
            </label>
            <input className="tl-lc-search-input" type="date" value={arrival}
              onChange={(e) => setArrival(e.target.value)} />
          </div>

          <div className="tl-lc-search-divider" />

          {/* Départ */}
          <div className="tl-lc-search-field">
            <label className="tl-lc-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Départ
            </label>
            <input className="tl-lc-search-input" type="date" value={departure}
              onChange={(e) => setDeparture(e.target.value)} />
          </div>

          <div className="tl-lc-search-divider" />

          {/* Adultes + Enfants */}
          <div className="tl-lc-search-field tl-lc-search-field--guests">
            <div className="tl-lc-guests-pair">
              <div className="tl-lc-guest-block">
                <label className="tl-lc-search-label">Adultes</label>
                <div className="tl-lc-stepper">
                  <button type="button" className="tl-lc-stepper__btn" onClick={() => setAdults((a) => Math.max(1, a - 1))}>−</button>
                  <span className="tl-lc-stepper__val">{adults}</span>
                  <button type="button" className="tl-lc-stepper__btn" onClick={() => setAdults((a) => Math.min(20, a + 1))}>+</button>
                </div>
              </div>
              <div className="tl-lc-stepper-vdiv" />
              <div className="tl-lc-guest-block">
                <label className="tl-lc-search-label">Enfants</label>
                <div className="tl-lc-stepper">
                  <button type="button" className="tl-lc-stepper__btn" onClick={() => setChildren((c) => Math.max(0, c - 1))}>−</button>
                  <span className="tl-lc-stepper__val">{children}</span>
                  <button type="button" className="tl-lc-stepper__btn" onClick={() => setChildren((c) => Math.min(10, c + 1))}>+</button>
                </div>
              </div>
            </div>
          </div>

          <button className="tl-lc-search-btn" type="submit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            Rechercher
          </button>
        </form>
      </div>

      {/* ── Map section (same integration pattern as ListeHomes) ── */}
      <section className="tl-lc-map-section" aria-label="Carte des hébergements">
        <div className="tl-lc-map-topbar">
          <p className="tl-lc-map-title">Explorer les hébergements sur la carte</p>
          <span className="tl-lc-map-count">
            {services.length} bien{services.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="tl-lc-map-frame">
          <MapView
            services={services}
            height="100%"
            hoveredServiceId={hoveredServiceId}
            linkPrefix="/client/service"
          />
        </div>
      </section>

      {/* ── Filters + result count ── */}
      <div className="tl-lc-filters-wrap">
        <div className="tl-lc-filters-inner">
          <div className="tl-lc-chips">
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
          <div className="tl-lc-result-info">
            {loading ? (
              <span>Chargement…</span>
            ) : hasActiveFilter ? (
              <span>
                <strong>{filtered.length}</strong> résultat{filtered.length !== 1 ? "s" : ""}
                {activeAddress && <> pour «&nbsp;<em>{activeAddress}</em>&nbsp;»</>}
                <button className="tl-lc-reset-btn" onClick={handleReset}>✕ Effacer</button>
              </span>
            ) : (
              <span><strong>{services.length}</strong> hébergement{services.length !== 1 ? "s" : ""}</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Properties grid ── */}
      <div className="tl-lc-grid-section">
        <div className="tl-lc-grid-inner">
          {loading ? (
            <div className="tl-lc-grid">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="tl-lc-grid">
              <div className="tl-lc-empty">
                <span className="tl-lc-empty__icon">🔍</span>
                <h3 className="tl-lc-empty__title">Aucun résultat trouvé</h3>
                <p className="tl-lc-empty__sub">Essayez d'autres mots-clés ou modifiez vos filtres.</p>
                <button className="tl-btn tl-btn--primary" onClick={handleReset}>Réinitialiser la recherche</button>
              </div>
            </div>
          ) : (
            <div className="tl-lc-grid">
              {filtered.map((s, i) => {
                const isFav = favorites.includes(s.id);
                const isReserved = s.availability === "reserved";
                const isAvailable = s.availability === "available" && !isReserved;
                const availableFrom = s.end_date || s.reserved_until || null;
                return (
                  <div
                    key={s.id || i}
                    className="tl-lc-card"
                    style={{ animationDelay: `${Math.min(i, 9) * 55}ms` }}
                    onMouseEnter={() => setHoveredServiceId(s.id)}
                    onMouseLeave={() => setHoveredServiceId(null)}
                  >

                    {/* Image carousel zone */}
                    <div className="tl-lc-card__img-wrap" onClick={() => navigate(`/client/service/${s.id}`)}>
                      <TLCarousel images={s.images || []} title={s.title} />

                      {/* Badges */}
                      {s.type && <span className="tl-lc-badge tl-lc-badge--type">{s.type}</span>}
                      <span className={`tl-lc-badge tl-lc-badge--avail${isReserved ? " reserved" : !isAvailable ? " unavailable" : ""}`}>
                        {isAvailable ? "✓ Disponible" : isReserved ? "🔒 Réservé" : "✗ Indisponible"}
                      </span>

                      {/* Favorite button */}
                      <button
                        className={`tl-lc-fav${isFav ? " tl-lc-fav--active" : ""}`}
                        onClick={(e) => { e.stopPropagation(); toggleFavorite(s.id); }}
                        title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                      >
                        <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" width="16" height="16">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                    </div>

                    {/* Card body */}
                    <div className="tl-lc-card__body">
                      <h3 className="tl-lc-card__title">{s.title}</h3>
                      {(s.localisation || s.location) && (
                        <p className="tl-lc-card__location">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                          </svg>
                          {s.localisation || s.location}
                        </p>
                      )}
                      {s.short_description && s.short_description !== "NULL" && (
                        <p className="tl-lc-card__desc">
                          {s.short_description.length > 85
                            ? s.short_description.slice(0, 85) + "…"
                            : s.short_description}
                        </p>
                      )}

                      {isReserved && (
                        <div className="tl-lc-card__reserved">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          Disponible{" "}
                          {availableFrom
                            ? `dès ${new Date(availableFrom).toLocaleDateString("fr-TN", { day: "2-digit", month: "short", year: "numeric" })}`
                            : "prochainement"}
                        </div>
                      )}

                      <div className="tl-lc-card__footer">
                        <div className="tl-lc-card__price">
                          {s.rental_type === 'daily' ? (
                            <>
                              <span className="tl-lc-card__price-amount">{parseFloat(s.price_per_day || 0).toFixed(0)} DT</span>
                              <span className="tl-lc-card__price-unit">/jour</span>
                            </>
                          ) : s.rental_type === 'monthly' ? (
                            <>
                              <span className="tl-lc-card__price-amount">{parseFloat(s.price_per_month || 0).toFixed(0)} DT</span>
                              <span className="tl-lc-card__price-unit">/mois</span>
                            </>
                          ) : s.rental_type === 'both' ? (
                            <>
                              <span className="tl-lc-card__price-amount">{parseFloat(s.price_per_day || 0).toFixed(0)} DT</span>
                              <span className="tl-lc-card__price-unit">/jour</span>
                            </>
                          ) : (
                            <>
                              <span className="tl-lc-card__price-amount">{parseFloat(s.price_per_month || s.price_per_day || 0).toFixed(0)} DT</span>
                              <span className="tl-lc-card__price-unit">/mois</span>
                            </>
                          )}
                        </div>
                        <button
                          className="tl-btn tl-btn--primary tl-btn--sm"
                          onClick={() => navigate(`/client/details/${s.id}`)}
                        >
                          Voir détails
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ClientListingsPage;