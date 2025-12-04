import React, { useEffect, useState } from "react";
import { apiUrl } from "../common/http";
import { fileUrl } from "../common/http";
import { Link } from "react-router-dom";

const LatestServices = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLatestServices = async () => {
            try {
                setLoading(true);
                const res = await fetch(apiUrl + "latestServices?limit=3", {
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

    // Fonction pour le badge
    const getBadgeInfo = (index) => {
        if (index === 0) return { class: 'property-badge', text: 'Featured' };
        if (index === 1) return { class: 'property-badge new', text: 'New' };
        return { class: 'property-badge hot', text: 'Hot Deal' };
    };

    return (
        <section className="section-3 py-5">
            <div className="container">
                {/* Section Header */}
                <div className="text-center mb-5">
                    <span className="section-tag">AVAILABLE NOW</span>
                    <h2 className="section-title mt-3">Ready-to-Book Stays</h2>
                    <p className="section-description">
                        Explore curated listings available right now, offering comfort, convenience, and verified quality.
                    </p>
                </div>

                {/* Properties Grid */}
                <div className="row g-4">
                    {loading ? (
                        <div className="col-12 text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-3 text-muted">Chargement des propriétés...</p>
                        </div>
                    ) : services && services.length > 0 ? (
                        services.map((service, index) => {
                            const badgeInfo = getBadgeInfo(index);
                            return (
                                <div className="col-lg-4 col-md-6" key={service.id || index}>
                                    <div className="property-card">
                                        <div className="property-image">
                                            <img 
                                                src={`${fileUrl}uploads/services/small/${service.image}`}
                                                alt={service.title || 'Property'}
                                            />
                                            <div className={badgeInfo.class}>{badgeInfo.text}</div>
                                        </div>
                                        <div className="property-content">
                                            <div className="property-header">
                                                <h3 className="property-title">{service.title}</h3>
                                                <span className="property-price">
                                                    {service.price} DT<span>/month</span>
                                                </span>
                                            </div>
                                            <p className="property-location">📍 {service.localisation}</p>
                                            
                                        </div>
                                        <div className="property-overlay">
                                            <p className="overlay-description">
                                                {service.short_description && service.short_description !== 'NULL' 
                                                    ? service.short_description 
                                                    : service.content || 'Belle propriété disponible à la location.'}
                                            </p>
                                            <Link to="/homes" className="btn-reserve">Reserve Now</Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="col-12 text-center py-5">
                            <p className="text-muted">Aucune propriété disponible pour le moment.</p>
                        </div>
                    )}
                </div>

                {/* View More Button */}
                <div className="text-center mt-5">
                    <Link to="/homes" className="btn-view-more">
                        View All Properties
                        <span className="arrow-icon">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default LatestServices;