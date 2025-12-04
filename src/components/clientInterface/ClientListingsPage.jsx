import React, { useState, useEffect } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import "../../css/ClientInterface/ClientListingsPage.css";

const ClientListingsPage = () => {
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

    const translateType = (type) => {
        const translations = {
            apartment: "Appartement",
            house: "Maison",
            villa: "Villa",
        };
        return translations[type] || type;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-wrapper">
                    <div className="spinner"></div>
                    <p>Chargement des hébergements...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="listings-page">
            <div className="container">
                {/* Page Header */}
                <div className="page-header">
                    <h1>
                        <i className="bi bi-buildings"></i>
                        Tous les hébergements
                    </h1>
                    <p>Découvrez notre sélection d'hébergements disponibles à la location</p>
                </div>

                {/* Filters Bar */}
                <div className="filters-bar">
                    <div className="results-count">
                        <i className="bi bi-house-check"></i>
                        <span>{services.length} {services.length > 1 ? 'hébergements disponibles' : 'hébergement disponible'}</span>
                    </div>
                    <div className="filters-actions">
                        <select className="filter-select">
                            <option value="">Tous les types</option>
                            <option value="apartment">Appartement</option>
                            <option value="house">Maison</option>
                            <option value="villa">Villa</option>
                        </select>
                        <select className="filter-select">
                            <option value="">Trier par</option>
                            <option value="price-asc">Prix croissant</option>
                            <option value="price-desc">Prix décroissant</option>
                            <option value="recent">Plus récent</option>
                        </select>
                    </div>
                </div>

                {/* Properties Grid */}
                {services && services.length > 0 ? (
                    <div className="properties-grid">
                        {services.map((service) => (
                            <div className="property-card" key={service.id}>
                                <Link to={`/client/service/${service.id}`} className="property-link">
                                    <div className="property-image-wrapper">
                                        {service.image ? (
                                            <img 
                                                src={`${fileUrl}uploads/services/small/${service.image}`}
                                                alt={service.title || 'Hébergement'}
                                                className="property-image"
                                                onError={(e) => {
                                                    e.target.src = 'https://via.placeholder.com/400x300?text=Image+Non+Disponible';
                                                }}
                                            />
                                        ) : (
                                            <div className="no-image">
                                                <i className="bi bi-image"></i>
                                                <p>Aucune image</p>
                                            </div>
                                        )}
                                        
                                        <div className="property-badges">
                                            <span className="badge-type">
                                                <i className="bi bi-building"></i>
                                                {translateType(service.type)}
                                            </span>
                                            {service.availability === 'available' && (
                                                <span className="badge-available">
                                                    <i className="bi bi-check-circle"></i>
                                                    Disponible
                                                </span>
                                            )}
                                        </div>

                                        <div className="property-hover-overlay">
                                            <i className="bi bi-eye"></i>
                                            <span>Voir les détails</span>
                                        </div>
                                    </div>

                                    <div className="property-content">
                                        <div className="property-header">
                                            <h3 className="property-title">{service.title}</h3>
                                        </div>

                                        <p className="property-location">
                                            <i className="bi bi-geo-alt"></i>
                                            {service.localisation}
                                        </p>

                                        {service.short_description && service.short_description !== 'NULL' && (
                                            <p className="property-description">
                                                {service.short_description.length > 100 
                                                    ? service.short_description.substring(0, 100) + '...' 
                                                    : service.short_description}
                                            </p>
                                        )}

                                        <div className="property-footer">
                                            <div className="property-price">
                                                <span className="price-amount">{service.price}</span>
                                                <span className="price-currency">DT</span>
                                                <span className="price-period">/mois</span>
                                            </div>
                                            <button className="btn-view-details">
                                                Voir plus
                                                <i className="bi bi-arrow-right"></i>
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <i className="bi bi-house-slash"></i>
                        <h3>Aucun hébergement disponible</h3>
                        <p>Revenez bientôt pour découvrir de nouvelles offres !</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientListingsPage;