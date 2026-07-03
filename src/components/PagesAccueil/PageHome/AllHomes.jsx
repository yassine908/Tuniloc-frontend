import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { httpGet } from "../../common/http";
import { serviceImageUrl } from "../../common/cloudinaryUrl";
import Header from "../../common/Header/Header.jsx";
import Footer from "../../common/Footer/footer.jsx";
import MapView from "../../common/Services/MapView";
import "./AllHomes.css";

// ── ImageCarousel ─────────────────────────────────────────────────────────────
const ImageCarousel = ({ images, title }) => {
  const [idx, setIdx] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="lh-car lh-car--empty">
        <i className="bi bi-image lh-car__icon" />
      </div>
    );
  }

  // Resolve optimised Cloudinary URLs once per render so each image
  // points to the correct asset (no shared static fallback anymore).
  const urls = images
    .map((img) => serviceImageUrl(img, "small"))
    .filter(Boolean);

  if (urls.length === 0) {
    return (
      <div className="lh-car lh-car--empty">
        <i className="bi bi-image lh-car__icon" />
      </div>
    );
  }

  const safeIdx = Math.min(idx, urls.length - 1);
  const prev = (e) => { e.stopPropagation(); setIdx((i) => (i - 1 + urls.length) % urls.length); };
  const next = (e) => { e.stopPropagation(); setIdx((i) => (i + 1) % urls.length); };

  return (
    <div className="lh-car">
      <img
        className="lh-car__img"
        src={urls[safeIdx]}
        alt={title}
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.visibility = "hidden";
        }}
        loading="lazy"
        decoding="async"
      />
      {urls.length > 1 && (
        <>
          <button className="lh-car__btn lh-car__btn--l" onClick={prev} aria-label="Précédent">‹</button>
          <button className="lh-car__btn lh-car__btn--r" onClick={next} aria-label="Suivant">›</button>
          <div className="lh-car__dots">
            {urls.map((_, i) => (
              <span
                key={i}
                className={`lh-car__dot${i === safeIdx ? " active" : ""}`}
                onClick={(e) => { e.stopPropagation(); setIdx(i); }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ── SkeletonCard ──────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="lh-card lh-card--skel">
    <div className="lh-skel" style={{ height: 220 }} />
    <div className="lh-card__body">
      <div className="lh-skel lh-skel--text" style={{ width: "70%" }} />
      <div className="lh-skel lh-skel--text" style={{ width: "45%", marginTop: 6 }} />
      <div className="lh-skel lh-skel--text" style={{ width: "90%", marginTop: 8 }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
        <div className="lh-skel" style={{ width: "35%", height: 24, borderRadius: 8 }} />
        <div className="lh-skel" style={{ width: "38%", height: 32, borderRadius: 999 }} />
      </div>
    </div>
  </div>
);

// ── ListeHomes ────────────────────────────────────────────────────────────────
const ListeHomes = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices]                 = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [hoveredServiceId, setHoveredServiceId] = useState(null);

  // Search form — initialized from URL params
  const [address,   setAddress]   = useState(() => searchParams.get("address") || "");
  const [arrival,   setArrival]   = useState("");
  const [departure, setDeparture] = useState("");
  const [adults,    setAdults]    = useState(2);
  const [children,  setChildren]  = useState(0);

  // Active filters — initialized from URL params
  const [activeAddress, setActiveAddress] = useState(() => searchParams.get("address") || "");
  const [activeType, setActiveType]       = useState(() => searchParams.get("type") || "");
  const [activePrice, setActivePrice]     = useState(() => searchParams.get("price") || "");

  /* ── Fetch ── */
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res  = await httpGet(`get-services`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.data || [];
        setServices(list);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ── Filter ── */
  const filtered = services.filter((s) => {
    // 1. Address / Localisation filter
    if (activeAddress) {
      const q = activeAddress.toLowerCase();
      const matchAddress = 
        (s.localisation || "").toLowerCase().includes(q) ||
        (s.title        || "").toLowerCase().includes(q);
      if (!matchAddress) return false;
    }

    // 2. Property Type filter
    if (activeType) {
      const matchType = (s.type || "").toLowerCase() === activeType.toLowerCase();
      if (!matchType) return false;
    }

    // 3. Price Range filter
    if (activePrice) {
      const priceVal = parseFloat(s.price_per_day || s.price_per_month || 0);
      if (activePrice === "<100" && priceVal >= 100) return false;
      if (activePrice === "100-300" && (priceVal < 100 || priceVal > 300)) return false;
      if (activePrice === "300-600" && (priceVal < 300 || priceVal > 600)) return false;
      if (activePrice === "600+" && priceVal < 600) return false;
    }

    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveAddress(address.trim());
  };

  const handleReset = () => {
    setAddress("");
    setArrival("");
    setDeparture("");
    setAdults(2);
    setChildren(0);
    setActiveAddress("");
    setActiveType("");
    setActivePrice("");
    setSearchParams(new URLSearchParams());
  };

  /* ── Render ── */
  return (
    <>
      <Header />

      {/* ══ 1. SECTION MAP (pleine largeur, 65vh) ══════════════════════ */}
      <section className="lh-map-section">

        {/* Carte Leaflet — reçoit la liste COMPLÈTE (pas filtered) */}
        <MapView
          services={services}
          height="100%"
          hoveredServiceId={hoveredServiceId}
          linkPrefix="/service"
        />

        {/* ── Search bar flottante ── */}
        <div className="lh-search-wrap">
          <form className="lh-search-bar" onSubmit={handleSearch}>

            <div className="lh-sf lh-sf--lg">
              <label className="lh-sf__label">Adresse</label>
              <input
                className="lh-sf__input"
                type="text"
                placeholder="Ville, quartier…"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="lh-sdiv" />

            <div className="lh-sf">
              <label className="lh-sf__label">Arrivée</label>
              <input
                className="lh-sf__input"
                type="date"
                value={arrival}
                onChange={(e) => setArrival(e.target.value)}
              />
            </div>

            <div className="lh-sdiv" />

            <div className="lh-sf">
              <label className="lh-sf__label">Départ</label>
              <input
                className="lh-sf__input"
                type="date"
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
              />
            </div>

            <div className="lh-sdiv" />

            <div className="lh-sf lh-sf--guests">
              <label className="lh-sf__label">Voyageurs</label>
              <div className="lh-sf__guestval">
                {adults + children} voyageur{adults + children > 1 ? "s" : ""}
              </div>
            </div>

            <button className="lh-search-btn" type="submit">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Rechercher
            </button>

          </form>
        </div>
      </section>

      {/* ══ 2. SECTION HOMES GRID ══════════════════════════════════════ */}
      <section className="lh-homes-section">
        <div className="container">

          {/* Header compact */}
          {!loading && (
            <div className="lh-grid-header">
              <span className="lh-grid-count">
                {filtered.length} hébergement{filtered.length !== 1 ? "s" : ""}
                {activeAddress && <> · <em>📍 {activeAddress}</em></>}
                {activeType && <> · <em>🏠 {activeType}</em></>}
                {activePrice && <> · <em>💰 {activePrice === "<100" ? "< 100 DT" : activePrice === "100-300" ? "100 - 300 DT" : activePrice === "300-600" ? "300 - 600 DT" : "600 DT+"}</em></>}
              </span>
              {(activeAddress || activeType || activePrice) && (
                <button className="lh-reset-btn" onClick={handleReset}>✕ Effacer</button>
              )}
            </div>
          )}

          {/* Grille */}
          <div className="lh-grid">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            ) : filtered.length === 0 ? (
              <div className="lh-empty">
                <span className="lh-empty__icon">🔍</span>
                <h3 className="lh-empty__title">Aucun résultat trouvé</h3>
                <p className="lh-empty__sub">Essayez d'autres mots-clés.</p>
                <button className="lh-reset-full-btn" onClick={handleReset}>Réinitialiser</button>
              </div>
            ) : (
              filtered.map((s, i) => {
                const isAvailable = s.availability === "available";
                return (
                  <div
                    key={s.id || i}
                    className="lh-card"
                    style={{ cursor: "pointer", animationDelay: `${Math.min(i, 8) * 60}ms` }}
                    onMouseEnter={() => setHoveredServiceId(s.id)}
                    onMouseLeave={() => setHoveredServiceId(null)}
                    onClick={() => navigate(`/service/${s.id}`)}
                  >
                    {/* Zone image */}
                    <div className="lh-card__img">
                      <ImageCarousel
                        images={
                          (s.images && s.images.length)
                            ? s.images
                            : (s.image ? [{ secure_url: s.image }] : [])
                        }
                        title={s.title}
                      />
                      {s.type && <span className="lh-card__badge-type">{s.type}</span>}
                      <span className={`lh-card__badge-avail ${isAvailable ? "avail" : "reserved"}`}>
                        {isAvailable ? "✓ Disponible" : "🔒 Réservé"}
                      </span>
                    </div>

                    {/* Corps */}
                    <div className="lh-card__body">
                      <h3 className="lh-card__title">{s.title}</h3>
                      <p className="lh-card__loc">📍 {s.localisation}</p>
                      {s.short_description && s.short_description !== "NULL" && (
                        <p className="lh-card__desc">
                          {s.short_description.length > 80
                            ? s.short_description.slice(0, 80) + "…"
                            : s.short_description}
                        </p>
                      )}
                      <div className="lh-card__footer">
                        <div className="lh-card__price">
                          <span className="lh-card__price-val">
                            {parseFloat(s.price_per_day || s.price_per_month || 0).toFixed(0)} DT
                          </span>
                          <span className="lh-card__price-unit">
                            /{s.rental_type === "daily" || s.rental_type === "both" ? "jour" : "mois"}
                          </span>
                        </div>
                        <span className="lh-card__cta">Voir détails →</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </section>

      <Footer />
    </>
  );
};

export default ListeHomes;