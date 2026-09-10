import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { httpGet, httpPost } from "../../common/http";
import { serviceImageUrl } from "../../common/cloudinaryUrl";
import { Authcontext } from "../../authentication/Auth";
import { toast } from "@toast";
import Header from "../../common/Header/Header.jsx";
import Footer from "../../common/Footer/footer.jsx";
import SponsorsBar from "../../common/SponsorsBar";
import SuggestedProperties from "../../common/Services/SuggestedProperties";
import AmenitiesSection from "../../common/Amenities/AmenitiesSection";
import BookingForm from "../../reservations/BookingForm";
import ServiceSharePanel from "../../common/ShareService/ServiceSharePanel";
import PropertyMap from "../../common/Services/PropertyMap";
import "./HomeDetails.css";

/* ─────────────────────────────────────────────
   SUB-COMPONENTS
───────────────────────────────────────────── */
const StarDisplay = ({ rating, size = "0.82rem" }) => (
  <div className="hdp-review-stars">
    {[1, 2, 3, 4, 5].map((s) => (
      <i
        key={s}
        className={`bi ${s <= (rating || 0) ? "bi-star-fill" : "bi-star"}`}
        style={{ fontSize: size }}
      />
    ))}
  </div>
);

const AvailBadge = ({ homeDetails }) => {
  const isReserved = homeDetails?.availability === "reserved";
  const from = homeDetails?.end_date || homeDetails?.reserved_until || null;
  const fromStr = from
    ? new Date(from).toLocaleDateString("fr-TN", {
        day: "2-digit", month: "long", year: "numeric",
      })
    : null;

  if (homeDetails?.availability === "available") {
    return (
      <span className="hdp-badge hdp-badge-available">
        <i className="bi bi-check-circle-fill" /> Disponible
      </span>
    );
  }
  return (
    <span className="hdp-badge hdp-badge-reserved">
      {isReserved ? (fromStr ? `📅 Dès le ${fromStr}` : "🔒 Réservé") : "✗ Indisponible"}
    </span>
  );
};

const TypeBadge = ({ type }) => {
  const map = { apartment: "Appartement", house: "Maison", villa: "Villa" };
  return <span className="hdp-badge hdp-badge-type">{map[type] || type}</span>;
};

/* ─────────────────────────────────────────────
   GALLERY
───────────────────────────────────────────── */
const Badges = ({ homeDetails }) => (
  <div className="hdp-hero-badges">
    <TypeBadge type={homeDetails.type} />
    <AvailBadge homeDetails={homeDetails} />
  </div>
);

const PLACEHOLDER =
  "https://placehold.co/800x600/0A3D62/ffffff?text=Photo";

const Gallery = ({ imgs, title, homeDetails, onOpen }) => {
  const count = imgs.length;
  const imgSrc = (img, size = "large") => serviceImageUrl(img, size);
  const fallback = (e) => { e.target.onerror = null; e.target.src = PLACEHOLDER; };

  if (count === 0) return (
    <div className="hdp-hero-image">
      <div className="hdp-hero-placeholder"><i className="bi bi-image" /></div>
      <Badges homeDetails={homeDetails} />
    </div>
  );
  if (count === 1) return (
    <div className="hdp-hero-image">
      <img className="hdp-hero-img" src={imgSrc(imgs[0], "full")} alt={title}
        onClick={() => onOpen(0)} style={{ cursor: "pointer" }} loading="eager"
        fetchpriority="high" decoding="async" onError={fallback} />
      <Badges homeDetails={homeDetails} />
    </div>
  );
  if (count <= 3) return (
    <div className={`hdp-gallery-row hdp-gallery-${count}`}>
      {imgs.map((img, i) => (
        <div key={img.id} className="hdp-gallery-cell" onClick={() => onOpen(i)}>
          <img src={imgSrc(img)} alt={`Photo ${i + 1}`} loading="lazy"
            decoding="async" onError={fallback} />
        </div>
      ))}
      <Badges homeDetails={homeDetails} />
    </div>
  );
  return (
    <div className="hdp-gallery-airbnb">
      <div className="hdp-gallery-main" onClick={() => onOpen(0)}>
        <img src={imgSrc(imgs[0], "large")} alt="Photo principale" loading="eager"
          fetchpriority="high" decoding="async" onError={fallback} />
      </div>
      <div className="hdp-gallery-grid">
        {imgs.slice(1, 5).map((img, i) => (
          <div key={img.id} className="hdp-gallery-cell" onClick={() => onOpen(i + 1)}>
            <img src={imgSrc(img, "small")} alt={`Photo ${i + 2}`} loading="lazy"
              decoding="async" onError={fallback} />
            {i === 3 && count > 5 && (
              <div className="hdp-gallery-more">+{count - 5} photos</div>
            )}
          </div>
        ))}
      </div>
      <Badges homeDetails={homeDetails} />
      <button className="hdp-gallery-all-btn" onClick={() => onOpen(0)}>
        <i className="bi bi-camera" /> Voir toutes les photos ({count})
      </button>
    </div>
  );
};

