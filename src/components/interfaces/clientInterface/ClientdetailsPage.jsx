import React, { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate, useOutletContext, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { apiUrl, fileUrl, token } from "../../common/http";
import { Authcontext } from "../../authentication/Auth";
import SuggestedProperties from "../../common/SuggestedProperties";
import BookingForm from "../../reservations/BookingForm";
import { ReviewsSection } from "../../reviews";
import "../../../css/HomeDetails.css";

const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
  const { darkMode } = useOutletContext?.() || {};

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  const [lightbox, setLightbox] = useState({ open: false, index: 0 });

  // Track completed reservation ID for review eligibility
  const [reservationId, setReservationId] = useState(null);

  const openLightbox = (i) => setLightbox({ open: true, index: i });
  const closeLightbox = () => setLightbox({ open: false, index: 0 });
  const prevImg = (total) => setLightbox((lb) => ({ ...lb, index: (lb.index - 1 + total) % total }));
  const nextImg = (total) => setLightbox((lb) => ({ ...lb, index: (lb.index + 1) % total }));
  const todayStr = () => new Date().toISOString().split("T")[0];
  const translateType = (type) => {
    const t = { apartment: "Appartement", house: "Maison", villa: "Villa" };
    return t[type] || type;
  };

  const isReservedService = service?.status === 'reserved';
  const isAvailable = !isReservedService && service?.availability === "available";
  const serviceAvailableFrom = service?.end_date || service?.reserved_until || null;
  const reservedDateStr = serviceAvailableFrom
    ? new Date(serviceAvailableFrom).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
    : null;

  // Price calculations based on rental_type
  const rentalType = service?.rental_type || 'monthly';
  const pricePerDay = parseFloat(service?.price_per_day || 0);
  const pricePerMonth = parseFloat(service?.price_per_month || 0);
  const canRentDaily = rentalType === 'daily' || rentalType === 'both';
  const canRentMonthly = rentalType === 'monthly' || rentalType === 'both';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${apiUrl}service-detail/${id}`, {
          headers: { Accept: "application/json", Authorization: "Bearer " + token() },
        });
        if (!res.ok) throw new Error("Not found");
        const result = await res.json();
        setService(result.status === true ? result.data : null);
      } catch {
        setService(null);
      }
      setLoading(false);
    };
    load();
  }, [id]);

  // Fetch user's completed reservation for this service (for review eligibility)
  useEffect(() => {
    const fetchCompletedReservation = async () => {
      if (!user?.id) return;
      try {
        const res = await fetch(`${apiUrl}user/reservations?service_id=${id}&status=completed`, {
          headers: { Accept: "application/json", Authorization: "Bearer " + token() },
        });
        if (res.ok) {
          const data = await res.json();
          const reservations = data.data || data || [];
          if (reservations.length > 0) {
            setReservationId(reservations[0].id);
          }
        }
      } catch {
        // Silently fail - user just won't see review form
      }
    };
    fetchCompletedReservation();
  }, [id, user?.id]);

  const handleReserveClick = () => {
    if (!user?.id) { toast.error("Vous devez être connecté pour réserver."); return; }
    if (!isAvailable) { toast.warning("Ce logement n'est pas disponible."); return; }
    const defaultMode = canRentMonthly ? "monthly" : "daily";
    setReservationData({ nom: user?.name || "", email: user?.email || "", telephone: user?.telephone || "", startDate: todayStr(), months: 1, days: 1, rentalMode: defaultMode });
    setFormErrors({});
    setReservationStep(1);
    setShowReservation(true);
  };

  const closeReservation = () => { setShowReservation(false); setReservationStep(1); setFormErrors({}); };

  const validateStep1 = () => {
    const errors = {};
    if (!reservationData.nom.trim()) errors.nom = "Le nom est requis.";
    if (!reservationData.email.trim()) {
      errors.email = "L'email est requis.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reservationData.email)) {
      errors.email = "Format d'email invalide.";
    }
    if (!reservationData.telephone.trim()) {
      errors.telephone = "Le numéro de téléphone est requis.";
    } else if (!/^(\+216)?[0-9]{8}$/.test(reservationData.telephone.replace(/\s/g, ""))) {
      errors.telephone = "Format invalide (ex: +21612345678 ou 12345678).";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleStep1Continue = () => { if (validateStep1()) setReservationStep(2); };

  const handleConfirmReservation = async () => {
    if (!reservationData.startDate) { toast.warning("Veuillez sélectionner une date de début."); return; }
    if (!user?.id) { toast.error("Vous devez être connecté."); return; }
    setSubmittingReservation(true);
    try {
      const isDaily = reservationData.rentalMode === "daily";

      // Calculate date_fin from start date + duration
      const startDate = new Date(reservationData.startDate);
      let endDate;
      if (isDaily) {
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + reservationData.days);
      } else {
        endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + reservationData.months);
      }
      const dateFinStr = endDate.toISOString().split("T")[0];

      const res = await fetch(`${apiUrl}reserve/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + token() },
        body: JSON.stringify({
          user_id: user.id,
          rental_type: reservationData.rentalMode,
          date_debut: reservationData.startDate,
          date_fin: dateFinStr,
          nom: reservationData.nom,
          email: reservationData.email,
          telephone: reservationData.telephone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de la réservation");
      toast.success("Réservation effectuée avec succès !");
      closeReservation();
    } catch (err) {
      toast.error(err.message || "Une erreur est survenue.");
    } finally {
      setSubmittingReservation(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) closeReservation();
  };

  // ── LOADING ──
  if (loading) {
    return (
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
  }

  // ── NOT FOUND ──
  if (!service) {
    return (
      <div className="hdp-error-state">
        <div className="hdp-error-icon"><i className="bi bi-house-x"></i></div>
        <h2>Hébergement introuvable</h2>
        <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
        <button className="hdp-back-btn" onClick={() => navigate("/client/clienthomepage")}>
          <i className="bi bi-arrow-left"></i> Retour aux hébergements
        </button>
      </div>
    );
  }

  const imgs = service.images ?? [];

  const availBadge = service.availability === 'available'
    ? <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
    : <span className="hdp-badge hdp-badge-reserved">
        {isReservedService ? (reservedDateStr ? `📅 Dès le ${reservedDateStr}` : "🔒 Réservé") : "✗ Indisponible"}
      </span>;

  // ── HOST info (computed here for reuse) ──
  const host = service.user || service.partner || null;
  const hostName = host?.name || 'TuniLoc';
  const hostRole = host?.role === 'partner' ? 'Partenaire certifié' : 'Équipe TuniLoc';
  const isPartner = !!host && host.role !== 'admin';

  return (
    <div className="hdp-page">

      {/* ── Breadcrumb ── */}
      <div className="hdp-breadcrumb">
        <div className="container">
          <Link to="/client/clienthomepage" className="hdp-back-link">
            <i className="bi bi-arrow-left"></i> Retour aux hébergements
          </Link>
          <span className="hdp-bc-sep">/</span>
          <span className="hdp-bc-current">{service.title}</span>
        </div>
      </div>

      {/* ── Gallery ── */}
      <div className="hdp-gallery-wrap">
        {(() => {
          const count = imgs.length;
          if (count === 0) {
            return (
              <div className="hdp-hero-image">
                <div className="hdp-hero-placeholder"><i className="bi bi-image"></i></div>
                <div className="hdp-hero-badges">
                  <span className="hdp-badge hdp-badge-type">{translateType(service.type)}</span>
                  {availBadge}
                </div>
              </div>
            );
          }
          if (count === 1) {
            return (
              <div className="hdp-hero-image">
                <img className="hdp-hero-img"
                  src={`${fileUrl}uploads/services/large/${imgs[0].name}`} alt={service.title}
                  onClick={() => openLightbox(0)} style={{ cursor: "pointer" }}
                  onError={(e) => { e.target.src = "https://placehold.co/1200x520/0A3D62/ffffff?text=No+Image"; }} />
                <div className="hdp-hero-badges">
                  <span className="hdp-badge hdp-badge-type">{translateType(service.type)}</span>
                  {availBadge}
                </div>
              </div>
            );
          }
          if (count <= 3) {
            return (
              <div className={`hdp-gallery-row hdp-gallery-${count}`}>
                {imgs.map((img, i) => (
                  <div key={img.id} className="hdp-gallery-cell" onClick={() => openLightbox(i)}>
                    <img src={`${fileUrl}uploads/services/large/${img.name}`} alt={`Photo ${i + 1}`}
                      onError={(e) => { e.target.src = "https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo"; }} />
                  </div>
                ))}
                <div className="hdp-hero-badges">
                  <span className="hdp-badge hdp-badge-type">{translateType(service.type)}</span>
                  {availBadge}
                </div>
              </div>
            );
          }
          return (
            <div className="hdp-gallery-airbnb">
              <div className="hdp-gallery-main" onClick={() => openLightbox(0)}>
                <img src={`${fileUrl}uploads/services/large/${imgs[0].name}`} alt="Photo principale"
                  onError={(e) => { e.target.src = "https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo"; }} />
              </div>
              <div className="hdp-gallery-grid">
                {imgs.slice(1, 5).map((img, i) => (
                  <div key={img.id} className="hdp-gallery-cell" onClick={() => openLightbox(i + 1)}>
                    <img src={`${fileUrl}uploads/services/large/${img.name}`} alt={`Photo ${i + 2}`}
                      onError={(e) => { e.target.src = "https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo"; }} />
                    {i === 3 && count > 5 && <div className="hdp-gallery-more">+{count - 5} photos</div>}
                  </div>
                ))}
              </div>
              <div className="hdp-hero-badges">
                <span className="hdp-badge hdp-badge-type">{translateType(service.type)}</span>
                {availBadge}
              </div>
              <button className="hdp-gallery-all-btn" onClick={() => openLightbox(0)}>
                <i className="bi bi-camera"></i> Voir toutes les photos ({count})
              </button>
            </div>
          );
        })()}
      </div>

      {/* ── Quick Stats Bar ── */}
      <div className="hdp-quick-stats">
        <div className="container">
          <div className="hdp-qs-inner">
            <div className="hdp-qs-item">
              <span className="hdp-qs-icon"><i className="bi bi-house-door-fill"></i></span>
              <div><span className="hdp-qs-label">Type</span><span className="hdp-qs-val">{translateType(service.type)}</span></div>
            </div>
            <div className="hdp-qs-divider" />
            <div className="hdp-qs-item">
              <span className="hdp-qs-icon"><i className="bi bi-geo-alt-fill"></i></span>
              <div><span className="hdp-qs-label">Localisation</span><span className="hdp-qs-val">{service.localisation}</span></div>
            </div>
            <div className="hdp-qs-divider" />
            <div className="hdp-qs-item">
              <span className="hdp-qs-icon hdp-qs-icon--price"><i className="bi bi-cash-coin"></i></span>
              <div>
                <span className="hdp-qs-label">Tarif</span>
                {rentalType === 'both' ? (
                  <div className="hdp-qs-price-stack">
                    <span className="hdp-qs-val hdp-qs-val--price">
                      {pricePerDay.toFixed(0)} DT<span className="hdp-qs-period">/jour</span>
                    </span>
                    <span className="hdp-qs-val hdp-qs-val--price hdp-qs-val--secondary">
                      {pricePerMonth.toFixed(0)} DT<span className="hdp-qs-period">/mois</span>
                    </span>
                  </div>
                ) : (
                  <span className="hdp-qs-val hdp-qs-val--price">
                    {rentalType === 'daily' ? (
                      <>{pricePerDay.toFixed(0)} DT<span className="hdp-qs-period">/jour</span></>
                    ) : (
                      <>{(pricePerMonth || pricePerDay).toFixed(0)} DT<span className="hdp-qs-period">/mois</span></>
                    )}
                  </span>
                )}
              </div>
            </div>
            <div className="hdp-qs-divider" />
            <div className="hdp-qs-item">
              <span className={`hdp-qs-icon ${isAvailable ? 'hdp-qs-icon--green' : 'hdp-qs-icon--amber'}`}>
                <i className={`bi ${isAvailable ? 'bi-check-circle-fill' : 'bi-lock-fill'}`}></i>
              </span>
              <div>
                <span className="hdp-qs-label">Statut</span>
                <span className={`hdp-qs-val ${isAvailable ? 'hdp-qs-val--green' : 'hdp-qs-val--amber'}`}>
                  {isAvailable ? 'Disponible' : reservedDateStr ? `Dès le ${reservedDateStr}` : 'Réservé'}
                </span>
              </div>
            </div>
            {imgs.length > 0 && (
              <>
                <div className="hdp-qs-divider" />
                <div className="hdp-qs-item">
                  <span className="hdp-qs-icon"><i className="bi bi-images"></i></span>
                  <div>
                    <span className="hdp-qs-label">Photos</span>
                    <span className="hdp-qs-val">{imgs.length} photo{imgs.length > 1 ? 's' : ''}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="container">
        <div className="hdp-layout">

          {/* ── Main content ── */}
          <div className="hdp-main">
            <div className="hdp-info-card">
              <div className="hdp-title-row">
                <div className="hdp-title-row-left">
                  <h1 className="hdp-property-title">{service.title}</h1>
                  <p className="hdp-location">
                    <i className="bi bi-geo-alt-fill"></i>
                    {service.localisation}
                  </p>
                </div>
              </div>

              {service.short_description && (
                <div className="hdp-short-desc">
                  <p>{service.short_description}</p>
                </div>
              )}

              {service.full_description && (
                <div className="hdp-section">
                  <h3 className="hdp-section-title">
                    <span className="hdp-section-icon"><i className="bi bi-text-paragraph"></i></span>
                    Description complète
                  </h3>
                  <div className="hdp-desc-content" dangerouslySetInnerHTML={{ __html: service.full_description }} />
                </div>
              )}

              {/* ✅ SECTION CARACTÉRISTIQUES SUPPRIMÉE */}
            </div>

            {/* ── Host card ── */}
            <div className="hdp-host-card">
              <h3 className="hdp-section-title">
                <span className="hdp-section-icon"><i className="bi bi-person-badge-fill"></i></span>
                Publié par
              </h3>
              <div className="hdp-host-inner">
                <div className="hdp-host-avatar">{hostName[0]?.toUpperCase()}</div>
                <div className="hdp-host-info">
                  <p className="hdp-host-name">{hostName}</p>
                  <p className="hdp-host-role">
                    <i className={`bi ${isPartner ? 'bi-patch-check-fill' : 'bi-shield-fill-check'}`}></i>
                    {hostRole}
                  </p>
                </div>
              </div>
              <div className="hdp-host-features">
                <div className="hdp-host-feat"><i className="bi bi-shield-check"></i><span>Identité vérifiée</span></div>
                <div className="hdp-host-feat"><i className="bi bi-star-fill"></i><span>Hôte de confiance</span></div>
                <div className="hdp-host-feat"><i className="bi bi-clock-fill"></i><span>Répond rapidement</span></div>
              </div>
              {/* ✅ BOUTON "VOIR LE PROFIL" AJOUTÉ */}
              {isPartner && host?.id && (
                <div className="hdp-host-profile-btn-wrap">
                  <Link to={`/client/partner/${host.id}`} className="hdp-host-profile-btn">
                    <i className="bi bi-person-circle"></i>
                    Voir le profil
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              )}
            </div>

            {/* ── Reviews ── */}
            <div className="hdp-reviews-card">
              <h3 className="hdp-section-title hdp-reviews-heading">
                <span className="hdp-section-icon"><i className="bi bi-star-fill"></i></span>
                Avis &amp; Commentaires
              </h3>
              <ReviewsSection serviceId={id} reservationId={reservationId} />
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="hdp-sidebar">

            {/* Carte réservation principale */}
            <BookingForm service={service} />

            {/* 2ÈME CARTE SIDEBAR — Infos rapides sur le bien */}
            <div className="hdp-sidebar-info-card">
              <h4 className="hdp-sidebar-info-title">
                <i className="bi bi-info-circle-fill"></i>
                Infos rapides
              </h4>
              <ul className="hdp-sidebar-info-list">
                <li className="hdp-sidebar-info-item">
                  <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-house-door-fill"></i></span>
                  <span className="hdp-sidebar-info-label">Type</span>
                  <span className="hdp-sidebar-info-val">{translateType(service.type)}</span>
                </li>
                <li className="hdp-sidebar-info-item">
                  <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-geo-alt-fill"></i></span>
                  <span className="hdp-sidebar-info-label">Localisation</span>
                  <span className="hdp-sidebar-info-val">{service.localisation}</span>
                </li>
                {/* Tarif avec affichage jour ET mois si applicable */}
                {rentalType === 'both' ? (
                  <>
                    <li className="hdp-sidebar-info-item">
                      <span className="hdp-sidebar-info-icon hdp-fi--gold"><i className="bi bi-sun-fill"></i></span>
                      <span className="hdp-sidebar-info-label">Tarif / jour</span>
                      <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">{pricePerDay.toFixed(0)} DT</span>
                    </li>
                    <li className="hdp-sidebar-info-item">
                      <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-calendar-month-fill"></i></span>
                      <span className="hdp-sidebar-info-label">Tarif / mois</span>
                      <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">{pricePerMonth.toFixed(0)} DT</span>
                    </li>
                  </>
                ) : (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--gold"><i className="bi bi-cash-coin"></i></span>
                    <span className="hdp-sidebar-info-label">Tarif</span>
                    <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">
                      {rentalType === 'daily' ? `${pricePerDay.toFixed(0)} DT/jour` : `${(pricePerMonth || pricePerDay).toFixed(0)} DT/mois`}
                    </span>
                  </li>
                )}
                <li className="hdp-sidebar-info-item">
                  <span className={`hdp-sidebar-info-icon ${isAvailable ? 'hdp-fi--green' : 'hdp-fi--amber'}`}>
                    <i className={`bi ${isAvailable ? 'bi-check-circle-fill' : 'bi-lock-fill'}`}></i>
                  </span>
                  <span className="hdp-sidebar-info-label">Disponibilité</span>
                  <span className={`hdp-sidebar-info-val ${isAvailable ? 'hdp-available' : 'hdp-reserved'}`}>
                    {isAvailable ? 'Disponible' : reservedDateStr ? `Dès le ${reservedDateStr}` : 'Réservé'}
                  </span>
                </li>
                {service.rooms && (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-door-open-fill"></i></span>
                    <span className="hdp-sidebar-info-label">Chambres</span>
                    <span className="hdp-sidebar-info-val">{service.rooms}</span>
                  </li>
                )}
                {service.surface && (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--teal"><i className="bi bi-arrows-angle-expand"></i></span>
                    <span className="hdp-sidebar-info-label">Superficie</span>
                    <span className="hdp-sidebar-info-val">{service.surface} m²</span>
                  </li>
                )}
                {service.bathrooms && (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--blue"><i className="bi bi-droplet-fill"></i></span>
                    <span className="hdp-sidebar-info-label">Salles de bain</span>
                    <span className="hdp-sidebar-info-val">{service.bathrooms}</span>
                  </li>
                )}
                {service.capacity && (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--purple"><i className="bi bi-people-fill"></i></span>
                    <span className="hdp-sidebar-info-label">Capacité</span>
                    <span className="hdp-sidebar-info-val">{service.capacity} pers.</span>
                  </li>
                )}
                {imgs.length > 0 && (
                  <li className="hdp-sidebar-info-item">
                    <span className="hdp-sidebar-info-icon hdp-fi--purple"><i className="bi bi-images"></i></span>
                    <span className="hdp-sidebar-info-label">Photos</span>
                    <span className="hdp-sidebar-info-val">{imgs.length} photo{imgs.length > 1 ? 's' : ''}</span>
                  </li>
                )}
                <li className="hdp-sidebar-info-item">
                  <span className="hdp-sidebar-info-icon hdp-fi--slate"><i className="bi bi-hash"></i></span>
                  <span className="hdp-sidebar-info-label">Référence</span>
                  <span className="hdp-sidebar-info-val">TL-{String(service.id || '').padStart(4, '0')}</span>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox.open && imgs.length > 0 && (
        <div className="hdp-lightbox" onClick={closeLightbox}>
          <button className="hdp-lb-close" onClick={closeLightbox}><i className="bi bi-x-lg"></i></button>
          <button className="hdp-lb-prev" onClick={(e) => { e.stopPropagation(); prevImg(imgs.length); }}><i className="bi bi-chevron-left"></i></button>
          <div className="hdp-lb-img-wrap" onClick={(e) => e.stopPropagation()}>
            <img src={`${fileUrl}uploads/services/large/${imgs[lightbox.index].name}`} alt={`Photo ${lightbox.index + 1}`}
              onError={(e) => { e.target.src = "https://placehold.co/1200x800/0A3D62/ffffff?text=Photo"; }} />
            <div className="hdp-lb-counter">{lightbox.index + 1} / {imgs.length}</div>
          </div>
          <button className="hdp-lb-next" onClick={(e) => { e.stopPropagation(); nextImg(imgs.length); }}><i className="bi bi-chevron-right"></i></button>
          {imgs.length > 1 && (
            <div className="hdp-lb-thumbs" onClick={(e) => e.stopPropagation()}>
              {imgs.map((img, i) => (
                <div key={img.id}
                  className={`hdp-lb-thumb${i === lightbox.index ? " hdp-lb-thumb--active" : ""}`}
                  onClick={() => setLightbox((lb) => ({ ...lb, index: i }))}
                >
                  <img src={`${fileUrl}uploads/services/small/${img.name}`} alt={`Miniature ${i + 1}`}
                    onError={(e) => { e.target.src = "https://placehold.co/100x70/0A3D62/ffffff?text=P"; }} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ✅ SuggestedProperties directement sous le contenu, sans gap */}
      <SuggestedProperties serviceId={id} currentPath="/client/services" />
    </div>
  );
};

export default ClientDetailsPage;