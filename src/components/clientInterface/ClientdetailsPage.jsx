import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Authcontext } from "../authentication/Auth";
import { apiUrl, fileUrl } from "../common/http";
import "../../css/ClientInterface/ClientDetailsPage.css";
import { toast } from "react-toastify";

const ClientdeatilsPage = () => {
    const params = useParams();
    const navigate = useNavigate();
    const { user } = useContext(Authcontext);
    
    const [homeDetails, setHomeDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [nbMois, setNbMois] = useState(1);
    const [reserving, setReserving] = useState(false);

    useEffect(() => {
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

        fetchHome();
    }, [params.id]);

    const reserveHome = async () => {
        if (!user || !user.id) {
            alert('Veuillez vous connecter pour réserver cet hébergement');
            navigate('/auth/signin', { state: { from: `/homes/${params.id}` } });
            return;
        }

        try {
            setReserving(true);
            
            const token = user.token || localStorage.getItem('token') || localStorage.getItem('auth_token');
            const headers = {
                'Content-Type': 'application/json',
            };
            
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const res = await fetch(`${apiUrl}reserve/${params.id}`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    user_id: parseInt(user.id),
                    nb_mois: nbMois
                })
            });
            
            const result = await res.json();
            
            if (result.status === true) {
                toast.success(' Hébergement réservé avec succès !');
                
            } else {
                alert(`❌ ${result.message || 'Échec de la réservation. Veuillez réessayer.'}`);
            }
        } catch (error) {
            console.error('Error reserving home:', error);
            toast.error(' Erreur lors de la réservation. Veuillez réessayer.');
        } finally {
            setReserving(false);
        }
    };

    const translateType = (type) => {
        const translations = {
            apartment: "Appartement",
            house: "Maison",
            villa: "Villa",
        };
        return translations[type] || type;
    };

    const calculateTotalPrice = () => {
        if (!homeDetails) return 0;
        return homeDetails.price * nbMois;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-wrapper">
                    <div className="spinner"></div>
                    <p>Chargement des détails...</p>
                </div>
            </div>
        );
    }

    if (error || !homeDetails) {
        return (
            <div className="error-container">
                <div className="error-content">
                    <i className="bi bi-exclamation-triangle error-icon"></i>
                    <h2>Hébergement non trouvé</h2>
                    <p>L'hébergement que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link to="/clienthomepage" className="btn-primary">
                        <i className="bi bi-arrow-left"></i>
                        Retour aux hébergements
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <>
            

            <div className="home-details-page">
                <div className="container">
                    <div className="row g-4">
                        <div className="col-lg-8">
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
                                    <div className="no-image-placeholder">
                                        <i className="bi bi-image"></i>
                                        <p>Aucune image disponible</p>
                                    </div>
                                )}
                                
                                <div className="image-badges">
                                    <span className="badge-type">
                                        <i className="bi bi-building"></i>
                                        {translateType(homeDetails.type)}
                                    </span>
                                    {homeDetails.availability === 'available' ? (
                                        <span className="badge-available">
                                            <i className="bi bi-check-circle"></i>
                                            Disponible
                                        </span>
                                    ) : (
                                        <span className="badge-reserved">
                                            <i className="bi bi-x-circle"></i>
                                            Réservé
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="property-info-card">
                                <div className="property-header">
                                    <div className="property-title-wrapper">
                                        <h1 className="property-title">{homeDetails.title}</h1>
                                        <p className="property-location">
                                            <i className="bi bi-geo-alt-fill"></i>
                                            {homeDetails.localisation}
                                        </p>
                                    </div>
                                    <div className="property-price-tag">
                                        <span className="price-amount">{homeDetails.price}</span>
                                        <span className="price-currency">DT</span>
                                        <span className="price-period">/mois</span>
                                    </div>
                                </div>

                                {homeDetails.short_description && (
                                    <div className="short-description">
                                        <p>{homeDetails.short_description}</p>
                                    </div>
                                )}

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

                                <div className="property-features">
                                    <h3 className="section-title">
                                        <i className="bi bi-star-fill"></i>
                                        Caractéristiques
                                    </h3>
                                    <div className="features-grid">
                                        <div className="feature-item">
                                            <i className="bi bi-house-door-fill"></i>
                                            <div>
                                                <span className="feature-label">Type</span>
                                                <span className="feature-value">{translateType(homeDetails.type)}</span>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <i className="bi bi-geo-alt-fill"></i>
                                            <div>
                                                <span className="feature-label">Localisation</span>
                                                <span className="feature-value">{homeDetails.localisation}</span>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <i className="bi bi-cash-coin"></i>
                                            <div>
                                                <span className="feature-label">Prix mensuel</span>
                                                <span className="feature-value">{homeDetails.price} DT</span>
                                            </div>
                                        </div>
                                        <div className="feature-item">
                                            <i className={`bi ${homeDetails.availability === 'available' ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`}></i>
                                            <div>
                                                <span className="feature-label">Disponibilité</span>
                                                <span className="feature-value">
                                                    {homeDetails.availability === 'available' ? 'Disponible' : 'Réservé'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="reservation-card sticky-card">
                                <div className="card-header">
                                    <h3>
                                        <i className="bi bi-calendar-check"></i>
                                        Réserver cet hébergement
                                    </h3>
                                </div>
                                <div className="card-body">
                                    <div className="price-display">
                                        <div className="price-wrapper">
                                            <span className="price">{homeDetails.price}</span>
                                            <span className="currency">DT</span>
                                        </div>
                                        <span className="period">par mois</span>
                                    </div>

                                    {homeDetails.availability === 'available' ? (
                                        <>
                                            <div className="form-group">
                                                <label className="form-label">
                                                    <i className="bi bi-calendar3"></i>
                                                    Nombre de mois
                                                </label>
                                                <select 
                                                    className="form-select"
                                                    value={nbMois}
                                                    onChange={(e) => setNbMois(parseInt(e.target.value))}
                                                    disabled={reserving}
                                                >
                                                    {[...Array(12)].map((_, i) => (
                                                        <option key={i + 1} value={i + 1}>
                                                            {i + 1} {i === 0 ? 'mois' : 'mois'}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="price-breakdown">
                                                <div className="breakdown-row">
                                                    <span>Prix mensuel</span>
                                                    <span>{homeDetails.price} DT</span>
                                                </div>
                                                <div className="breakdown-row">
                                                    <span>Durée</span>
                                                    <span>{nbMois} mois</span>
                                                </div>
                                                <div className="breakdown-divider"></div>
                                                <div className="breakdown-row total">
                                                    <span>Total</span>
                                                    <span>{calculateTotalPrice()} DT</span>
                                                </div>
                                            </div>

                                            <button
                                                onClick={reserveHome}
                                                className="btn-reserve"
                                                disabled={reserving || !user}
                                            >
                                                {reserving ? (
                                                    <>
                                                        <span className="spinner-sm"></span>
                                                        Réservation en cours...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle"></i>
                                                        Réserver Maintenant
                                                    </>
                                                )}
                                            </button>
                                            
                                            {!user ? (
                                                <div className="info-box info">
                                                    <i className="bi bi-info-circle"></i>
                                                    <span>
                                                        <Link to="/auth/signin" className="auth-link">
                                                            Connectez-vous
                                                        </Link> pour réserver
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="info-box success">
                                                    <i className="bi bi-person-check"></i>
                                                    <span>{user.email || `User #${user.id}`}</span>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="not-available">
                                            <i className="bi bi-x-circle-fill"></i>
                                            <p className="not-available-title">Hébergement réservé</p>
                                            <p className="not-available-text">Cet hébergement n'est plus disponible. Il a déjà été réservé.</p>
                                            <Link to="/homes" className="btn-back-to-homes">
                                                <i className="bi bi-search"></i>
                                                Voir d'autres hébergements
                                            </Link>
                                        </div>
                                    )}

                                    <div className="contact-section">
                                        <h4>
                                            <i className="bi bi-headset"></i>
                                            Besoin d'aide ?
                                        </h4>
                                        <div className="contact-links">
                                            <a href="tel:+21612345678" className="contact-link">
                                                <i className="bi bi-telephone-fill"></i>
                                                <span>+216 92037668</span>
                                            </a>
                                            <a href="mailto:contact@tuniloc.tn" className="contact-link">
                                                <i className="bi bi-envelope-fill"></i>
                                                <span>yassin@tuniloc.tn</span>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ClientdeatilsPage;