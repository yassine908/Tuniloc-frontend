import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fileUrl, httpGet } from "../http";

/* ─── Inline styles as JS object (drop SuggestedProperties.css entirely) ─── */
const S = {
  wrap: {
    padding: "48px 0 56px",
    background: "transparent",
    width: "100%",
  },
  head: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "28px",
    gap: "16px",
  },
  titleBlock: { flex: 1 },
  eyebrow: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#0A3D62",
    marginBottom: "8px",
    opacity: 0.7,
  },
  eyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: "50%",
    background: "#82CCDD",
    display: "inline-block",
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: 700,
    color: "#0f172a",
    margin: 0,
    letterSpacing: "-0.025em",
    lineHeight: 1.2,
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  viewAllBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#0A3D62",
    background: "transparent",
    border: "1.5px solid #0A3D62",
    borderRadius: "50px",
    padding: "8px 18px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textDecoration: "none",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
  },
  /* Card */
  card: {
    display: "flex",
    flexDirection: "column",
    textDecoration: "none",
    color: "inherit",
    borderRadius: "16px",
    overflow: "hidden",
    background: "#fff",
    border: "1px solid #f1f5f9",
    transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease",
    cursor: "pointer",
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    aspectRatio: "4 / 3",
    overflow: "hidden",
    background: "#e2e8f0",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
    transition: "transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(to top, rgba(0,0,0,0.18) 0%, transparent 45%)",
    pointerEvents: "none",
    zIndex: 2,
  },
  /* Badges */
  badgeAvail: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 10,
    background: "rgba(255,255,255,0.95)",
    color: "#16a34a",
    fontSize: "0.6rem",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    padding: "4px 9px",
    borderRadius: "50px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    backdropFilter: "blur(8px)",
  },
  badgeUnavail: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 10,
    background: "rgba(255,255,255,0.92)",
    color: "#dc2626",
    fontSize: "0.6rem",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    padding: "4px 9px",
    borderRadius: "50px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  badgeBest: {
    position: "absolute",
    top: 12,
    left: 12,
    zIndex: 10,
    background: "linear-gradient(135deg, #0A3D62 0%, #1a6a9a 100%)",
    color: "#fff",
    fontSize: "0.6rem",
    fontWeight: 700,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    padding: "4px 10px",
    borderRadius: "50px",
    boxShadow: "0 4px 12px rgba(10,61,98,0.35)",
  },
  /* Body */
  body: {
    padding: "14px 16px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    flex: 1,
  },
  cardTitle: {
    fontSize: "0.92rem",
    fontWeight: 600,
    color: "#0f172a",
    margin: 0,
    lineHeight: 1.35,
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
  },
  location: {
    fontSize: "0.775rem",
    color: "#94a3b8",
    margin: 0,
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontWeight: 500,
  },
  divider: {
    height: "1px",
    background: "#f1f5f9",
    margin: "6px 0",
  },
  priceRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
  },
  priceAmount: {
    fontSize: "1.05rem",
    fontWeight: 800,
    color: "#0A3D62",
    letterSpacing: "-0.02em",
  },
  priceUnit: {
    fontSize: "0.75rem",
    fontWeight: 500,
    color: "#94a3b8",
  },
  priceDual: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  priceSep: {
    width: 1,
    height: 14,
    background: "#e2e8f0",
  },
  /* Skeleton */
  skel: {
    background: "linear-gradient(90deg, #f1f5f9 25%, #f8fafc 50%, #f1f5f9 75%)",
    backgroundSize: "200% 100%",
    animation: "sp2-shimmer 1.4s infinite",
    borderRadius: "8px",
  },
  /* Load more */
  loadMoreWrap: {
    display: "flex",
    justifyContent: "center",
    marginTop: "32px",
  },
  loadMoreBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 28px",
    borderRadius: "50px",
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    color: "#0f172a",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  },
  /* Error */
  errorWrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "14px 24px",
    background: "#fef2f2",
    borderRadius: "10px",
    color: "#dc2626",
    fontSize: "0.85rem",
    maxWidth: "max-content",
    margin: "0 auto",
  },
};