/* ─────────────────────────────────────────────
   LIGHTBOX
───────────────────────────────────────────── */
const Lightbox = ({ imgs, index, onClose, onPrev, onNext, onThumb }) => {
  const total = imgs.length;
  const imgSrc = (img, size = "large") => serviceImageUrl(img, size);

  return (
    <div className="hdp-lightbox" onClick={onClose}>
      <button className="hdp-lb-close" onClick={onClose}><i className="bi bi-x-lg" /></button>
      <button className="hdp-lb-prev" onClick={(e) => { e.stopPropagation(); onPrev(); }}>
        <i className="bi bi-chevron-left" />
      </button>
      <div className="hdp-lb-img-wrap" onClick={(e) => e.stopPropagation()}>
        <img
          src={imgSrc(imgs[index], "full") || "https://placehold.co/1200x800/0A3D62/ffffff?text=Photo"}
          alt={`Photo ${index + 1}`} loading="eager" decoding="async"
          onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/1200x800/0A3D62/ffffff?text=Photo"; }}
        />
        <div className="hdp-lb-counter">{index + 1} / {total}</div>
      </div>
      <button className="hdp-lb-next" onClick={(e) => { e.stopPropagation(); onNext(); }}>
        <i className="bi bi-chevron-right" />
      </button>
      {total > 1 && (
        <div className="hdp-lb-thumbs" onClick={(e) => e.stopPropagation()}>
          {imgs.map((img, i) => (
            <div
              key={img.id}
              className={`hdp-lb-thumb${i === index ? " hdp-lb-thumb--active" : ""}`}
              onClick={() => onThumb(i)}
            >
              <img src={imgSrc(img, "small") || "https://placehold.co/100x70/0A3D62/ffffff?text=P"}
                alt={`Miniature ${i + 1}`} loading="lazy" decoding="async"
                onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x70/0A3D62/ffffff?text=P"; }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   QUICK STATS BAR
───────────────────────────────────────────── */
const QuickStats = ({ homeDetails }) => {
  const rt = homeDetails.rental_type;
  const ppd = parseFloat(homeDetails.price_per_day || 0);
  const ppm = parseFloat(homeDetails.price_per_month || 0);
  const isAvail = homeDetails.availability === "available";
  const from = homeDetails.end_date || homeDetails.reserved_until || null;
  const fromStr = from
    ? new Date(from).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
    : null;

  return (
    <div className="hdp-quick-stats">
      <div className="hdp-qs-inner">
        <div className="hdp-qs-item">
          <span className="hdp-qs-icon"><i className="bi bi-house-door-fill" /></span>
          <div>
            <span className="hdp-qs-label">Type</span>
            <span className="hdp-qs-val">
              {{ apartment: "Appartement", house: "Maison", villa: "Villa" }[homeDetails.type] || homeDetails.type}
            </span>
          </div>
        </div>
        <div className="hdp-qs-divider" />
        <div className="hdp-qs-item">
          <span className="hdp-qs-icon"><i className="bi bi-geo-alt-fill" /></span>
          <div>
            <span className="hdp-qs-label">Localisation</span>
            <span className="hdp-qs-val">{homeDetails.localisation}</span>
          </div>
        </div>
        <div className="hdp-qs-divider" />
        <div className="hdp-qs-item">
          <span className="hdp-qs-icon hdp-qs-icon--price"><i className="bi bi-cash-coin" /></span>
          <div>
            <span className="hdp-qs-label">Tarif</span>
            {rt === "both" ? (
              <div className="hdp-qs-price-stack">
                <span className="hdp-qs-val hdp-qs-val--price">
                  {ppd.toFixed(0)} DT<span className="hdp-qs-period">/jour</span>
                </span>
                <span className="hdp-qs-val hdp-qs-val--secondary">
                  {ppm.toFixed(0)} DT<span className="hdp-qs-period">/mois</span>
                </span>
              </div>
            ) : (
              <span className="hdp-qs-val hdp-qs-val--price">
                {rt === "daily" ? ppd.toFixed(0) : (ppm || ppd).toFixed(0)} DT
                <span className="hdp-qs-period">/{rt === "daily" ? "jour" : "mois"}</span>
              </span>
            )}
          </div>
        </div>
        <div className="hdp-qs-divider" />
        <div className="hdp-qs-item">
          <span className={`hdp-qs-icon ${isAvail ? "hdp-qs-icon--green" : "hdp-qs-icon--amber"}`}>
            <i className={`bi ${isAvail ? "bi-check-circle-fill" : "bi-lock-fill"}`} />
          </span>
          <div>
            <span className="hdp-qs-label">Statut</span>
            <span className={`hdp-qs-val ${isAvail ? "hdp-qs-val--green" : "hdp-qs-val--amber"}`}>
              {isAvail ? "Disponible" : fromStr ? `Dès le ${fromStr}` : "Réservé"}
            </span>
          </div>
        </div>
        {(homeDetails.images?.length ?? 0) > 0 && (
          <>
            <div className="hdp-qs-divider" />
            <div className="hdp-qs-item">
              <span className="hdp-qs-icon"><i className="bi bi-images" /></span>
              <div>
                <span className="hdp-qs-label">Photos</span>
                <span className="hdp-qs-val">
                  {homeDetails.images.length} photo{homeDetails.images.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SIDEBAR INFO CARD
───────────────────────────────────────────── */
const SidebarInfoCard = ({ homeDetails }) => {
  const rt = homeDetails.rental_type;
  const ppd = parseFloat(homeDetails.price_per_day || 0);
  const ppm = parseFloat(homeDetails.price_per_month || 0);
  const isAvail = homeDetails.availability === "available";
  const from = homeDetails.end_date || homeDetails.reserved_until || null;
  const fromStr = from
    ? new Date(from).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
    : null;
  const typeLabel = { apartment: "Appartement", house: "Maison", villa: "Villa" }[homeDetails.type] || homeDetails.type;

  return (
    <div className="hdp-sidebar-info-card">
      <h4 className="hdp-sidebar-info-title">
        <i className="bi bi-info-circle-fill" /> Infos rapides
      </h4>
      <ul className="hdp-sidebar-info-list">
        {[
          { icon: "bi-house-door-fill", cls: "hdp-fi--blue", label: "Type", val: typeLabel },
          { icon: "bi-geo-alt-fill", cls: "hdp-fi--teal", label: "Localisation", val: homeDetails.localisation },
        ].map((item) => (
          <li key={item.label} className="hdp-sidebar-info-item">
            <span className={`hdp-sidebar-info-icon ${item.cls}`}>
              <i className={`bi ${item.icon}`} />
            </span>
            <span className="hdp-sidebar-info-label">{item.label}</span>
            <span className="hdp-sidebar-info-val">{item.val}</span>
          </li>
        ))}

        {rt === "both" ? (
          <>
            <li className="hdp-sidebar-info-item">
              <span className="hdp-sidebar-info-icon hdp-fi--gold"><i className="bi bi-sun-fill" /></span>
              <span className="hdp-sidebar-info-label">Tarif / jour</span>
              <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">{ppd.toFixed(0)} DT</span>
            </li>
            <li className="hdp-sidebar-info-item">
              <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-calendar-month-fill" /></span>
              <span className="hdp-sidebar-info-label">Tarif / mois</span>
              <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">{ppm.toFixed(0)} DT</span>
            </li>
          </>
        ) : (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--gold"><i className="bi bi-cash-coin" /></span>
            <span className="hdp-sidebar-info-label">Tarif</span>
            <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">
              {rt === "daily" ? `${ppd.toFixed(0)} DT/jour` : `${(ppm || ppd).toFixed(0)} DT/mois`}
            </span>
          </li>
        )}

        <li className="hdp-sidebar-info-item">
          <span className={`hdp-sidebar-info-icon ${isAvail ? "hdp-fi--green" : "hdp-fi--amber"}`}>
            <i className={`bi ${isAvail ? "bi-check-circle-fill" : "bi-lock-fill"}`} />
          </span>
          <span className="hdp-sidebar-info-label">Disponibilité</span>
          <span className={`hdp-sidebar-info-val ${isAvail ? "hdp-available" : "hdp-reserved"}`}>
            {isAvail ? "Disponible" : fromStr ? `Dès le ${fromStr}` : "Réservé"}
          </span>
        </li>

        {[
          homeDetails.rooms && { icon: "bi-door-open-fill", cls: "hdp-fi--blue", label: "Chambres", val: homeDetails.rooms },
          homeDetails.surface && { icon: "bi-arrows-angle-expand", cls: "hdp-fi--teal", label: "Superficie", val: `${homeDetails.surface} m²` },
          homeDetails.bathrooms && { icon: "bi-droplet-fill", cls: "hdp-fi--blue", label: "Salles de bain", val: homeDetails.bathrooms },
          homeDetails.capacity && { icon: "bi-people-fill", cls: "hdp-fi--purple", label: "Capacité", val: `${homeDetails.capacity} pers.` },
          (homeDetails.images?.length > 0) && { icon: "bi-images", cls: "hdp-fi--purple", label: "Photos", val: `${homeDetails.images.length} photo${homeDetails.images.length > 1 ? "s" : ""}` },
        ].filter(Boolean).map((item) => (
          <li key={item.label} className="hdp-sidebar-info-item">
            <span className={`hdp-sidebar-info-icon ${item.cls}`}><i className={`bi ${item.icon}`} /></span>
            <span className="hdp-sidebar-info-label">{item.label}</span>
            <span className="hdp-sidebar-info-val">{item.val}</span>
          </li>
        ))}

        <li className="hdp-sidebar-info-item">
          <span className="hdp-sidebar-info-icon hdp-fi--slate"><i className="bi bi-hash" /></span>
          <span className="hdp-sidebar-info-label">Référence</span>
          <span className="hdp-sidebar-info-val">TL-{String(homeDetails.id || "").padStart(4, "0")}</span>
        </li>
      </ul>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
const HomeDetails = () => {
  const { id } = useParams();
  const { user } = useContext(Authcontext) || {};
  const [homeDetails, setHomeDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });
  const [activeTab, setActiveTab] = useState("photos");

  /* Reviews */
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, comment: "" });
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  /* Fetch service */
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await httpGet(`service-detail/${id}`);
        if (!res.ok) throw new Error();
        const result = await res.json();
        setHomeDetails(result.status === true ? result.data : null);
        if (!result.status) setError("Introuvable");
      } catch { setError("Erreur"); }
      finally { setLoading(false); }
    })();
  }, [id]);

  /* Fetch reviews — inlined IIFE to avoid set-state-in-effect */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setReviewsLoading(true);
        const res = await httpGet(`services/${id}/reviews`);
        const data = await res.json();
        const list = data.reviews?.data ?? data.data ?? [];
        if (!cancelled) setReviews(Array.isArray(list) ? list : []);
      } catch { if (!cancelled) setReviews([]); }
      finally { if (!cancelled) setReviewsLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [id]);

  /* Refresh reviews (called after submitting a new review) */
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      const res = await httpGet(`services/${id}/reviews`);
      const data = await res.json();
      const list = data.reviews?.data ?? data.data ?? [];
      setReviews(Array.isArray(list) ? list : []);
    } catch { setReviews([]); }
    finally { setReviewsLoading(false); }
  };

  /* Submit review */
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.rating) { toast.warning("Veuillez sélectionner une note."); return; }
    if (!newReview.comment.trim()) { toast.warning("Veuillez écrire un commentaire."); return; }
    setSubmittingReview(true);
    try {
      const res = await httpPost(`reviews`, {
        service_id: id,
        rating: newReview.rating,
        comment: newReview.comment,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur");
      toast.success("✅ Avis publié avec succès !");
      setNewReview({ rating: 0, comment: "" });
      fetchReviews();
    } catch (err) { toast.error(err.message || "Une erreur est survenue."); }
    finally { setSubmittingReview(false); }
  };

  /* Lightbox helpers */
  const imgs = homeDetails?.images ?? [];
  const videos = homeDetails?.videos ?? [];
  const openLightbox = (i) => setLightbox({ open: true, index: i });
  const closeLightbox = () => setLightbox({ open: false, index: 0 });
  const prevImg = () => setLightbox((lb) => ({ ...lb, index: (lb.index - 1 + imgs.length) % imgs.length }));
  const nextImg = () => setLightbox((lb) => ({ ...lb, index: (lb.index + 1) % imgs.length }));

  /* Avg rating */
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  /* ── Loading ── */
  if (loading) return (
    <>
      <Header />
      <div className="hdp-loading">
        <div className="hdp-skeleton-hero" />
        <div className="container">
          <div className="hdp-layout">
            <div className="hdp-main">
              <div className="hdp-skeleton-block hdp-skeleton-title" />
              <div className="hdp-skeleton-block hdp-skeleton-text" />
              <div className="hdp-skeleton-block hdp-skeleton-text hdp-skeleton-short" />
            </div>
            <div className="hdp-sidebar">
              <div className="hdp-skeleton-block hdp-skeleton-card" />
            </div>
          </div>
        </div>
      </div>
      <SponsorsBar /><Footer />
    </>
  );

  /* ── Error ── */
  if (error || !homeDetails) return (
    <>
      <Header />
      <div className="hdp-error-state">
        <div className="hdp-error-icon"><i className="bi bi-house-x" /></div>
        <h2>Hébergement introuvable</h2>
        <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
      <Link to="/homes" className="hdp-back-btn">
          <i className="bi bi-arrow-left" /> Retour aux hébergements
        </Link>
      </div>
      <SponsorsBar /><Footer />
    </>
  );

  /* Host info */
  const host = homeDetails.user || homeDetails.partner || null;
  const hostName = host?.name || "TuniLoc";
  const isPartner = !!host && host.role !== "admin";
  const hostRole = isPartner ? "Partenaire certifié" : "Équipe TuniLoc";
  const shareUrl = `${window.location.origin}/service/${id}`;

  return (
    <>
      <Header />
      <div className="hdp-page">

        {/* Breadcrumb */}
        <div className="hdp-breadcrumb">
          <div className="container">
            <Link to="/homes" className="hdp-back-link">
              <i className="bi bi-arrow-left" /> Retour
            </Link>
            <span className="hdp-bc-sep">/</span>
            <span className="hdp-bc-current">{homeDetails.title}</span>
          </div>
        </div>

        {/* Gallery + Map tabs */}
        <div className="hdp-gallery-wrap">
          {/* Tab bar */}
          <div className="pmap-tabs">
            <button
              className={`pmap-tab${activeTab === "photos" ? " active" : ""}`}
              onClick={() => setActiveTab("photos")}
              type="button"
              aria-pressed={activeTab === "photos"}
            >
              <i className="bi bi-images" /> Photos
              <span className="pmap-tab-count">{imgs.length}</span>
            </button>
            {videos.length > 0 && (
              <button
                className={`pmap-tab${activeTab === "video" ? " active" : ""}`}
                onClick={() => setActiveTab("video")}
                type="button"
                aria-pressed={activeTab === "video"}
              >
                <i className="bi bi-play-circle-fill" /> Vidéo
                <span className="pmap-tab-count">{videos.length}</span>
              </button>
            )}
            <button
              className={`pmap-tab${activeTab === "map" ? " active" : ""}`}
              onClick={() => setActiveTab("map")}
              type="button"
              aria-pressed={activeTab === "map"}
            >
              <i className="bi bi-map" /> Carte
            </button>
          </div>

          {activeTab === "photos" ? (
            <Gallery
              imgs={imgs} title={homeDetails.title}
              homeDetails={homeDetails} onOpen={openLightbox}
            />
          ) : activeTab === "video" && videos.length > 0 ? (
            <div className="hdp-video-wrap">
              <video
                src={videos[0].secure_url}
                poster={videos[0].thumbnail_url}
                controls
                className="hdp-video-player-hero"
                preload="metadata"
              >
                Votre navigateur ne prend pas en charge la lecture vidéo.
              </video>
            </div>
          ) : (
            <PropertyMap
              latitude={homeDetails.latitude ?? null}
              longitude={homeDetails.longitude ?? null}
              localisation={homeDetails.localisation}
              serviceTitle={homeDetails.title}
            />
          )}
        </div>

        {/* Quick stats */}
        <QuickStats homeDetails={homeDetails} />

        {/* Layout */}
        <div className="container">
          <div className="hdp-layout">

            {/* ── Main ── */}
            <div className="hdp-main">

              {/* Info card */}
              <div className="hdp-info-card">
                <div className="hdp-title-row">
                  <h1 className="hdp-property-title">{homeDetails.title}</h1>
                  <p className="hdp-location">
                    <i className="bi bi-geo-alt-fill" /> {homeDetails.localisation}
                  </p>
                </div>

                {homeDetails.short_description && (
                  <div className="hdp-short-desc">
                    <p>{homeDetails.short_description}</p>
                  </div>
                )}

                {homeDetails.full_description && (
                  <div className="hdp-section">
                    <h3 className="hdp-section-title">
                      <span className="hdp-section-icon"><i className="bi bi-text-paragraph" /></span>
                      Description complète
                    </h3>
                    <div className="hdp-desc-content"
                      dangerouslySetInnerHTML={{ __html: homeDetails.full_description }} />
                  </div>
                )}

                {/* Section Vidéo de la maison (uniquement si le partenaire en a ajouté) */}
                {videos.length > 0 && (
                  <div className="hdp-section hdp-video-section">
                    <h3 className="hdp-section-title">
                      <span className="hdp-section-icon"><i className="bi bi-camera-video-fill" /></span>
                      Vidéo de la maison
                    </h3>
                    <div className="hdp-video-container">
                      {videos.map((vid, idx) => (
                        <div key={vid.id || idx} className="hdp-video-item">
                          <video
                            src={vid.secure_url}
                            poster={vid.thumbnail_url}
                            controls
                            className="hdp-video-player"
                            preload="metadata"
                          >
                            Votre navigateur ne prend pas en charge la lecture vidéo.
                          </video>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {homeDetails.amenities?.length > 0 && (
                  <AmenitiesSection amenities={homeDetails.amenities} />
                )}
              </div>

              {/* Host card */}
              <div className="hdp-host-card">
                <h3 className="hdp-section-title">
                  <span className="hdp-section-icon"><i className="bi bi-person-badge-fill" /></span>
                  Publié par
                </h3>
                <div className="hdp-host-inner">
                  <div className="hdp-host-avatar">{hostName[0]?.toUpperCase()}</div>
                  <div className="hdp-host-info">
                    <p className="hdp-host-name">{hostName}</p>
                    <p className="hdp-host-role">
                      <i className={`bi ${isPartner ? "bi-patch-check-fill" : "bi-shield-fill-check"}`} />
                      {hostRole}
                    </p>
                  </div>
                  {avgRating && (
                    <div style={{ textAlign: "center", padding: "8px 16px", background: "var(--hdp-bg)", borderRadius: 10 }}>
                      <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "var(--hdp-text)" }}>⭐ {avgRating}</div>
                      <div style={{ fontSize: "0.68rem", color: "var(--hdp-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        {reviews.length} avis
                      </div>
                    </div>
                  )}
                </div>
                <div className="hdp-host-features">
                  {[
                    { icon: "bi-shield-check", label: "Identité vérifiée" },
                    { icon: "bi-star-fill", label: "Hôte de confiance" },
                    { icon: "bi-clock-fill", label: "Répond rapidement" },
                  ].map((f) => (
                    <div key={f.label} className="hdp-host-feat">
                      <i className={`bi ${f.icon}`} /> <span>{f.label}</span>
                    </div>
                  ))}
                </div>
                {isPartner && host?.id && (
                  <div className="hdp-host-profile-btn-wrap">
                    <Link to={`/partner/${host.id}`} className="hdp-host-profile-btn">
                      <i className="bi bi-person-circle" /> Voir le profil
                      <i className="bi bi-arrow-right" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="hdp-share-before-reviews">
                <ServiceSharePanel
                  shareUrl={shareUrl}
                  title={homeDetails.title}
                  serviceId={id}
                  previewImage={imgs?.[0] ? (serviceImageUrl(imgs[0], "large") || "") : ""}
                  serviceType={homeDetails.type}
                  location={homeDetails.localisation}
                />
              </div>

              {/* Reviews */}
              <div className="hdp-reviews-card" id="reviews">
                <h3 className="hdp-section-title hdp-reviews-heading">
                  <span className="hdp-section-icon"><i className="bi bi-star-fill" /></span>
                  Avis &amp; Commentaires
                  {!reviewsLoading && (
                    <span className="hdp-reviews-count">{reviews.length} avis</span>
                  )}
                </h3>

                {/* Average */}
                {!reviewsLoading && reviews.length > 0 && (
                  <div className="hdp-reviews-summary">
                    <div className="hdp-reviews-avg-score">{avgRating}</div>
                    <div className="hdp-reviews-avg-right">
                      <StarDisplay rating={Math.round(parseFloat(avgRating))} size="0.95rem" />
                      <p className="hdp-reviews-avg-label">
                        Note moyenne sur {reviews.length} avis
                      </p>
                    </div>
                  </div>
                )}

                {/* List */}
                {reviewsLoading ? (
                  <div className="hdp-reviews-loading">
                    {[1, 2].map((i) => (
                      <div key={i} className="hdp-review-skeleton">
                        <div className="hdp-skeleton-block" style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div className="hdp-skeleton-block" style={{ height: 14, width: "40%", marginBottom: 8 }} />
                          <div className="hdp-skeleton-block" style={{ height: 12, width: "80%" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="hdp-reviews-empty">
                    <i className="bi bi-chat-square-text" />
                    <p>Aucun avis pour le moment. Soyez le premier !</p>
                  </div>
                ) : (
                  <div className="hdp-reviews-list">
                    {reviews.map((review, idx) => (
                      <div key={review.id ?? idx} className="hdp-review-item">
                        <div className="hdp-review-avatar">
                          {(review.user?.name || review.user_name || "?")[0].toUpperCase()}
                        </div>
                        <div className="hdp-review-body">
                          <div className="hdp-review-meta">
                            <span className="hdp-review-name">
                              {review.user?.name || review.user_name || "Utilisateur"}
                            </span>
                            {review.user?.member_since && (
                              <span className="hdp-review-member">
                                · Membre depuis {review.user.member_since}
                              </span>
                            )}
                            <span className="hdp-review-date">
                              {review.created_at
                                ? new Date(review.created_at).toLocaleDateString("fr-FR", {
                                    day: "2-digit", month: "long", year: "numeric",
                                  })
                                : ""}
                            </span>
                          </div>
                          <StarDisplay rating={review.rating} />
                          <p className="hdp-review-text">{review.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Form */}
                <div className="hdp-reviews-form-wrap">
                  {user ? (
                    <form className="hdp-reviews-form" onSubmit={handleSubmitReview}>
                      <h4 className="hdp-reviews-form-title">Laisser un avis</h4>
                      <div className="hdp-star-picker">
                        <span className="hdp-star-picker-label">Votre note :</span>
                        <div className="hdp-star-picker-stars">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button key={s} type="button"
                              className={`hdp-star-btn ${s <= (hoverRating || newReview.rating) ? "hdp-star-btn--active" : ""}`}
                              onMouseEnter={() => setHoverRating(s)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setNewReview((r) => ({ ...r, rating: s }))}
                            >
                              <i className="bi bi-star-fill" />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        className="hdp-reviews-textarea"
                        rows={4}
                        placeholder="Partagez votre expérience avec cet hébergement..."
                        value={newReview.comment}
                        onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))}
                      />
                      <button type="submit" className="hdp-reviews-submit-btn" disabled={submittingReview}>
                        {submittingReview
                          ? <><i className="bi bi-arrow-repeat hdp-spin" /> Envoi…</>
                          : <><i className="bi bi-send-fill" /> Publier l'avis</>}
                      </button>
                    </form>
                  ) : (
                    <div className="hdp-reviews-login-prompt">
                      <i className="bi bi-lock-fill" />
                      <p>
                        <Link to="/auth/signin" className="hdp-reviews-login-link">Connectez-vous</Link>
                        {" "}pour laisser un avis.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* end main */}

            {/* ── Sidebar ── */}
            <div className="hdp-sidebar">
              <div className="hdp-booking-card-wrap">
                <BookingForm service={homeDetails} />
              </div>
              <SidebarInfoCard homeDetails={homeDetails} />
            </div>

          </div>
        </div>

        {/* Lightbox */}
        {lightbox.open && imgs.length > 0 && (
          <Lightbox
            imgs={imgs}
            index={lightbox.index}
            onClose={closeLightbox}
            onPrev={prevImg}
            onNext={nextImg}
            onThumb={(i) => setLightbox((lb) => ({ ...lb, index: i }))}
          />
        )}

        <SuggestedProperties serviceId={id} currentPath="/home" />
      </div>

      <SponsorsBar />
      <Footer />
    </>
  );
};

export default HomeDetails;