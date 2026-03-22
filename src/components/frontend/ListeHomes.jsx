import React, { useState, useEffect } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import Header from "../common/Header";
import Footer from "../common/footer";
import SponsorsBar from "../common/SponsorsBar";
import "../../css/ListeHomes.css";

// ── Image Carousel ────────────────────────────────────────────────────────────
const ImageCarousel = ({ images, title }) => {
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
      <div className="lh-carousel lh-carousel--empty">
        <span className="lh-carousel__placeholder">🏠</span>
        <span className="lh-carousel__placeholder-text">Aucune photo</span>
      </div>
    );
  }

  return (
    <div className="lh-carousel">
      <img
        className="lh-carousel__img"
        src={`${fileUrl}uploads/services/small/${images[idx].name}`}
        alt={title || "Hébergement"}
        onError={(e) => { e.target.style.display = "none"; }}
      />
      {images.length > 1 && (
        <>
          <button
            className="lh-carousel__btn lh-carousel__btn--prev"
            onClick={prev}
            aria-label="Image précédente"
          >
            ‹
          </button>
          <button
            className="lh-carousel__btn lh-carousel__btn--next"
            onClick={next}
            aria-label="Image suivante"
          >
            ›
          </button>
          <div className="lh-carousel__dots">
            {images.map((_, i) => (
              <button
                key={i}
                className={`lh-carousel__dot${i === idx ? " active" : ""}`}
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
  <div className="lh-card lh-card--skeleton">
    <div className="lh-skeleton" style={{ height: 240 }} />
    <div className="lh-card__body">
      <div className="lh-skeleton" style={{ height: 16, width: "72%", borderRadius: 8 }} />
      <div className="lh-skeleton" style={{ height: 13, width: "46%", borderRadius: 8, marginTop: 6 }} />
      <div className="lh-skeleton" style={{ height: 12, width: "92%", borderRadius: 8, marginTop: 8 }} />
      <div className="lh-skeleton" style={{ height: 12, width: "76%", borderRadius: 8, marginTop: 4 }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
        <div className="lh-skeleton" style={{ height: 26, width: "36%", borderRadius: 8 }} />
        <div className="lh-skeleton" style={{ height: 36, width: "38%", borderRadius: 999 }} />
      </div>
    </div>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
const ListeHomes = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search form state
  const [address, setAddress] = useState("");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  // Applied filters state
  const [activeAddress, setActiveAddress] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const res = await fetch(apiUrl + "get-services");
        const result = await res.json();
        const list = Array.isArray(result) ? result : result.data || [];
        if (list.length > 0) console.log("[API] service sample:", { status: list[0].status, availability: list[0].availability });
        setServices(list);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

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
    <>
      <Header />

      {/* ── Mini hero ──────────────────────────────────────────────────── */}
      <section className="lh-hero">
        <div className="lh-hero__inner">
          <span className="lh-hero__tag">TUNILOC</span>
          <h1 className="lh-hero__title">Trouvez votre hébergement idéal</h1>
          <p className="lh-hero__sub">
            Appartements, villas et maisons soigneusement sélectionnés à travers toute la Tunisie.
          </p>
        </div>
      </section>

      {/* ── Search engine ──────────────────────────────────────────────── */}
      <section className="lh-search-wrap">
        <form className="lh-search-bar" onSubmit={handleSearch}>

          {/* Adresse */}
          <div className="lh-search-field lh-search-field--lg">
            <label className="lh-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              Adresse
            </label>
            <input
              className="lh-search-input"
              type="text"
              placeholder="À proximité"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="lh-search-divider" />

          {/* Arrivée */}
          <div className="lh-search-field">
            <label className="lh-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Arrivée
            </label>
            <input
              className="lh-search-input"
              type="date"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
            />
          </div>

          <div className="lh-search-divider" />

          {/* Départ */}
          <div className="lh-search-field">
            <label className="lh-search-label">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Départ
            </label>
            <input
              className="lh-search-input"
              type="date"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
            />
          </div>

          <div className="lh-search-divider" />

          {/* Adultes + Enfants */}
          <div className="lh-search-field lh-search-field--guests">
            <div className="lh-guests-pair">
              <div className="lh-guest-block">
                <label className="lh-search-label">Adultes</label>
                <div className="lh-stepper">
                  <button type="button" className="lh-stepper__btn" onClick={() => setAdults((a) => Math.max(1, a - 1))}>−</button>
                  <span className="lh-stepper__val">{adults}</span>
                  <button type="button" className="lh-stepper__btn" onClick={() => setAdults((a) => Math.min(20, a + 1))}>+</button>
                </div>
              </div>
              <div className="lh-stepper-vdivider" />
              <div className="lh-guest-block">
                <label className="lh-search-label">Enfants</label>
                <div className="lh-stepper">
                  <button type="button" className="lh-stepper__btn" onClick={() => setChildren((c) => Math.max(0, c - 1))}>−</button>
                  <span className="lh-stepper__val">{children}</span>
                  <button type="button" className="lh-stepper__btn" onClick={() => setChildren((c) => Math.min(10, c + 1))}>+</button>
                </div>
              </div>
            </div>
          </div>

          {/* Bouton rechercher */}
          <button className="lh-search-btn" type="submit">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            Rechercher
          </button>
        </form>
      </section>

      {/* ── Filters + result count ──────────────────────────────────────── */}
      <section className="lh-filters-wrap">
        <div className="lh-filters-inner">
          <div className="lh-chips">
            {TYPES.map((t) => (
              <button
                key={t}
                className={`lh-chip${typeFilter === t ? " active" : ""}`}
                onClick={() => setTypeFilter(t)}
              >
                {t === "Tous" ? "🏘️" : t === "Villa" ? "🏖️" : t === "Appartement" ? "🏢" : "🏠"} {t}
                <span className="lh-chip__count">
                  {t === "Tous" ? services.length : services.filter((s) => s.type === t).length}
                </span>
              </button>
            ))}
          </div>
          <div className="lh-result-info">
            {loading ? (
              <span>Chargement…</span>
            ) : hasActiveFilter ? (
              <span>
                <strong>{filtered.length}</strong> résultat{filtered.length !== 1 ? "s" : ""}
                {activeAddress && <> pour «&nbsp;<em>{activeAddress}</em>&nbsp;»</>}
                <button className="lh-reset-btn" onClick={handleReset}>✕ Effacer</button>
              </span>
            ) : (
              <span>
                <strong>{services.length}</strong> hébergement{services.length !== 1 ? "s" : ""} disponibles
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Properties grid ────────────────────────────────────────────── */}
      <section className="lh-grid-section">
        <div className="lh-grid-inner">
          {loading ? (
            <div className="lh-grid">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="lh-grid">
              <div className="lh-empty">
                <span className="lh-empty__icon">🔍</span>
                <h3 className="lh-empty__title">Aucun résultat trouvé</h3>
                <p className="lh-empty__sub">Essayez d'autres mots-clés ou modifiez vos filtres.</p>
                <button className="lh-reset-full-btn" onClick={handleReset}>Réinitialiser la recherche</button>
              </div>
            </div>
          ) : (
            <div className="lh-grid">
              {filtered.map((s, i) => {
                const isReserved = s.availability === "reserved";
                const isAvailable = s.availability === "available" && !isReserved;
                const availableFrom = s.end_date || s.reserved_until || null;

                return (
                  <div
                    key={s.id || i}
                    className="lh-card"
                    style={{ animationDelay: `${Math.min(i, 9) * 60}ms` }}
                  >
                    {/* Image carousel zone */}
                    <div className="lh-card__img-wrap">
                      <ImageCarousel images={s.images || []} title={s.title} />
                      {s.type && (
                        <span className="lh-badge lh-badge--type">{s.type}</span>
                      )}
                      <span
                        className={`lh-badge lh-badge--avail${
                          isReserved ? " reserved" : !isAvailable ? " unavailable" : ""
                        }`}
                      >
                        {isAvailable
                          ? "✓ Disponible"
                          : isReserved
                            ? "🔒 Réservé"
                            : "✗ Indisponible"}
                      </span>
                    </div>

                    {/* Card body */}
                    <div className="lh-card__body">
                      <h3 className="lh-card__title">{s.title}</h3>

                      {(s.localisation || s.location) && (
                        <p className="lh-card__location">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                          </svg>
                          {s.localisation || s.location}
                        </p>
                      )}

                      {s.short_description && s.short_description !== "NULL" && (
                        <p className="lh-card__desc">
                          {s.short_description.length > 88
                            ? s.short_description.slice(0, 88) + "…"
                            : s.short_description}
                        </p>
                      )}

                      {isReserved && (
                        <div className="lh-card__reserved">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          Disponible{" "}
                          {availableFrom
                            ? `dès ${new Date(availableFrom).toLocaleDateString("fr-TN", { day: "2-digit", month: "short", year: "numeric" })}`
                            : "prochainement"}
                        </div>
                      )}

                      <div className="lh-card__footer">
                        <div className="lh-card__price">
                          {s.rental_type === 'daily' ? (
                            <>
                              <span className="lh-card__price-amount">
                                {parseFloat(s.price_per_day || 0).toFixed(0)} DT
                              </span>
                              <span className="lh-card__price-unit">/jour</span>
                            </>
                          ) : s.rental_type === 'monthly' ? (
                            <>
                              <span className="lh-card__price-amount">
                                {parseFloat(s.price_per_month || 0).toFixed(0)} DT
                              </span>
                              <span className="lh-card__price-unit">/mois</span>
                            </>
                          ) : s.rental_type === 'both' ? (
                            <>
                              <span className="lh-card__price-amount">
                                {parseFloat(s.price_per_day || 0).toFixed(0)} DT
                              </span>
                              <span className="lh-card__price-unit">/jour</span>
                            </>
                          ) : (
                            <>
                              <span className="lh-card__price-amount">
                                {parseFloat(s.price_per_month || s.price_per_day || 0).toFixed(0)} DT
                              </span>
                              <span className="lh-card__price-unit">/mois</span>
                            </>
                          )}
                        </div>
                        <Link to={`/service/${s.id}`} className="lh-card__cta">
                          Voir détails
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <SponsorsBar />
      <Footer />
    </>
  );
};

export default ListeHomes;