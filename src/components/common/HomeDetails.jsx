import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { apiUrl, fileUrl } from "./http";
import Header from "./Header";
import Footer from "./footer";
import "../../css/HomeDetails.css";

const HomeDetails = () => {
    const params = useParams();
    const [homeDetails, setHomeDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lightbox, setLightbox] = useState({ open: false, index: 0 });

    const openLightbox = (index) => setLightbox({ open: true, index });
    const closeLightbox = () => setLightbox({ open: false, index: 0 });
    const prevImg = (total) => setLightbox(lb => ({ ...lb, index: (lb.index - 1 + total) % total }));
    const nextImg = (total) => setLightbox(lb => ({ ...lb, index: (lb.index + 1) % total }));

    const fetchHome = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${apiUrl}service-detail/${params.id}`, {
                method: 'GET'
            });

            if (!res.ok) {
                throw new Error('Hébergement non trouvé');
            }

            const result = await res.json();
            console.log(result);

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

    useEffect(() => {
        fetchHome();
    }, [params.id]);

    // Traduire le type
    const translateType = (type) => {
        const translations = {
            apartment: "Appartement",
            house: "Maison",
            villa: "Villa",
        };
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
                <Footer />
            </>
        );
    }

    // Error state
    if (error || !homeDetails) {
        return (
            <>
                <Header />
                <div className="hdp-error-state">
                    <div className="hdp-error-icon">
                        <i className="bi bi-house-x"></i>
                    </div>
                    <h2>Hébergement introuvable</h2>
                    <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link to="/homes" className="hdp-back-btn">
                        <i className="bi bi-arrow-left"></i>
                        Retour aux hébergements
                    </Link>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Header />

            <div className="hdp-page">

                {/* Breadcrumb */}
                <div className="hdp-breadcrumb">
                    <div className="container">
                        <Link to="/homes" className="hdp-back-link">
                            <i className="bi bi-arrow-left"></i>
                            Retour aux hébergements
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
                                    {homeDetails.availability === 'available' && (
                                        <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
                                    )}
                                </div>
                            </div>
                        );
                    }
                    if (count === 1) {
                        return (
                            <div className="hdp-hero-image">
                                <img className="hdp-hero-img" src={`${fileUrl}uploads/services/large/${imgs[0].name}`}
                                    alt={homeDetails.title}
                                    onClick={() => openLightbox(0)}
                                    style={{ cursor: 'pointer' }}
                                    onError={e => { e.target.src = 'https://placehold.co/1200x520/0A3D62/ffffff?text=No+Image'; }} />
                                <div className="hdp-hero-badges">
                                    <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
                                    {homeDetails.availability === 'available' && (
                                        <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
                                    )}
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
                                    {homeDetails.availability === 'available' && (
                                        <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
                                    )}
                                </div>
                            </div>
                        );
                    }
                    // 4+ images: Airbnb grid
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
                                        {i === 3 && count > 5 && (
                                            <div className="hdp-gallery-more">+{count - 5} photos</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="hdp-hero-badges">
                                <span className="hdp-badge hdp-badge-type">{translateType(homeDetails.type)}</span>
                                {homeDetails.availability === 'available' && (
                                    <span className="hdp-badge hdp-badge-available"><i className="bi bi-check-circle-fill"></i> Disponible</span>
                                )}
                            </div>
                            <button className="hdp-gallery-all-btn" onClick={() => openLightbox(0)}>
                                <i className="bi bi-camera"></i> Voir toutes les photos ({count})
                            </button>
                        </div>
                    );
                })()
                }
                </div>

                {/* Summary Strip */}
                <div className="hdp-summary-strip">
                    <div className="container">
                        <div className="hdp-strip-inner">
                            <div className="hdp-strip-item">
                                <i className="bi bi-house-door-fill"></i>
                                <span>{translateType(homeDetails.type)}</span>
                            </div>
                            <div className="hdp-strip-divider" />
                            <div className="hdp-strip-item">
                                <i className="bi bi-geo-alt-fill"></i>
                                <span>{homeDetails.localisation}</span>
                            </div>
                            <div className="hdp-strip-divider" />
                            <div className="hdp-strip-item hdp-strip-price">
                                <span className="hdp-strip-price-val">{homeDetails.price} DT</span>
                                <span className="hdp-strip-price-period">/mois</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Two-column layout */}
                <div className="container">
                    <div className="hdp-layout">

                        {/* Main content */}
                        <div className="hdp-main">
                            <div className="hdp-info-card">
                                <div className="hdp-title-row">
                                    <h1 className="hdp-property-title">{homeDetails.title}</h1>
                                    <p className="hdp-location">
                                        <i className="bi bi-geo-alt-fill"></i>
                                        {homeDetails.localisation}
                                    </p>
                                </div>

                                {homeDetails.short_description && (
                                    <div className="hdp-short-desc">
                                        <p>{homeDetails.short_description}</p>
                                    </div>
                                )}

                                {homeDetails.content && (
                                    <div className="hdp-section">
                                        <h3 className="hdp-section-title">
                                            <span className="hdp-section-icon"><i className="bi bi-text-paragraph"></i></span>
                                            Description complète
                                        </h3>
                                        <div className="hdp-desc-content">
                                            <p>{homeDetails.content}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="hdp-section">
                                    <h3 className="hdp-section-title">
                                        <span className="hdp-section-icon"><i className="bi bi-grid-3x3-gap-fill"></i></span>
                                        Caractéristiques
                                    </h3>
                                    <div className="hdp-features-grid">
                                        <div className="hdp-feature-item">
                                            <div className="hdp-feature-icon">
                                                <i className="bi bi-house-door-fill"></i>
                                            </div>
                                            <div className="hdp-feature-text">
                                                <span className="hdp-feature-label">Type</span>
                                                <span className="hdp-feature-value">{translateType(homeDetails.type)}</span>
                                            </div>
                                        </div>
                                        <div className="hdp-feature-item">
                                            <div className="hdp-feature-icon">
                                                <i className="bi bi-geo-alt-fill"></i>
                                            </div>
                                            <div className="hdp-feature-text">
                                                <span className="hdp-feature-label">Localisation</span>
                                                <span className="hdp-feature-value">{homeDetails.localisation}</span>
                                            </div>
                                        </div>
                                        <div className="hdp-feature-item">
                                            <div className="hdp-feature-icon">
                                                <i className="bi bi-cash-coin"></i>
                                            </div>
                                            <div className="hdp-feature-text">
                                                <span className="hdp-feature-label">Prix mensuel</span>
                                                <span className="hdp-feature-value">{homeDetails.price} DT</span>
                                            </div>
                                        </div>
                                        <div className="hdp-feature-item">
                                            <div className="hdp-feature-icon">
                                                <i className={`bi ${homeDetails.availability === 'available' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`}></i>
                                            </div>
                                            <div className="hdp-feature-text">
                                                <span className="hdp-feature-label">Disponibilité</span>
                                                <span className={`hdp-feature-value ${homeDetails.availability === 'available' ? 'hdp-available' : 'hdp-unavailable'}`}>
                                                    {homeDetails.availability === 'available' ? 'Disponible' : 'Réservé'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="hdp-sidebar">
                            <div className="hdp-reservation-card">
                                <div className="hdp-res-header">
                                    <div className="hdp-res-price">
                                        <span className="hdp-res-price-val">{homeDetails.price} DT</span>
                                        <span className="hdp-res-price-period">par mois</span>
                                    </div>
                                </div>
                                <div className="hdp-res-body">
                                    {homeDetails.availability === 'available' ? (
                                        <>
                                            <Link to="/auth/signin" className="hdp-btn-reserve">
                                                <i className="bi bi-calendar-check-fill"></i>
                                                Réserver maintenant
                                            </Link>
                                            <div className="hdp-res-note">
                                                <i className="bi bi-shield-check"></i>
                                                Réservation sécurisée — Connectez-vous pour continuer
                                            </div>
                                        </>
                                    ) : (
                                        <div className="hdp-not-available">
                                            <i className="bi bi-x-circle-fill"></i>
                                            <p>Indisponible actuellement</p>
                                        </div>
                                    )}

                                    <div className="hdp-contact-block">
                                        <p className="hdp-contact-label">Besoin d'aide ?</p>
                                        <a href="tel:+21692037668" className="hdp-contact-link">
                                            <i className="bi bi-telephone-fill"></i>
                                            +216 92 037 668
                                        </a>
                                        <a href="mailto:contact@tuniloc.tn" className="hdp-contact-link">
                                            <i className="bi bi-envelope-fill"></i>
                                            contact@tuniloc.tn
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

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
                                    <div
                                        key={img.id}
                                        className={`hdp-lb-thumb${i === lightbox.index ? ' hdp-lb-thumb--active' : ''}`}
                                        onClick={() => setLightbox(lb => ({ ...lb, index: i }))}
                                    >
                                        <img
                                            src={`${fileUrl}uploads/services/small/${img.name}`}
                                            alt={`Miniature ${i + 1}`}
                                            onError={e => { e.target.src = 'https://placehold.co/100x70/0A3D62/ffffff?text=P'; }}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })()}

            <Footer />
        </>
    );
};

export default HomeDetails;