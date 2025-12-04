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

    // Loading state
    if (loading) {
        return (
            <>
                <Header />
                <div className="container py-5 text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Chargement...</span>
                    </div>
                    <p className="mt-3 text-muted">Chargement des détails...</p>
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
                <div className="container py-5 text-center">
                    <i className="bi bi-exclamation-triangle" style={{ fontSize: '4rem', color: '#e74c3c' }}></i>
                    <h2 className="mt-3">Hébergement non trouvé</h2>
                    <p className="text-muted">L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link to="/homes" className="btn btn-primary mt-3">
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
            
            {/* Breadcrumb */}
            <div className="breadcrumb-section">
                <div className="container">
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
                            <li className="breadcrumb-item"><Link to="/homes">Hébergements</Link></li>
                            <li className="breadcrumb-item active">{homeDetails.title}</li>
                        </ol>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="home-details-page">
                <div className="container">
                    <div className="row">
                        {/* Left Column - Images & Details */}
                        <div className="col-lg-8">
                            {/* Main Image */}
                            <div className="main-image-container">
                                {homeDetails.image ? (
                                    <img
                                        src={`${fileUrl}uploads/services/large/${homeDetails.image}`}
                                        alt={homeDetails.title}
                                        className="main-image"
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/800x500?text=Image+Non+Disponible';
                                        }}
                                    />
                                ) : (
                                    <div className="no-image-large">
                                        <i className="bi bi-image"></i>
                                    </div>
                                )}
                                
                                {/* Badges */}
                                <div className="image-badges">
                                    <span className="badge-type">{translateType(homeDetails.type)}</span>
                                    {homeDetails.availability === 'available' && (
                                        <span className="badge-available">Disponible</span>
                                    )}
                                </div>
                            </div>

                            {/* Property Info */}
                            <div className="property-info-card">
                                <div className="property-header">
                                    <div>
                                        <h1 className="property-title">{homeDetails.title}</h1>
                                        <p className="property-location">
                                            <i className="bi bi-geo-alt-fill"></i>
                                            {homeDetails.localisation}
                                        </p>
                                    </div>
                                    <div className="property-price-tag">
                                        <span className="price-amount">{homeDetails.price} DT</span>
                                        <span className="price-period">/mois</span>
                                    </div>
                                </div>

                                {/* Short Description */}
                                {homeDetails.short_description && (
                                    <div className="short-description">
                                        <p>{homeDetails.short_description}</p>
                                    </div>
                                )}

                                {/* Full Description */}
                                <div className="full-description">
                                    <h3 className="section-title">
                                        <i className="bi bi-text-paragraph"></i>
                                        Description complète
                                    </h3>
                                    <div 
                                        className="description-content"
                                        dangerouslySetInnerHTML={{ 
                                            __html: homeDetails.full_description || homeDetails.content || 'Aucune description disponible.' 
                                        }}
                                    />
                                </div>

                                {/* Features */}
                                <div className="property-features">
                                    <h3 className="section-title">
                                        <i className="bi bi-star-fill"></i>
                                        Caractéristiques
                                    </h3>
                                    <div className="features-grid">
                                        <div className="feature-item">
                                            <i className="bi bi-house-door"></i>
                                            <span>Type: {translateType(homeDetails.type)}</span>
                                        </div>
                                        <div className="feature-item">
                                            <i className="bi bi-geo-alt"></i>
                                            <span>Localisation: {homeDetails.localisation}</span>
                                        </div>
                                        <div className="feature-item">
                                            <i className="bi bi-cash-coin"></i>
                                            <span>Prix: {homeDetails.price} DT/mois</span>
                                        </div>
                                        <div className="feature-item">
                                            <i className="bi bi-check-circle"></i>
                                            <span>Disponibilité: {homeDetails.availability === 'available' ? 'Disponible' : 'Réservé'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Reservation Card */}
                        <div className="col-lg-4">
                            <div className="reservation-card sticky-card">
                                <div className="card-header">
                                    <h3>Réserver cet hébergement</h3>
                                </div>
                                <div className="card-body">
                                    <div className="price-display">
                                        <span className="price">{homeDetails.price} DT</span>
                                        <span className="period">par mois</span>
                                    </div>

                                    {homeDetails.availability === 'available' ? (
                                        <>
                                            <Link 
                                                to="/auth/signin" 
                                                className="btn-reserve-now"
                                            >
                                                <i className="bi bi-calendar-check"></i>
                                                Réserver Maintenant
                                            </Link>
                                            
                                            <div className="info-text">
                                                <i className="bi bi-info-circle"></i>
                                                Connectez-vous pour réserver cet hébergement
                                            </div>
                                        </>
                                    ) : (
                                        <div className="not-available">
                                            <i className="bi bi-x-circle"></i>
                                            <p>Cet hébergement n'est pas disponible actuellement</p>
                                        </div>
                                    )}

                                    <div className="contact-info">
                                        <h4>Besoin d'aide ?</h4>
                                        <a href="tel:+21612345678" className="contact-link">
                                            <i className="bi bi-telephone-fill"></i>
                                            +216 12 345 678
                                        </a>
                                        <a href="mailto:contact@tuniloc.tn" className="contact-link">
                                            <i className="bi bi-envelope-fill"></i>
                                            contact@tuniloc.tn
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* Share Card */}
                            <div className="share-card">
                                <h4>Partager</h4>
                                <div className="share-buttons">
                                    <button className="share-btn facebook">
                                        <i className="bi bi-facebook"></i>
                                    </button>
                                    <button className="share-btn twitter">
                                        <i className="bi bi-twitter"></i>
                                    </button>
                                    <button className="share-btn whatsapp">
                                        <i className="bi bi-whatsapp"></i>
                                    </button>
                                    <button className="share-btn link">
                                        <i className="bi bi-link-45deg"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
};

export default HomeDetails;