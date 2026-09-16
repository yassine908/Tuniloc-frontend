import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { httpGet } from "../../../common/http";
import { serviceImageUrl } from "../../../common/cloudinaryUrl";
import { Authcontext } from "../../../authentication/Auth";
import SuggestedProperties from "../../../common/Services/SuggestedProperties";
import BookingForm from "../../../reservations/BookingForm";
import { ReviewsSection } from "../../../reviews";
import ServiceSharePanel from "../../../common/ShareService/ServiceSharePanel";
import PropertyMap from "../../../common/Services/PropertyMap";
import "../../../PagesAccueil/PageHome/HomeDetails.css";


/* ─────────────────────────────────────────────
   SHARED SUB-COMPONENTS (same as HomeDetails)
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

const TypeLabel = (type) =>
  ({ apartment: "Appartement", house: "Maison", villa: "Villa" }[type] || type);

const Badges = ({ service, isAvail, fromStr }) => (
  <div className="hdp-hero-badges">
    <span className="hdp-badge hdp-badge-type">{TypeLabel(service?.type)}</span>
    {isAvail
      ? <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill" /> Disponible</span>
      : <span className="hdp-badge hdp-badge-reserved">
          {fromStr ? `📅 Dès le ${fromStr}` : "🔒 Réservé"}
        </span>}
  </div>
);

const PLACEHOLDER =
  "https://placehold.co/800x600/0A3D62/ffffff?text=Photo";

const Gallery = ({ imgs, title, service, onOpen }) => {
  const imgSrc = (img, size = "large") => serviceImageUrl(img, size);
  const fallback = (e) => { e.target.onerror = null; e.target.src = PLACEHOLDER; };
  const isAvail = service?.availability === "available";
  const from = service?.end_date || service?.reserved_until || null;
  const fromStr = from
    ? new Date(from).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
    : null;

  const count = imgs.length;

  if (count === 0) return (
    <div className="hdp-hero-image">
      <div className="hdp-hero-placeholder"><i className="bi bi-image" /></div>
      <Badges service={service} isAvail={isAvail} fromStr={fromStr} />
    </div>
  );
  if (count === 1) return (
    <div className="hdp-hero-image">
      <img className="hdp-hero-img" src={imgSrc(imgs[0], "full")} alt={title}
        onClick={() => onOpen(0)} style={{ cursor: "pointer" }} loading="eager"
        fetchpriority="high" onError={fallback} />
      <Badges service={service} isAvail={isAvail} fromStr={fromStr} />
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
      <Badges service={service} isAvail={isAvail} fromStr={fromStr} />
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
      <Badges service={service} isAvail={isAvail} fromStr={fromStr} />
      <button className="hdp-gallery-all-btn" onClick={() => onOpen(0)}>
        <i className="bi bi-camera" /> Voir toutes les photos ({count})
      </button>
    </div>
  );
};

const Lightbox = ({ imgs, index, onClose, onPrev, onNext, onThumb }) => (
  <div className="hdp-lightbox" onClick={onClose}>
    <button className="hdp-lb-close" onClick={onClose}><i className="bi bi-x-lg" /></button>
    <button className="hdp-lb-prev" onClick={(e) => { e.stopPropagation(); onPrev(); }}>
      <i className="bi bi-chevron-left" />
    </button>
    <div className="hdp-lb-img-wrap" onClick={(e) => e.stopPropagation()}>
      <img
        src={serviceImageUrl(imgs[index], "full") || "https://placehold.co/1200x800/0A3D62/ffffff?text=Photo"}
        alt={`Photo ${index + 1}`}
        loading="eager" decoding="async"
        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/1200x800/0A3D62/ffffff?text=Photo"; }}
      />
      <div className="hdp-lb-counter">{index + 1} / {imgs.length}</div>
    </div>
    <button className="hdp-lb-next" onClick={(e) => { e.stopPropagation(); onNext(); }}>
      <i className="bi bi-chevron-right" />
    </button>
    {imgs.length > 1 && (
      <div className="hdp-lb-thumbs" onClick={(e) => e.stopPropagation()}>
        {imgs.map((img, i) => (
          <div key={img.id}
            className={`hdp-lb-thumb${i === index ? " hdp-lb-thumb--active" : ""}`}
            onClick={() => onThumb(i)}
          >
            <img src={serviceImageUrl(img, "small") || "https://placehold.co/100x70/0A3D62/ffffff?text=P"}
              alt={`Miniature ${i + 1}`}
              loading="lazy" decoding="async"
              onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x70/0A3D62/ffffff?text=P"; }} />
          </div>
        ))}
      </div>
    )}
  </div>
);

const QuickStats = ({ service }) => {
  const rt = service.rental_type;
  const ppd = parseFloat(service.price_per_day || 0);
  const ppm = parseFloat(service.price_per_month || 0);
  const isAvail = service.availability === "available";
  const from = service.end_date || service.reserved_until || null;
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
            <span className="hdp-qs-val">{TypeLabel(service.type)}</span>
          </div>
        </div>
        <div className="hdp-qs-divider" />
        <div className="hdp-qs-item">
          <span className="hdp-qs-icon"><i className="bi bi-geo-alt-fill" /></span>
          <div>
            <span className="hdp-qs-label">Localisation</span>
            <span className="hdp-qs-val">{service.localisation}</span>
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
        {(service.images?.length ?? 0) > 0 && (
          <>
            <div className="hdp-qs-divider" />
            <div className="hdp-qs-item">
              <span className="hdp-qs-icon"><i className="bi bi-images" /></span>
              <div>
                <span className="hdp-qs-label">Photos</span>
                <span className="hdp-qs-val">
                  {service.images.length} photo{service.images.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SidebarInfoCard = ({ service }) => {
  const rt = service.rental_type;
  const ppd = parseFloat(service.price_per_day || 0);
  const ppm = parseFloat(service.price_per_month || 0);
  const isAvail = service.availability === "available";
  const from = service.end_date || service.reserved_until || null;
  const fromStr = from
    ? new Date(from).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
    : null;

  return (
    <div className="hdp-sidebar-info-card">
      <h4 className="hdp-sidebar-info-title">
        <i className="bi bi-info-circle-fill" /> Infos rapides
      </h4>
      <ul className="hdp-sidebar-info-list">
        <li className="hdp-sidebar-info-item">
          <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-house-door-fill" /></span>
          <span className="hdp-sidebar-info-label">Type</span>
          <span className="hdp-sidebar-info-val">{TypeLabel(service.type)}</span>
        </li>
        <li className="hdp-sidebar-info-item">
          <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-geo-alt-fill" /></span>
          <span className="hdp-sidebar-info-label">Localisation</span>
          <span className="hdp-sidebar-info-val">{service.localisation}</span>
        </li>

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

        {service.rooms && (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-door-open-fill" /></span>
            <span className="hdp-sidebar-info-label">Chambres</span>
            <span className="hdp-sidebar-info-val">{service.rooms}</span>
          </li>
        )}
        {service.surface && (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-arrows-angle-expand" /></span>
            <span className="hdp-sidebar-info-label">Superficie</span>
            <span className="hdp-sidebar-info-val">{service.surface} m²</span>
          </li>
        )}
        {service.bathrooms && (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-droplet-fill" /></span>
            <span className="hdp-sidebar-info-label">Salles de bain</span>
            <span className="hdp-sidebar-info-val">{service.bathrooms}</span>
          </li>
        )}
        {service.capacity && (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--purple"><i className="bi bi-people-fill" /></span>
            <span className="hdp-sidebar-info-label">Capacité</span>
            <span className="hdp-sidebar-info-val">{service.capacity} pers.</span>
          </li>
        )}
        {(service.images?.length > 0) && (
          <li className="hdp-sidebar-info-item">
            <span className="hdp-sidebar-info-icon hdp-fi--purple"><i className="bi bi-images" /></span>
            <span className="hdp-sidebar-info-label">Photos</span>
            <span className="hdp-sidebar-info-val">
              {service.images.length} photo{service.images.length > 1 ? "s" : ""}
            </span>
          </li>
        )}
        <li className="hdp-sidebar-info-item">
          <span className="hdp-sidebar-info-icon hdp-fi--slate"><i className="bi bi-hash" /></span>
          <span className="hdp-sidebar-info-label">Référence</span>
          <span className="hdp-sidebar-info-val">TL-{String(service.id || "").padStart(4, "0")}</span>
        </li>
      </ul>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN
───────────────────────────────────────────── */
const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(Authcontext) || {};

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });
  const [reservationId, setReservationId] = useState(null);
  const [activeTab, setActiveTab] = useState("photos");

  /* Fetch service */
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await httpGet(`service-detail/${id}`);
        if (!res.ok) throw new Error();
        const result = await res.json();
        setService(result.status === true ? result.data : null);
      } catch { setService(null); }
      setLoading(false);
    })();
  }, [id]);

  /* Fetch completed reservation for review eligibility */
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const res = await httpGet(
          `my-reservations?service_id=${id}&status=completed`
        );
        if (!res.ok) return;
        const data = await res.json();
        const list = data.data?.data ?? data.data ?? [];
        if (list.length > 0) setReservationId(list[0].id);
      } catch { /* ignore reservation lookup errors */ }
    })();
  }, [id, user?.id]);

  const imgs = service?.images ?? [];
  const videos = service?.videos ?? [];
  const openLightbox = (i) => setLightbox({ open: true, index: i });
  const closeLightbox = () => setLightbox({ open: false, index: 0 });
  const prevImg = () => setLightbox((lb) => ({ ...lb, index: (lb.index - 1 + imgs.length) % imgs.length }));
  const nextImg = () => setLightbox((lb) => ({ ...lb, index: (lb.index + 1) % imgs.length }));

  /* ── Loading ── */
  if (loading) return (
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
  );

  /* ── Not found ── */
  if (!service) return (
    <div className="hdp-error-state">
      <div className="hdp-error-icon"><i className="bi bi-house-x" /></div>
      <h2>Hébergement introuvable</h2>
      <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
      <button className="hdp-back-btn" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left" /> Retour
      </button>
    </div>
  );

  /* Host info */
  const host = service.user || service.partner || null;
  const hostName = host?.name || "TuniLoc";
  const isPartner = !!host && host.role !== "admin";
  const hostRole = isPartner ? "Partenaire certifié" : "Équipe TuniLoc";
  const shareUrl = `${window.location.origin}/service/${id}`;

  return (
    <div className="hdp-page">

      {/* Breadcrumb */}
      <div className="hdp-breadcrumb">
        <div className="container">
          <Link to="/client/clienthomepage" className="hdp-back-link">
            <i className="bi bi-arrow-left" /> Retour
          </Link>
          <span className="hdp-bc-sep">/</span>
          <span className="hdp-bc-current">{service.title}</span>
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
          <Gallery imgs={imgs} title={service.title} service={service} onOpen={openLightbox} />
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
            latitude={service.latitude ?? null}
            longitude={service.longitude ?? null}
            localisation={service.localisation}
            serviceTitle={service.title}
          />
        )}
      </div>

      {/* Quick stats */}
      <QuickStats service={service} />

      {/* Layout */}
      <div className="container">
        <div className="hdp-layout">

          {/* ── Main ── */}
          <div className="hdp-main">

            {/* Info card */}
            <div className="hdp-info-card">
              <div className="hdp-title-row">
                <h1 className="hdp-property-title">{service.title}</h1>
                <p className="hdp-location">
                  <i className="bi bi-geo-alt-fill" /> {service.localisation}
                </p>
              </div>

              {service.short_description && (
                <div className="hdp-short-desc">
                  <p>{service.short_description}</p>
                </div>
              )}

              {service.full_description && (
                <div className="hdp-section">
                  <h3 className="hdp-section-title">
                    <span className="hdp-section-icon"><i className="bi bi-text-paragraph" /></span>
                    Description complète
                  </h3>
                  <div className="hdp-desc-content"
                    dangerouslySetInnerHTML={{ __html: service.full_description }} />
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
                  <Link to={`/client/partner/${host.id}`} className="hdp-host-profile-btn">
                    <i className="bi bi-person-circle" /> Voir le profil
                    <i className="bi bi-arrow-right" />
                  </Link>
                </div>
              )}
            </div>

            <div className="hdp-share-before-reviews">
              <ServiceSharePanel
                shareUrl={shareUrl}
                title={service.title}
                serviceId={id}
                previewImage={imgs?.[0] ? (serviceImageUrl(imgs[0], "large") || "") : ""}
                serviceType={service.type}
                location={service.localisation}
              />
            </div>

            {/* Reviews — using ReviewsSection component */}
            <div className="hdp-reviews-card" id="reviews">
              <h3 className="hdp-section-title hdp-reviews-heading">
                <span className="hdp-section-icon"><i className="bi bi-star-fill" /></span>
                Avis &amp; Commentaires
              </h3>
              <ReviewsSection serviceId={id} reservationId={reservationId} />
            </div>

          </div>
          {/* end main */}

          {/* ── Sidebar ── */}
          <div className="hdp-sidebar">
            <div className="hdp-booking-card-wrap">
              <BookingForm service={service} />
            </div>
            <SidebarInfoCard service={service} />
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

      <SuggestedProperties serviceId={id} currentPath="/client/services" />
    </div>
  );
};

export default ClientDetailsPage;