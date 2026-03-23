import React, { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate, useOutletContext, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { apiUrl, fileUrl, token, reviewsFeatureEnabled } from "../../common/http";
import { Authcontext } from "../../authentication/Auth";
import SuggestedProperties from "../../common/SuggestedProperties";
import "../../../css/HomeDetails.css";

const ClientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(Authcontext);
  const { darkMode } = useOutletContext?.() || {};

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  const [lightbox, setLightbox] = useState({ open: false, index: 0 });

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, comment: "" });
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [showReservation, setShowReservation] = useState(false);
  const [reservationStep, setReservationStep] = useState(1);
  const [reservationData, setReservationData] = useState({
    nom: "", email: "", telephone: "", startDate: "", months: 1, days: 1, rentalMode: "monthly",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submittingReservation, setSubmittingReservation] = useState(false);
  const modalRef = useRef(null);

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

  const fetchReviews = async () => {
    if (!reviewsFeatureEnabled) { setReviews([]); setReviewsLoading(false); return; }
    try {
      setReviewsLoading(true);
      const endpoints = [`${apiUrl}services/${id}/reviews`, `${apiUrl}service/${id}/reviews`];
      for (const endpoint of endpoints) {
        const res = await fetch(endpoint);
        if (res.status === 404) continue;
        const data = await res.json();
        setReviews(data.status === true ? data.data || [] : []);
        return;
      }
      setReviews([]);
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, [id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (newReview.rating === 0) { toast.warning("Veuillez sélectionner une note."); return; }
    if (!newReview.comment.trim()) { toast.warning("Veuillez écrire un commentaire."); return; }
    if (!reviewsFeatureEnabled) { toast.info("Les avis ne sont pas encore disponibles."); return; }
    if (!user?.id) { toast.error("Vous devez être connecté."); return; }
    setSubmittingReview(true);
    try {
      const endpoints = [`${apiUrl}services/${id}/reviews`, `${apiUrl}service/${id}/reviews`];
      let publishOk = false;
      let lastError = "Erreur lors de l'envoi";
      for (const endpoint of endpoints) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + token() },
          body: JSON.stringify({ user_id: user.id, rating: newReview.rating, comment: newReview.comment }),
        });
        let data = null;
        try { data = await res.json(); } catch { data = null; }
        if (res.ok) { publishOk = true; break; }
        if (res.status === 404) continue;
        lastError = data?.message || lastError;
        break;
      }
      if (!publishOk) throw new Error(lastError);
      toast.success("Avis publié avec succès !");
      setNewReview({ rating: 0, comment: "" });
      fetchReviews();
    } catch (err) {
      toast.error(err.message || "Une erreur est survenue.");
    } finally {
      setSubmittingReview(false);
    }
  };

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
      const res = await fetch(`${apiUrl}reserve/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: "Bearer " + token() },
        body: JSON.stringify({
          user_id: user.id,
          rental_type: reservationData.rentalMode,
          nb_mois: isDaily ? null : reservationData.months,
          nb_jours: isDaily ? reservationData.days : null,
          start_date: reservationData.startDate,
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
  const isDaily = reservationData.rentalMode === "daily";
  const totalPrice = isDaily
    ? (pricePerDay * reservationData.days).toFixed(2)
    : (pricePerMonth * reservationData.months).toFixed(2);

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
  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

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
                {avgRating && (
                  <div className="hdp-host-rating">
                    <span className="hdp-host-rating-val">⭐ {avgRating}</span>
                    <span className="hdp-host-rating-label">{reviews.length} avis</span>
                  </div>
                )}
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
                {!reviewsLoading && <span className="hdp-reviews-count">{reviews.length} avis</span>}
              </h3>

              {!reviewsLoading && reviews.length > 0 && (() => {
                const avg = reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length;
                return (
                  <div className="hdp-reviews-summary">
                    <div className="hdp-reviews-avg-score">{avg.toFixed(1)}</div>
                    <div className="hdp-reviews-avg-right">
                      <div className="hdp-reviews-stars">
                        {[1,2,3,4,5].map((s) => (
                          <i key={s} className={`bi ${s <= Math.round(avg) ? "bi-star-fill" : "bi-star"}`}></i>
                        ))}
                      </div>
                      <p className="hdp-reviews-avg-label">Note moyenne sur {reviews.length} avis</p>
                    </div>
                  </div>
                );
              })()}

              {reviewsLoading ? (
                <div className="hdp-reviews-loading">
                  {[1, 2].map((i) => (
                    <div key={i} className="hdp-review-skeleton">
                      <div className="hdp-skeleton-block" style={{ width: 40, height: 40, borderRadius: "50%" }} />
                      <div style={{ flex: 1 }}>
                        <div className="hdp-skeleton-block" style={{ height: 14, width: "40%", marginBottom: 8 }} />
                        <div className="hdp-skeleton-block" style={{ height: 12, width: "80%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <div className="hdp-reviews-empty">
                  <i className="bi bi-chat-square-text"></i>
                  <p>Aucun avis pour le moment. Soyez le premier à donner votre avis !</p>
                </div>
              ) : (
                <div className="hdp-reviews-list">
                  {reviews.map((review, idx) => (
                    <div key={review.id ?? idx} className="hdp-review-item">
                      <div className="hdp-review-avatar">
                        {(review.user_name || review.user?.name || "?")[0].toUpperCase()}
                      </div>
                      <div className="hdp-review-body">
                        <div className="hdp-review-meta">
                          <span className="hdp-review-name">{review.user_name || review.user?.name || "Utilisateur"}</span>
                          <span className="hdp-review-date">
                            {review.created_at
                              ? new Date(review.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
                              : ""}
                          </span>
                        </div>
                        <div className="hdp-review-stars">
                          {[1,2,3,4,5].map((s) => (
                            <i key={s} className={`bi ${s <= (review.rating || 0) ? "bi-star-fill" : "bi-star"}`}></i>
                          ))}
                        </div>
                        <p className="hdp-review-text">{review.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="hdp-reviews-form-wrap">
                {user?.id ? (
                  <form className="hdp-reviews-form" onSubmit={handleSubmitReview}>
                    <h4 className="hdp-reviews-form-title">Laisser un avis</h4>
                    <div className="hdp-star-picker">
                      <span className="hdp-star-picker-label">Votre note :</span>
                      <div className="hdp-star-picker-stars">
                        {[1,2,3,4,5].map((s) => (
                          <button key={s} type="button"
                            className={`hdp-star-btn ${s <= (hoverRating || newReview.rating) ? "hdp-star-btn--active" : ""}`}
                            onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setNewReview((r) => ({ ...r, rating: s }))}>
                            <i className="bi bi-star-fill"></i>
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea className="hdp-reviews-textarea" rows={4}
                      placeholder="Partagez votre expérience avec cet hébergement..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview((r) => ({ ...r, comment: e.target.value }))} />
                    <button type="submit" className="hdp-reviews-submit-btn" disabled={submittingReview}>
                      {submittingReview
                        ? <><i className="bi bi-arrow-repeat hdp-spin"></i> Envoi…</>
                        : <><i className="bi bi-send-fill"></i> Publier l'avis</>}
                    </button>
                  </form>
                ) : (
                  <div className="hdp-reviews-login-prompt">
                    <i className="bi bi-lock-fill"></i>
                    <p>
                      <Link to="/auth/signin" className="hdp-reviews-login-link">Connectez-vous</Link>
                      {" "}pour laisser un avis.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="hdp-sidebar">

            {/* Carte réservation principale */}
            <div className="hdp-reservation-card">
              <div className="hdp-res-header">
                {rentalType === 'both' ? (
                  <div className="hdp-res-price-dual">
                    <div className="hdp-res-price-row">
                      <span className="hdp-res-price-val">{pricePerDay.toFixed(0)} DT</span>
                      <span className="hdp-res-price-period">/ jour</span>
                    </div>
                    <div className="hdp-res-price-divider"></div>
                    <div className="hdp-res-price-row">
                      <span className="hdp-res-price-val hdp-res-price-val--secondary">{pricePerMonth.toFixed(0)} DT</span>
                      <span className="hdp-res-price-period">/ mois</span>
                    </div>
                  </div>
                ) : (
                  <div className="hdp-res-price">
                    {rentalType === 'daily' ? (
                      <>
                        <span className="hdp-res-price-val">{pricePerDay.toFixed(0)} DT</span>
                        <span className="hdp-res-price-period">/ jour</span>
                      </>
                    ) : (
                      <>
                        <span className="hdp-res-price-val">{(pricePerMonth || pricePerDay).toFixed(0)} DT</span>
                        <span className="hdp-res-price-period">/ mois</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="hdp-res-body">
                {isAvailable ? (
                  <>
                    <button className="hdp-btn-reserve" onClick={handleReserveClick}>
                      <i className="bi bi-calendar-check-fill"></i>
                      Réserver maintenant
                    </button>
                    <div className="hdp-res-note">
                      <i className="bi bi-shield-check"></i>
                      Réservation sécurisée — Annulation flexible
                    </div>
                  </>
                ) : (
                  <div className="hdp-unavail-card">
                    <div className="hdp-unavail-icon">
                      <i className={`bi ${isReservedService ? 'bi-calendar-event-fill' : 'bi-slash-circle'}`}></i>
                    </div>
                    <div className="hdp-unavail-text">
                      <p className="hdp-unavail-title">
                        {isReservedService ? 'Ce logement est actuellement loué' : 'Logement indisponible'}
                      </p>
                      {isReservedService && reservedDateStr ? (
                        <p className="hdp-unavail-date">
                          <i className="bi bi-arrow-right-circle-fill"></i>
                          Disponible à partir du <strong>{reservedDateStr}</strong>
                        </p>
                      ) : isReservedService ? (
                        <p className="hdp-unavail-date">Disponible prochainement</p>
                      ) : (
                        <p className="hdp-unavail-date">Contactez-nous pour plus d'informations</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="hdp-contact-block">
                  <p className="hdp-contact-label">Besoin d'aide ?</p>
                  {service.phone && (
                    <a href={`tel:${service.phone}`} className="hdp-contact-link">
                      <i className="bi bi-telephone-fill"></i>{service.phone}
                    </a>
                  )}
                  {service.whatsapp && (
                    <a href={`https://wa.me/${service.whatsapp}`} target="_blank" rel="noreferrer" className="hdp-contact-link">
                      <i className="bi bi-whatsapp"></i>WhatsApp
                    </a>
                  )}
                  {service.email && (
                    <a href={`mailto:${service.email}`} className="hdp-contact-link">
                      <i className="bi bi-envelope-fill"></i>{service.email}
                    </a>
                  )}
                  {!service.phone && !service.whatsapp && !service.email && (
                    <>
                      <a href="tel:+21692037668" className="hdp-contact-link">
                        <i className="bi bi-telephone-fill"></i>+216 92 037 668
                      </a>
                      <a href="mailto:contact@tuniloc.tn" className="hdp-contact-link">
                        <i className="bi bi-envelope-fill"></i>contact@tuniloc.tn
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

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

      {/* ── Reservation Wizard Modal ── */}
      {showReservation && (
        <div className="hdp-modal-overlay" onClick={handleOverlayClick}>
          <div className="hdp-modal" ref={modalRef}>
            <div className="hdp-modal-header">
              <div className="hdp-modal-header-left">
                <i className="bi bi-calendar-check-fill"></i>
                <span>Réserver cet hébergement</span>
              </div>
              <button className="hdp-modal-close" onClick={closeReservation}><i className="bi bi-x-lg"></i></button>
            </div>
            <div className="hdp-modal-steps">
              <div className={`hdp-modal-step ${reservationStep >= 1 ? "hdp-modal-step--active" : ""}`}>
                <div className="hdp-modal-step-dot">1</div>
                <span>Vos informations</span>
              </div>
              <div className="hdp-modal-step-connector" />
              <div className={`hdp-modal-step ${reservationStep >= 2 ? "hdp-modal-step--active" : ""}`}>
                <div className="hdp-modal-step-dot">2</div>
                <span>Date &amp; Durée</span>
              </div>
            </div>
            <div className="hdp-modal-body">
              {reservationStep === 1 && (
                <div className="hdp-modal-step-content">
                  <p className="hdp-modal-step-desc">Vérifiez ou complétez vos informations de contact.</p>
                  <div className="hdp-modal-field">
                    <label className="hdp-modal-label"><i className="bi bi-person-fill"></i> Nom complet</label>
                    <input type="text" className={`hdp-modal-input ${formErrors.nom ? "hdp-modal-input--error" : ""}`}
                      placeholder="Votre nom complet" value={reservationData.nom}
                      onChange={(e) => setReservationData((d) => ({ ...d, nom: e.target.value }))} />
                    {formErrors.nom && <span className="hdp-modal-error">{formErrors.nom}</span>}
                  </div>
                  <div className="hdp-modal-field">
                    <label className="hdp-modal-label"><i className="bi bi-envelope-fill"></i> Adresse email</label>
                    <input type="email" className={`hdp-modal-input ${formErrors.email ? "hdp-modal-input--error" : ""}`}
                      placeholder="votre@email.com" value={reservationData.email}
                      onChange={(e) => setReservationData((d) => ({ ...d, email: e.target.value }))} />
                    {formErrors.email && <span className="hdp-modal-error">{formErrors.email}</span>}
                  </div>
                  <div className="hdp-modal-field">
                    <label className="hdp-modal-label"><i className="bi bi-telephone-fill"></i> Numéro de téléphone</label>
                    <input type="tel" className={`hdp-modal-input ${formErrors.telephone ? "hdp-modal-input--error" : ""}`}
                      placeholder="+216 XX XXX XXX" value={reservationData.telephone}
                      onChange={(e) => setReservationData((d) => ({ ...d, telephone: e.target.value }))} />
                    {formErrors.telephone && <span className="hdp-modal-error">{formErrors.telephone}</span>}
                  </div>
                </div>
              )}
              {reservationStep === 2 && (
                <div className="hdp-modal-step-content">
                  <p className="hdp-modal-step-desc">Choisissez la date de début et la durée de votre location.</p>

                  {/* Mode selector for 'both' rental type */}
                  {rentalType === 'both' && (
                    <div className="hdp-modal-field">
                      <label className="hdp-modal-label"><i className="bi bi-toggles"></i> Type de location</label>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                        <button
                          type="button"
                          className={`hdp-modal-btn ${reservationData.rentalMode === 'daily' ? 'hdp-modal-btn--primary' : 'hdp-modal-btn--ghost'}`}
                          onClick={() => setReservationData((d) => ({ ...d, rentalMode: 'daily' }))}
                          style={{ flex: 1 }}
                        >
                          <i className="bi bi-calendar-day"></i> Journalière
                        </button>
                        <button
                          type="button"
                          className={`hdp-modal-btn ${reservationData.rentalMode === 'monthly' ? 'hdp-modal-btn--primary' : 'hdp-modal-btn--ghost'}`}
                          onClick={() => setReservationData((d) => ({ ...d, rentalMode: 'monthly' }))}
                          style={{ flex: 1 }}
                        >
                          <i className="bi bi-calendar-month"></i> Mensuelle
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="hdp-modal-field">
                    <label className="hdp-modal-label"><i className="bi bi-calendar-event-fill"></i> Date de début</label>
                    <input type="date" className="hdp-modal-input" min={todayStr()} value={reservationData.startDate}
                      onChange={(e) => setReservationData((d) => ({ ...d, startDate: e.target.value }))} />
                  </div>

                  <div className="hdp-modal-field">
                    <label className="hdp-modal-label"><i className="bi bi-clock-fill"></i> Durée de location</label>
                    {reservationData.rentalMode === 'daily' ? (
                      <div className="hdp-months-selector">
                        <button type="button" className="hdp-months-btn"
                          onClick={() => setReservationData((d) => ({ ...d, days: Math.max(1, d.days - 1) }))}
                          disabled={reservationData.days <= 1}><i className="bi bi-dash-lg"></i></button>
                        <span className="hdp-months-val">{reservationData.days} jour{reservationData.days > 1 ? 's' : ''}</span>
                        <button type="button" className="hdp-months-btn"
                          onClick={() => setReservationData((d) => ({ ...d, days: Math.min(30, d.days + 1) }))}
                          disabled={reservationData.days >= 30}><i className="bi bi-plus-lg"></i></button>
                      </div>
                    ) : (
                      <div className="hdp-months-selector">
                        <button type="button" className="hdp-months-btn"
                          onClick={() => setReservationData((d) => ({ ...d, months: Math.max(1, d.months - 1) }))}
                          disabled={reservationData.months <= 1}><i className="bi bi-dash-lg"></i></button>
                        <span className="hdp-months-val">{reservationData.months} mois</span>
                        <button type="button" className="hdp-months-btn"
                          onClick={() => setReservationData((d) => ({ ...d, months: Math.min(12, d.months + 1) }))}
                          disabled={reservationData.months >= 12}><i className="bi bi-plus-lg"></i></button>
                      </div>
                    )}
                  </div>

                  <div className="hdp-modal-recap">
                    <div className="hdp-modal-recap-row">
                      {reservationData.rentalMode === 'daily' ? (
                        <span>{pricePerDay.toFixed(0)} DT × {reservationData.days} jour{reservationData.days > 1 ? 's' : ''}</span>
                      ) : (
                        <span>{pricePerMonth.toFixed(0)} DT × {reservationData.months} mois</span>
                      )}
                      <span className="hdp-modal-recap-total">{totalPrice} DT</span>
                    </div>
                    <p className="hdp-modal-recap-note">
                      <i className="bi bi-shield-check"></i>
                      Votre réservation est sécurisée et confirmée immédiatement.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="hdp-modal-footer">
              {reservationStep === 1 ? (
                <>
                  <button className="hdp-modal-btn hdp-modal-btn--ghost" onClick={closeReservation}>Annuler</button>
                  <button className="hdp-modal-btn hdp-modal-btn--primary" onClick={handleStep1Continue}>
                    Continuer <i className="bi bi-arrow-right"></i>
                  </button>
                </>
              ) : (
                <>
                  <button className="hdp-modal-btn hdp-modal-btn--ghost"
                    onClick={() => setReservationStep(1)} disabled={submittingReservation}>
                    <i className="bi bi-arrow-left"></i> Retour
                  </button>
                  <button className="hdp-modal-btn hdp-modal-btn--primary"
                    onClick={handleConfirmReservation} disabled={submittingReservation}>
                    {submittingReservation
                      ? <><i className="bi bi-arrow-repeat hdp-spin"></i> En cours…</>
                      : <><i className="bi bi-calendar-check-fill"></i> Confirmer la réservation</>}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ✅ SuggestedProperties directement sous le contenu, sans gap */}
      <SuggestedProperties serviceId={id} currentPath="/client/services" />
    </div>
  );
};

export default ClientDetailsPage;