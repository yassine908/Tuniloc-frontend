import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl, fileUrl } from "../common/http";
import "../../css/ClientInterface/ClientListingsPage.css";
import 'bootstrap-icons/font/bootstrap-icons.css';


const ClientListingsPage = () => {
    const [services, setServices] = useState([]);
    const [favorites, setFavorites] = useState([]); // favoris (UI)
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                const response = await fetch(apiUrl + "get-services");
                const data = await response.json();

                if (Array.isArray(data)) {
                    setServices(data);
                } else if (data?.data) {
                    setServices(data.data);
                } else {
                    setServices([]);
                }
            } catch (error) {
                console.error("Erreur chargement services :", error);
                setServices([]);
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    const translateType = (type) => {
        const map = {
            apartment: "Appartement",
            house: "Maison",
            villa: "Villa",
        };
        return map[type] || type;
    };

    const toggleFavorite = (id) => {
        setFavorites((prev) =>
            prev.includes(id)
                ? prev.filter((favId) => favId !== id)
                : [...prev, id]
        );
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

                {/* HEADER */}
                <div className="filters-bar">
                    <div className="results-count">
                        <i className="bi bi-house-check"></i>
                        <span>
                            {services.length}{" "}
                            {services.length > 1
                                ? "hébergements disponibles"
                                : "hébergement disponible"}
                        </span>
                    </div>
                </div>

                {/* GRID */}
                {services.length > 0 ? (
                    <div className="properties-grid">
                        {services.map((service) => {
                            const isFavorite = favorites.includes(service.id);

                            return (
                                <div className="property-card" key={service.id}>
                                    <Link
                                        to={`/client/service/${service.id}`}
                                        className="property-link"
                                    >
                                        {/* IMAGE */}
                                        <div className="property-image-wrapper">
                                            {service.image ? (
                                                <img
                                                    src={`${fileUrl}uploads/services/small/${service.image}`}
                                                    alt={service.title}
                                                    className="property-image"
                                                    onError={(e) => {
                                                        e.target.src =
                                                            "https://via.placeholder.com/400x300?text=Image+Non+Disponible";
                                                    }}
                                                />
                                            ) : (
                                                <div className="no-image">
                                                    <i className="bi bi-image"></i>
                                                    <p>Aucune image</p>
                                                </div>
                                            )}

                                            {/* BADGES */}
                                            <div className="property-badges">
                                                <span className="badge-type">
                                                    <i className="bi bi-building"></i>
                                                    {translateType(service.type)}
                                                </span>

                                                {service.availability === "available" && (
                                                    <span className="badge-available">
                                                        <i className="bi bi-check-circle"></i>
                                                        Disponible
                                                    </span>
                                                )}
                                            </div>
                                            { /* FAVORIS */}
                                            <div className="property-favoris">
                                                <span
                                                    className={`badge-favorite ${
                                                        isFavorite ? "favorited" : ""
                                                    }`}
                                                    onClick={(e) => {
                                                        e.preventDefault(); // empêche la navigation
                                                        toggleFavorite(service.id);
                                                    }}
                                                    title={
                                                        isFavorite
                                                            ? "Retirer des favoris"
                                                            : "Ajouter aux favoris"
                                                    }
                                                >
                                                    <i
                                                        className={`bi ${
                                                            isFavorite
                                                                ? "bi-heart-fill"
                                                                : "bi-heart"
                                                        }`}
                                                    ></i>
                                                </span>
                                            </div>
                                            {/* OVERLAY */}
                                            <div className="property-hover-overlay">
                                                <i className="bi bi-eye"></i>
                                                <span>Voir les détails</span>
                                            </div>
                                        </div>

                                        {/* CONTENT */}
                                        <div className="property-content">
                                            <h3 className="property-title">
                                                {service.title}
                                            </h3>

                                            <p className="property-location">
                                                <i className="bi bi-geo-alt"></i>
                                                {service.localisation}
                                            </p>

                                            {service.short_description &&
                                                service.short_description !== "NULL" && (
                                                    <p className="property-description">
                                                        {service.short_description.length >
                                                        100
                                                            ? service.short_description.slice(
                                                                  0,
                                                                  100
                                                              ) + "..."
                                                            : service.short_description}
                                                    </p>
                                                )}

                                            <div className="property-footer">
                                                <div className="property-price">
                                                    <span className="price-amount">
                                                        {service.price}
                                                    </span>
                                                    <span className="price-currency">DT</span>
                                                    <span className="price-period">/mois</span>
                                                </div>

                                                <span className="btn-view-details">
                                                    Voir plus
                                                    <i className="bi bi-arrow-right"></i>
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <i className="bi bi-house-slash"></i>
                        <h3>Aucun hébergement disponible</h3>
                        <p>Revenez bientôt pour découvrir de nouvelles offres</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientListingsPage;