/* ─── inject keyframes once ─── */
if (typeof document !== "undefined" && !document.getElementById("sp2-kf")) {
  const style = document.createElement("style");
  style.id = "sp2-kf";
  style.textContent = `
    @keyframes sp2-shimmer {
      0%   { background-position:  200% 0; }
      100% { background-position: -200% 0; }
    }
    .sp2-card:hover { transform: translateY(-4px) !important; box-shadow: 0 16px 40px rgba(0,0,0,0.10) !important; }
    .sp2-card:hover .sp2-img { transform: scale(1.06) !important; }
    .sp2-view-all:hover { background: #0A3D62 !important; color: #fff !important; }
    .sp2-load-more:hover { border-color: #0A3D62 !important; background: #f8fafc !important; }
    @media (max-width: 1100px) { .sp2-grid { grid-template-columns: repeat(3,1fr) !important; } }
    @media (max-width: 780px)  { .sp2-grid { grid-template-columns: repeat(2,1fr) !important; gap: 14px !important; } }
    @media (max-width: 500px)  {
      .sp2-grid { grid-template-columns: 1fr !important; }
      .sp2-card  { flex-direction: row !important; border-radius: 12px !important; }
      .sp2-imgwrap { width: 130px !important; min-width: 130px !important; aspect-ratio: auto !important; height: 130px !important; border-radius: 12px 0 0 12px !important; }
    }
  `;
  document.head.appendChild(style);
}

/* ─────────────────────────── helpers ─────────────────────────── */
const titleMap = {
  best_match: "Logements recommandés pour vous",
  city:       "Dans la même ville",
  type_price: "Du même style & prix",
  mixed:      "Vous pourriez aussi aimer",
  random:     "Logements similaires",
};

const labelMap = {
  city_type_price: { text: "Idéal",      icon: "⭐" },
  city_type:       { text: "Best match", icon: "⭐" },
  city_price:      { text: "Même ville", icon: "📍" },
  city:            { text: "Même ville", icon: "📍" },
  type_price:      { text: "Similaire",  icon: "🔍" },
};

/* ─────────────────────────── sub-components ─────────────────────────── */
const AvailDot = ({ ok }) => (
  <span style={{ width: 6, height: 6, borderRadius: "50%", background: ok ? "#22c55e" : "#ef4444", display: "inline-block", flexShrink: 0 }} />
);

const Price = ({ property }) => {
  const rt  = property.rental_type;
  const ppd = parseFloat(property.price_per_day  || 0);
  const ppm = parseFloat(property.price_per_month || 0);

  if (rt === "both") return (
    <div style={S.priceDual}>
      <div style={S.priceRow}>
        <span style={S.priceAmount}>{ppd.toFixed(0)}</span>
        <span style={S.priceUnit}>DT/j</span>
      </div>
      <span style={S.priceSep} />
      <div style={{ ...S.priceRow }}>
        <span style={{ ...S.priceAmount, fontSize: "0.92rem", color: "#475569" }}>{ppm.toFixed(0)}</span>
        <span style={S.priceUnit}>DT/m</span>
      </div>
    </div>
  );
  return (
    <div style={S.priceRow}>
      <span style={S.priceAmount}>
        {rt === "daily" ? ppd.toFixed(0) : (ppm || ppd).toFixed(0)}
      </span>
      <span style={S.priceUnit}>DT / {rt === "daily" ? "jour" : "mois"}</span>
    </div>
  );
};

const SkeletonCard = () => (
  <div style={{ ...S.card, pointerEvents: "none" }}>
    <div style={{ ...S.imageWrap }}>
      <div style={{ ...S.skel, width: "100%", height: "100%" }} />
    </div>
    <div style={{ ...S.body, gap: 8 }}>
      <div style={{ ...S.skel, height: 14, width: "70%" }} />
      <div style={{ ...S.skel, height: 11, width: "45%" }} />
      <div style={{ ...S.skel, height: 1, background: "#f1f5f9", margin: "4px 0" }} />
      <div style={{ ...S.skel, height: 16, width: "50%" }} />
    </div>
  </div>
);

