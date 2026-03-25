import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { apiUrl, fileUrl, token, getUser, isAuthenticated, reviewsFeatureEnabled } from "./http";
import { toast } from "react-toastify";
import Header from "./Header";
import Footer from "./footer";
import SponsorsBar from "./SponsorsBar";
import SuggestedProperties from "./SuggestedProperties";
import AmenitiesSection from "./AmenitiesSection";
import BookingForm from "../reservations/BookingForm";

import "../../css/HomeDetails.css";

const HomeDetails = () => {
    const params = useParams();
    const navigate = useNavigate();
    const [homeDetails, setHomeDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lightbox, setLightbox] = useState({ open: false, index: 0 });

    // ── Reviews state ──
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [newReview, setNewReview] = useState({ rating: 0, comment: "" });
    const [hoverRating, setHoverRating] = useState(0);
    const [submittingReview, setSubmittingReview] = useState(false);

    const openLightbox = (index) => setLightbox({ open: true, index });
    const closeLightbox = () => setLightbox({ open: false, index: 0 });
    const prevImg = (total) => setLightbox(lb => ({ ...lb, index: (lb.index - 1 + total) % total }));
    const nextImg = (total) => setLightbox(lb => ({ ...lb, index: (lb.index + 1) % total }));

    const fetchHome = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${apiUrl}service-detail/${params.id}`, { method: 'GET' });
            if (!res.ok) throw new Error('Hébergement non trouvé');
            const result = await res.json();
            if (result.status === true) {
                setHomeDetails(result.data);
            } else {
                setError('Hébergement non trouvé');
            }
        } catch (error) {
            console.error('Error fetching home details:', error);
            setError('Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchHome(); }, [params.id]);

    const fetchReviews = async () => {
        if (!reviewsFeatureEnabled) { setReviews([]); setReviewsLoading(false); return; }
        try {
            setReviewsLoading(true);
            const res = await fetch(`${apiUrl}services/${params.id}/reviews`);
            const data = await res.json();
            setReviews(data.status === true ? data.data || [] : []);
        } catch {
            setReviews([]);
        } finally {
            setReviewsLoading(false);
        }
    };

    useEffect(() => { fetchReviews(); }, [params.id]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (newReview.rating === 0) { toast.warning("Veuillez sélectionner une note."); return; }
        if (!newReview.comment.trim()) { toast.warning("Veuillez écrire un commentaire."); return; }
        if (!reviewsFeatureEnabled) { toast.info("Les avis ne sont pas encore disponibles."); return; }
        const user = getUser();
        if (!user?.id) { toast.error("Vous devez être connecté."); return; }
        setSubmittingReview(true);
        try {
            const res = await fetch(`${apiUrl}services/${params.id}/reviews`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": "Bearer " + token(),
                },
                body: JSON.stringify({ user_id: user.id, rating: newReview.rating, comment: newReview.comment }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Erreur lors de l'envoi");
            toast.success("✅ Avis publié avec succès !");
            setNewReview({ rating: 0, comment: "" });
            fetchReviews();
        } catch (err) {
            toast.error(err.message || "Une erreur est survenue.");
        } finally {
            setSubmittingReview(false);
        }
    };

    const translateType = (type) => {
        const translations = { apartment: "Appartement", house: "Maison", villa: "Villa" };
        return translations[type] || type;
    };

    // Loading skeleton
    if (loading) {
        return (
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
                <SponsorsBar />
                <Footer />
            </>
        );
    }

    if (error || !homeDetails) {
        return (
            <>
                <Header />
                <div className="hdp-error-state">
                    <div className="hdp-error-icon"><i className="bi bi-house-x"></i></div>
                    <h2>Hébergement introuvable</h2>
                    <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link to="/homes" className="hdp-back-btn">
                        <i className="bi bi-arrow-left"></i> Retour aux hébergements
                    </Link>
                </div>
                <SponsorsBar />
                <Footer />
            </>
        );
    }

    const isReservedService = homeDetails.availability === 'reserved';
    const serviceAvailableFrom = homeDetails.end_date || homeDetails.reserved_until || null;
    const reservedDateStr = serviceAvailableFrom
        ? new Date(serviceAvailableFrom).toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" })
        : null;
    const availBadge = homeDetails.availability === 'available'
        ? <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
        : <span className="hdp-badge hdp-badge-reserved">
            {isReservedService ? (reservedDateStr ? `📅 Dès le ${reservedDateStr}` : "🔒 Réservé") : "✗ Indisponible"}
          </span>;

    return (
        <>
            <Header />

            <div className="hdp-page">

                {/* Breadcrumb */}
                <div className="hdp-breadcrumb">
                    <div className="container">
                        <Link to="/homes" className="hdp-back-link">
                            <i className="bi bi-arrow-left"></i> Retour aux hébergements
                        </Link>
                        <span className="hdp-bc-sep">/</span>
                        <span className="hdp-bc-current">{homeDetails.title}</span>
                    </div>
                </div>

                {/* ── Gallery ── */}
                <div className="hdp-gallery-wrap">
                {(() => {
                    const imgs = homeDetails.images ?? [];
                    const count = imgs.length;
                    if (count === 0) {
                        return (
                            <div className="hdp-hero-image">
                                <div className="hdp-hero-placeholder"><i className="bi bi-image"></i></div>
                                <div className="hdp-hero-badges">
                                    <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
                                    {availBadge}
                                </div>
                            </div>
                        );
                    }
                    if (count === 1) {
                        return (
                            <div className="hdp-hero-image">
                                <img className="hdp-hero-img" src={`${fileUrl}uploads/services/large/${imgs[0].name}`}
                                    alt={homeDetails.title} onClick={() => openLightbox(0)} style={{ cursor: 'pointer' }}
                                    onError={e => { e.target.src = 'https://placehold.co/1200x520/0A3D62/ffffff?text=No+Image'; }} />
                                <div className="hdp-hero-badges">
                                    <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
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
                                            onError={e => { e.target.src = 'https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo'; }} />
                                    </div>
                                ))}
                                <div className="hdp-hero-badges">
                                    <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
                                    {availBadge}
                                </div>
                            </div>
                        );
                    }
                    return (
                        <div className="hdp-gallery-airbnb">
                            <div className="hdp-gallery-main" onClick={() => openLightbox(0)}>
                                <img src={`${fileUrl}uploads/services/large/${imgs[0].name}`} alt="Photo principale"
                                    onError={e => { e.target.src = 'https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo'; }} />
                            </div>
                            <div className="hdp-gallery-grid">
                                {imgs.slice(1, 5).map((img, i) => (
                                    <div key={img.id} className="hdp-gallery-cell" onClick={() => openLightbox(i + 1)}>
                                        <img src={`${fileUrl}uploads/services/large/${img.name}`} alt={`Photo ${i + 2}`}
                                            onError={e => { e.target.src = 'https://placehold.co/800x600/e2e8f0/94a3b8?text=Photo'; }} />
                                        {i === 3 && count > 5 && <div className="hdp-gallery-more">+{count - 5} photos</div>}
                                    </div>
                                ))}
                            </div>
                            <div className="hdp-hero-badges">
                                <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
                                {availBadge}
                            </div>
                            <button className="hdp-gallery-all-btn" onClick={() => openLightbox(0)}>
                                <i className="bi bi-camera"></i> Voir toutes les photos ({count})
                            </button>
                        </div>
                    );
                })()}
                </div>

                {/* Quick Stats Bar */}
                <div className="hdp-quick-stats">
                    <div className="container">
                        <div className="hdp-qs-inner">
                            <div className="hdp-qs-item">
                                <span className="hdp-qs-icon"><i className="bi bi-house-door-fill"></i></span>
                                <div>
                                    <span className="hdp-qs-label">Type</span>
                                    <span className="hdp-qs-val">{translateType(homeDetails.type)}</span>
                                </div>
                            </div>
                            <div className="hdp-qs-divider" />
                            <div className="hdp-qs-item">
                                <span className="hdp-qs-icon"><i className="bi bi-geo-alt-fill"></i></span>
                                <div>
                                    <span className="hdp-qs-label">Localisation</span>
                                    <span className="hdp-qs-val">{homeDetails.localisation}</span>
                                </div>
                            </div>
                            <div className="hdp-qs-divider" />
                            <div className="hdp-qs-item">
                                <span className="hdp-qs-icon hdp-qs-icon--price"><i className="bi bi-cash-coin"></i></span>
                                <div>
                                    <span className="hdp-qs-label">Tarif</span>
                                    {homeDetails.rental_type === 'both' ? (
                                        <div className="hdp-qs-price-stack">
                                            <span className="hdp-qs-val hdp-qs-val--price">
                                                {parseFloat(homeDetails.price_per_day).toFixed(0)} DT<span className="hdp-qs-period">/jour</span>
                                            </span>
                                            <span className="hdp-qs-val hdp-qs-val--price hdp-qs-val--secondary">
                                                {parseFloat(homeDetails.price_per_month).toFixed(0)} DT<span className="hdp-qs-period">/mois</span>
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="hdp-qs-val hdp-qs-val--price">
                                            {homeDetails.rental_type === 'daily' ? (
                                                <>{parseFloat(homeDetails.price_per_day).toFixed(0)} DT<span className="hdp-qs-period">/jour</span></>
                                            ) : (
                                                <>{parseFloat(homeDetails.price_per_month || homeDetails.price_per_day || 0).toFixed(0)} DT<span className="hdp-qs-period">/mois</span></>
                                            )}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="hdp-qs-divider" />
                            <div className="hdp-qs-item">
                                <span className={`hdp-qs-icon ${homeDetails.availability === 'available' ? 'hdp-qs-icon--green' : 'hdp-qs-icon--amber'}`}>
                                    <i className={`bi ${homeDetails.availability === 'available' ? 'bi-check-circle-fill' : 'bi-lock-fill'}`}></i>
                                </span>
                                <div>
                                    <span className="hdp-qs-label">Statut</span>
                                    <span className={`hdp-qs-val ${homeDetails.availability === 'available' ? 'hdp-qs-val--green' : 'hdp-qs-val--amber'}`}>
                                        {homeDetails.availability === 'available' ? 'Disponible'
                                            : reservedDateStr ? `Dès le ${reservedDateStr}` : 'Réservé'}
                                    </span>
                                </div>
                            </div>
                            {(homeDetails.images?.length ?? 0) > 0 && (
                                <>
                                    <div className="hdp-qs-divider" />
                                    <div className="hdp-qs-item">
                                        <span className="hdp-qs-icon"><i className="bi bi-images"></i></span>
                                        <div>
                                            <span className="hdp-qs-label">Photos</span>
                                            <span className="hdp-qs-val">{homeDetails.images.length} photo{homeDetails.images.length > 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Two-column layout */}
                <div className="container">
                    <div className="hdp-layout">

                        {/* ── Main content ── */}
                        <div className="hdp-main">
                            <div className="hdp-info-card">
                                <div className="hdp-title-row">
                                    <div className="hdp-title-row-left">
                                        <h1 className="hdp-property-title">{homeDetails.title}</h1>
                                        <p className="hdp-location">
                                            <i className="bi bi-geo-alt-fill"></i>
                                            {homeDetails.localisation}
                                        </p>
                                    </div>
                                </div>

                                {homeDetails.short_description && (
                                    <div className="hdp-short-desc">
                                        <p>{homeDetails.short_description}</p>
                                    </div>
                                )}

                                {homeDetails.full_description && (
                                    <div className="hdp-section">
                                        <h3 className="hdp-section-title">
                                            <span className="hdp-section-icon"><i className="bi bi-text-paragraph"></i></span>
                                            Description complète
                                        </h3>
                                        <div className="hdp-desc-content" dangerouslySetInnerHTML={{ __html: homeDetails.full_description }} />
                                    </div>
                                )}

                                {/* ✅ SECTION CARACTÉRISTIQUES SUPPRIMÉE */}

                                {/* ── Amenities Section ── */}
                                {homeDetails.amenities && homeDetails.amenities.length > 0 && (
                                    <AmenitiesSection amenities={homeDetails.amenities} />
                                )}
                            </div>

                            {/* ── Host / Publisher section ── */}
                            {(() => {
                                const host = homeDetails.user || homeDetails.partner || null;
                                const hostName = host?.name || 'TuniLoc';
                                const hostRole = host?.role === 'partner' ? 'Partenaire certifié' : 'Équipe TuniLoc';
                                const isPartner = !!host && host.role !== 'admin';
                                const avgRating = reviews.length > 0
                                    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
                                    : null;
                                return (
                                    <div className="hdp-host-card">
                                        <h3 className="hdp-section-title">
                                            <span className="hdp-section-icon"><i className="bi bi-person-badge-fill"></i></span>
                                            Publié par
                                        </h3>
                                        <div className="hdp-host-inner">
                                            <div className="hdp-host-avatar">
                                                {hostName[0]?.toUpperCase()}
                                            </div>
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
                                            <div className="hdp-host-feat">
                                                <i className="bi bi-shield-check"></i>
                                                <span>Identité vérifiée</span>
                                            </div>
                                            <div className="hdp-host-feat">
                                                <i className="bi bi-star-fill"></i>
                                                <span>Hôte de confiance</span>
                                            </div>
                                            <div className="hdp-host-feat">
                                                <i className="bi bi-clock-fill"></i>
                                                <span>Répond rapidement</span>
                                            </div>
                                        </div>
                                        {/* ✅ BOUTON "VOIR LE PROFIL" AJOUTÉ */}
                                        {isPartner && host?.id && (
                                            <div className="hdp-host-profile-btn-wrap">
                                                <Link to={`/partner/${host.id}`} className="hdp-host-profile-btn">
                                                    <i className="bi bi-person-circle"></i>
                                                    Voir le profil
                                                    <i className="bi bi-arrow-right"></i>
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}

                            {/* ── Reviews Section ── */}
                            <div className="hdp-reviews-card">
                                <h3 className="hdp-section-title hdp-reviews-heading">
                                    <span className="hdp-section-icon"><i className="bi bi-star-fill"></i></span>
                                    Avis &amp; Commentaires
                                    {!reviewsLoading && (
                                        <span className="hdp-reviews-count">{reviews.length} avis</span>
                                    )}
                                </h3>

                                {!reviewsLoading && reviews.length > 0 && (() => {
                                    const avg = reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length;
                                    return (
                                        <div className="hdp-reviews-summary">
                                            <div className="hdp-reviews-avg-score">{avg.toFixed(1)}</div>
                                            <div className="hdp-reviews-avg-right">
                                                <div className="hdp-reviews-stars">
                                                    {[1,2,3,4,5].map(s => (
                                                        <i key={s} className={`bi ${s <= Math.round(avg) ? 'bi-star-fill' : 'bi-star'}`}></i>
                                                    ))}
                                                </div>
                                                <p className="hdp-reviews-avg-label">Note moyenne sur {reviews.length} avis</p>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {reviewsLoading ? (
                                    <div className="hdp-reviews-loading">
                                        {[1,2].map(i => (
                                            <div key={i} className="hdp-review-skeleton">
                                                <div className="hdp-skeleton-block" style={{width: 40, height: 40, borderRadius: '50%'}} />
                                                <div style={{flex: 1}}>
                                                    <div className="hdp-skeleton-block" style={{height: 14, width: '40%', marginBottom: 8}} />
                                                    <div className="hdp-skeleton-block" style={{height: 12, width: '80%'}} />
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
                                                        <span className="hdp-review-name">
                                                            {review.user_name || review.user?.name || "Utilisateur"}
                                                        </span>
                                                        <span className="hdp-review-date">
                                                            {review.created_at
                                                                ? new Date(review.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
                                                                : ""}
                                                        </span>
                                                    </div>
                                                    <div className="hdp-review-stars">
                                                        {[1,2,3,4,5].map(s => (
                                                            <i key={s} className={`bi ${s <= (review.rating || 0) ? 'bi-star-fill' : 'bi-star'}`}></i>
                                                        ))}
                                                    </div>
                                                    <p className="hdp-review-text">{review.comment}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="hdp-reviews-form-wrap">
                                    {isAuthenticated() ? (
                                        <form className="hdp-reviews-form" onSubmit={handleSubmitReview}>
                                            <h4 className="hdp-reviews-form-title">Laisser un avis</h4>
                                            <div className="hdp-star-picker">
                                                <span className="hdp-star-picker-label">Votre note :</span>
                                                <div className="hdp-star-picker-stars">
                                                    {[1,2,3,4,5].map(s => (
                                                        <button key={s} type="button"
                                                            className={`hdp-star-btn ${s <= (hoverRating || newReview.rating) ? 'hdp-star-btn--active' : ''}`}
                                                            onMouseEnter={() => setHoverRating(s)}
                                                            onMouseLeave={() => setHoverRating(0)}
                                                            onClick={() => setNewReview(r => ({ ...r, rating: s }))}
                                                        >
                                                            <i className="bi bi-star-fill"></i>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <textarea className="hdp-reviews-textarea" rows={4}
                                                placeholder="Partagez votre expérience avec cet hébergement..."
                                                value={newReview.comment}
                                                onChange={e => setNewReview(r => ({ ...r, comment: e.target.value }))}
                                            />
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
                            <BookingForm service={homeDetails} />

                            {/* 2ÈME CARTE SIDEBAR — Infos rapides sur le bien */}
                            <div className="hdp-sidebar-info-card">
                                <h4 className="hdp-sidebar-info-title">
                                    <i className="bi bi-info-circle-fill"></i>
                                    Infos rapides
                                </h4>
                                <ul className="hdp-sidebar-info-list">
                                    <li className="hdp-sidebar-info-item">
                                        <span className="hdp-sidebar-info-icon hdp-fi--blue">
                                            <i className="bi bi-house-door-fill"></i>
                                        </span>
                                        <span className="hdp-sidebar-info-label">Type</span>
                                        <span className="hdp-sidebar-info-val">{translateType(homeDetails.type)}</span>
                                    </li>
                                    <li className="hdp-sidebar-info-item">
                                        <span className="hdp-sidebar-info-icon hdp-fi--teal">
                                            <i className="bi bi-geo-alt-fill"></i>
                                        </span>
                                        <span className="hdp-sidebar-info-label">Localisation</span>
                                        <span className="hdp-sidebar-info-val">{homeDetails.localisation}</span>
                                    </li>
                                    {/* Tarif avec affichage jour ET mois si applicable */}
                                    {homeDetails.rental_type === 'both' ? (
                                        <>
                                            <li className="hdp-sidebar-info-item">
                                                <span className="hdp-sidebar-info-icon hdp-fi--gold">
                                                    <i className="bi bi-sun-fill"></i>
                                                </span>
                                                <span className="hdp-sidebar-info-label">Tarif / jour</span>
                                                <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">
                                                    {parseFloat(homeDetails.price_per_day).toFixed(0)} DT
                                                </span>
                                            </li>
                                            <li className="hdp-sidebar-info-item">
                                                <span className="hdp-sidebar-info-icon hdp-fi--teal">
                                                    <i className="bi bi-calendar-month-fill"></i>
                                                </span>
                                                <span className="hdp-sidebar-info-label">Tarif / mois</span>
                                                <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">
                                                    {parseFloat(homeDetails.price_per_month).toFixed(0)} DT
                                                </span>
                                            </li>
                                        </>
                                    ) : (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--gold">
                                                <i className="bi bi-cash-coin"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Tarif</span>
                                            <span className="hdp-sidebar-info-val hdp-sidebar-info-val--price">
                                                {homeDetails.rental_type === 'daily'
                                                    ? `${parseFloat(homeDetails.price_per_day).toFixed(0)} DT/jour`
                                                    : `${parseFloat(homeDetails.price_per_month || homeDetails.price_per_day || 0).toFixed(0)} DT/mois`}
                                            </span>
                                        </li>
                                    )}
                                    <li className="hdp-sidebar-info-item">
                                        <span className={`hdp-sidebar-info-icon ${homeDetails.availability === 'available' ? 'hdp-fi--green' : 'hdp-fi--amber'}`}>
                                            <i className={`bi ${homeDetails.availability === 'available' ? 'bi-check-circle-fill' : 'bi-lock-fill'}`}></i>
                                        </span>
                                        <span className="hdp-sidebar-info-label">Disponibilité</span>
                                        <span className={`hdp-sidebar-info-val ${homeDetails.availability === 'available' ? 'hdp-available' : 'hdp-reserved'}`}>
                                            {homeDetails.availability === 'available' ? 'Disponible'
                                                : reservedDateStr ? `Dès le ${reservedDateStr}` : 'Réservé'}
                                        </span>
                                    </li>
                                    {homeDetails.rooms && (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--blue">
                                                <i className="bi bi-door-open-fill"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Chambres</span>
                                            <span className="hdp-sidebar-info-val">{homeDetails.rooms}</span>
                                        </li>
                                    )}
                                    {homeDetails.surface && (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--teal">
                                                <i className="bi bi-arrows-angle-expand"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Superficie</span>
                                            <span className="hdp-sidebar-info-val">{homeDetails.surface} m²</span>
                                        </li>
                                    )}
                                    {homeDetails.bathrooms && (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--blue">
                                                <i className="bi bi-droplet-fill"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Salles de bain</span>
                                            <span className="hdp-sidebar-info-val">{homeDetails.bathrooms}</span>
                                        </li>
                                    )}
                                    {homeDetails.capacity && (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--purple">
                                                <i className="bi bi-people-fill"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Capacité</span>
                                            <span className="hdp-sidebar-info-val">{homeDetails.capacity} pers.</span>
                                        </li>
                                    )}
                                    {(homeDetails.images?.length ?? 0) > 0 && (
                                        <li className="hdp-sidebar-info-item">
                                            <span className="hdp-sidebar-info-icon hdp-fi--purple">
                                                <i className="bi bi-images"></i>
                                            </span>
                                            <span className="hdp-sidebar-info-label">Photos</span>
                                            <span className="hdp-sidebar-info-val">{homeDetails.images.length} photo{homeDetails.images.length > 1 ? 's' : ''}</span>
                                        </li>
                                    )}
                                    <li className="hdp-sidebar-info-item">
                                        <span className="hdp-sidebar-info-icon hdp-fi--slate">
                                            <i className="bi bi-hash"></i>
                                        </span>
                                        <span className="hdp-sidebar-info-label">Référence</span>
                                        <span className="hdp-sidebar-info-val">TL-{String(homeDetails.id || '').padStart(4, '0')}</span>
                                    </li>
                                </ul>
                            </div>

                        </div>
                        {/* end sidebar */}

                    </div>
                </div>

            </div>
            {/* end hdp-page */}

            {/* Lightbox */}
            {lightbox.open && (() => {
                const imgs = homeDetails.images ?? [];
                const total = imgs.length;
                return (
                    <div className="hdp-lightbox" onClick={closeLightbox}>
                        <button className="hdp-lb-close" onClick={closeLightbox}><i className="bi bi-x-lg"></i></button>
                        <button className="hdp-lb-prev" onClick={e => { e.stopPropagation(); prevImg(total); }}><i className="bi bi-chevron-left"></i></button>
                        <div className="hdp-lb-img-wrap" onClick={e => e.stopPropagation()}>
                            <img src={`${fileUrl}uploads/services/large/${imgs[lightbox.index].name}`}
                                alt={`Photo ${lightbox.index + 1}`}
                                onError={e => { e.target.src = 'https://placehold.co/1200x800/0A3D62/ffffff?text=Photo'; }} />
                            <div className="hdp-lb-counter">{lightbox.index + 1} / {total}</div>
                        </div>
                        <button className="hdp-lb-next" onClick={e => { e.stopPropagation(); nextImg(total); }}><i className="bi bi-chevron-right"></i></button>
                        {total > 1 && (
                            <div className="hdp-lb-thumbs" onClick={e => e.stopPropagation()}>
                                {imgs.map((img, i) => (
                                    <div key={img.id}
                                        className={`hdp-lb-thumb${i === lightbox.index ? ' hdp-lb-thumb--active' : ''}`}
                                        onClick={() => setLightbox(lb => ({ ...lb, index: i }))}
                                    >
                                        <img src={`${fileUrl}uploads/services/small/${img.name}`} alt={`Miniature ${i + 1}`}
                                            onError={e => { e.target.src = 'https://placehold.co/100x70/0A3D62/ffffff?text=P'; }} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })()}
            <SuggestedProperties serviceId={params.id} currentPath="/home" />

            <SponsorsBar />
            
            <Footer />
        </>
    );
};

export default HomeDetails;