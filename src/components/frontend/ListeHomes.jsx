import React, { useState, useEffect } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import Header from "../common/Header";
import Footer from "../common/footer";
import "../../css/ListeHomes.css"; // ✅ Import du CSS

const ListeHomes = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLatestServices = async () => {
            try {
                setLoading(true);
                const res = await fetch(apiUrl + "get-services", {
                    method: "GET",
                });
                const result = await res.json();
                console.log("API Response:", result);
                
                // Gestion flexible de la structure
                if (Array.isArray(result)) {
                    setServices(result);
                } else if (result.data) {
                    setServices(result.data);
                } else {
                    setServices([]);
                }
            } catch (error) {
                console.error("Erreur:", error);
                setServices([]);
            } finally {
                setLoading(false);
            }
        };

        fetchLatestServices();
    }, []);

    const getBadgeInfo = (index) => {
        if (index === 0) return { class: 'property-badge', text: 'Featured' };
        if (index === 1) return { class: 'property-badge new', text: 'New' };
        return { class: 'property-badge hot', text: 'Hot Deal' };
    };

    return (
        <>
            <Header />
            <section className="section-3 py-5">
                <div className="container">
                    {/* Section Header */}
                    <div className="text-center mb-5">
                        <span className="section-tag">DISPONIBLE MAINTENANT</span>
                        <h2 className="section-title mt-3">Séjours Prêts à Réserver</h2>
                        <p className="section-description">
                            Explorez nos hébergements soigneusement sélectionnés, disponibles dès maintenant, 
                            offrant confort, commodité et qualité vérifiée.
                        </p>
                    </div>

                    {/* Properties Grid */}
                    <div className="row g-4">
                        {loading ? (
                            <div className="col-12 text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Chargement...</span>
                                </div>
                                <p className="mt-3 text-muted">Chargement des hébergements...</p>
                            </div>
                        ) : services && services.length > 0 ? (
                            services.slice(0, 6).map((service, index) => {
                                const badgeInfo = getBadgeInfo(index);
                                return (
                                    <div className="col-lg-4 col-md-6" key={service.id || index}>
                                        <div className="property-card">
                                            <div className="property-image">
                                                {service.images?.[0]?.name ? (
                                                    <img 
                                                        src={`${fileUrl}uploads/services/small/${service.images[0].name}`}
                                                        alt={service.title || 'Hébergement'}
                                                        onError={(e) => {
                                                            e.target.src = 'https://via.placeholder.com/400x280?text=Image+Non+Disponible';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="no-image">
                                                        <i className="bi bi-image"></i>
                                                    </div>
                                                )}
                                                <div className={badgeInfo.class}>{badgeInfo.text}</div>
                                            </div>
                                            <div className="property-content">
                                                <div className="property-header">
                                                    <h3 className="property-title">{service.title}</h3>
                                                    <span className="property-price">
                                                        {service.price} DT<span>/mois</span>
                                                    </span>
                                                </div>
                                                <p className="property-location">
                                                    📍 {service.localisation}
                                                </p>
                                            </div>
                                            <div className="property-overlay">
                                                <p className="overlay-description">
                                                    {service.short_description && service.short_description !== 'NULL' 
                                                        ? service.short_description 
                                                        : service.content || 'Magnifique propriété disponible à la location avec toutes les commodités nécessaires.'}
                                                </p>
                                                <Link to={`/service/${service.id}`} className="btn-reserve">
                                                    Voir les Détails
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-12 text-center py-5">
                                <div className="empty-state">
                                    <i className="bi bi-house-slash" style={{ fontSize: '4rem', color: '#bdc3c7' }}></i>
                                    <h4 className="mt-3 text-muted">Aucun hébergement disponible</h4>
                                    <p className="text-muted">Revenez bientôt pour découvrir de nouvelles offres !</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* View More Button */}
                    {services && services.length > 6 && (
                        <div className="text-center mt-5">
                            <Link to="/homes" className="btn-view-more">
                                Voir Tous les Hébergements
                                <span className="arrow-icon">→</span>
                            </Link>
                        </div>
                    )}
                </div>
            </section>
            <Footer />
        </>
    );
};

export default ListeHomes;