const PropertyCard = ({ property, serviceUrl }) => {
  const [, setHovered] = useState(false);
  const isAvail   = property.availability === "available";
  const isBest    = property.is_best_match === true;
  const bestLabel = labelMap[property.match_reason] || { text: "Best match", icon: "⭐" };

  const imgSrc = property.images?.length > 0
    ? `${fileUrl}uploads/services/small/${property.images[0].name}`
    : property.image
      ? `${fileUrl}uploads/services/main/${property.image}`
      : "https://placehold.co/400x300/e2e8f0/94a3b8?text=Photo";

  return (
    <Link
      to={serviceUrl}
      className="sp2-card"
      style={S.card}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="sp2-imgwrap" style={S.imageWrap}>
        <img
          className="sp2-img"
          src={imgSrc}
          alt={property.title}
          style={S.image}
          loading="lazy"
          onError={(e) => { e.target.src = "https://placehold.co/400x300/e2e8f0/94a3b8?text=Photo"; }}
        />
        <div style={S.overlay} />

        {/* Best match badge */}
        {isBest && (
          <span style={S.badgeBest}>
            {bestLabel.icon} {bestLabel.text}
          </span>
        )}

        {/* Availability */}
        <span style={isAvail ? S.badgeAvail : S.badgeUnavail}>
          <AvailDot ok={isAvail} />
          {isAvail ? "Disponible" : "Indisponible"}
        </span>
      </div>

      {/* Body */}
      <div style={S.body}>
        <h5 style={S.cardTitle}>{property.title}</h5>
        <p style={S.location}>
          <svg width="10" height="12" viewBox="0 0 10 12" fill="none" style={{ flexShrink: 0 }}>
            <path d="M5 0C2.79 0 1 1.79 1 4c0 3 4 8 4 8s4-5 4-8c0-2.21-1.79-4-4-4zm0 5.5C4.17 5.5 3.5 4.83 3.5 4S4.17 2.5 5 2.5 6.5 3.17 6.5 4 5.83 5.5 5 5.5z" fill="currentColor"/>
          </svg>
          {property.localisation || "Tunisie"}
        </p>

        <div style={S.divider} />

        <Price property={property} />
      </div>
    </Link>
  );
};

/* ─────────────────────────── MAIN ─────────────────────────── */
const SuggestedProperties = ({ serviceId, currentPath = "/home" }) => {
  const [properties,    setProperties]    = useState([]);
  const [suggestionType, setSuggestionType] = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [visibleCount,  setVisibleCount]  = useState(4);

  // FIX react-hooks/set-state-in-effect:
  // tout le chargement (y compris le cas "pas de serviceId") est déplacé
  // dans une fonction async locale exécutée à l'intérieur de l'effet,
  // donc plus aucun setState "nu" en tête de l'effet.
  useEffect(() => {
    let cancelled = false;

    async function loadSuggestions() {
      if (!serviceId) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        if (!cancelled) setLoading(true);
        if (!cancelled) setError(null);
        const res = await httpGet(`suggestions/${serviceId}?limit=12`);
        if (!res.ok) throw new Error("Échec du chargement");
        const result = await res.json();
        if (result.status === true && result.data?.suggestions) {
          if (!cancelled) {
            setProperties(result.data.suggestions);
            setSuggestionType(result.data.suggestion_type ?? "random");
          }
        } else {
          if (!cancelled) { setProperties([]); setSuggestionType("random"); }
        }
      } catch (err) {
        if (!cancelled) { setError(err.message); setProperties([]); }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSuggestions();
    return () => { cancelled = true; };
  }, [serviceId]);

  if (!serviceId) return null;
  if (error && !loading && properties.length === 0) return (
    <div style={{ padding: "24px 0" }}>
      <div className="container">
        <div style={S.errorWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#dc2626" strokeWidth="2"/>
            <path d="M12 8v5M12 16h.01" stroke="#dc2626" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Les suggestions ne sont pas disponibles pour le moment.
        </div>
      </div>
    </div>
  );
  if (!loading && properties.length === 0) return null;

  const visible = properties.slice(0, visibleCount);
  const hasMore = visibleCount < properties.length;

  const getUrl = (id) => currentPath === "/home"
    ? `/service/${id}`
    : `/client/service/${id}`;

  return (
    <section style={S.wrap}>
      <div className="container">

        {/* Header */}
        <div style={S.head}>
          <div style={S.titleBlock}>
            <div style={S.eyebrow}>
              <span style={S.eyebrowDot} />
              Suggestions
            </div>
            <h2 style={S.title}>
              {titleMap[suggestionType] ?? "Logements similaires"}
            </h2>
          </div>
          {!loading && properties.length > 4 && (
            <button
              className="sp2-view-all"
              style={S.viewAllBtn}
              onClick={() => setVisibleCount(properties.length)}
            >
              Tout voir
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>

        {/* Grid */}
        <div className="sp2-grid" style={S.grid}>
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : visible.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  serviceUrl={getUrl(prop.id)}
                />
              ))
          }
        </div>

        {/* Load more */}
        {hasMore && !loading && (
          <div style={S.loadMoreWrap}>
            <button
              className="sp2-load-more"
              style={S.loadMoreBtn}
              onClick={() => setVisibleCount((c) => c + 4)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M5 12l7 7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Voir {Math.min(4, properties.length - visibleCount)} de plus
              <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500 }}>
                · {properties.length - visibleCount} restant{properties.length - visibleCount > 1 ? "s" : ""}
              </span>
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

export default SuggestedProperties;