// ClientListingsPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiUrl, fileUrl, token } from "../common/http";
import "../../css/ClientInterface/ClientListingsPage.css";
import 'bootstrap-icons/font/bootstrap-icons.css';

const ClientListingsPage = () => {
    const [allServices, setAllServices] = useState([]);
    const [filteredServices, setFilteredServices] = useState([]);
    const [favorites, setFavorites] = useState([]); // IDs des favoris
    const [loading, setLoading] = useState(true);
    const [loadingFavorites, setLoadingFavorites] = useState(true);
    const [toggling, setToggling] = useState(null); // Pour feedback visuel
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get("search") || "";

    // Chargement des services
    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                const response = await fetch(apiUrl + "get-services");
                const data = await response.json();
                const services = Array.isArray(data) ? data : data?.data || [];
                setAllServices(services);
                setFilteredServices(services);
            } catch (error) {
                console.error("Erreur chargement services :", error);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    // Chargement des favoris de l'utilisateur
    useEffect(() => {
        const fetchFavorites = async () => {
            const authToken = token();
            if (!authToken) {
                setLoadingFavorites(false);
                return;
            }

            try {
                const response = await fetch(apiUrl + "favorites", {
                    headers: {
                        "Authorization": `Bearer ${authToken}`,
                        "Accept": "application/json",
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setFavorites(data.map(service => service.id));
                }
            } catch (err) {
                console.error("Erreur favoris :", err);
            } finally {
                setLoadingFavorites(false);
            }
        };

        fetchFavorites();
    }, []);

    // Filtrage par recherche
    useEffect(() => {
        const q = searchQuery.toLowerCase().trim();
        if (q === "") {
            setFilteredServices(allServices);
            return;
        }
        const filtered = allServices.filter(service =>
            [service.title, service.slug, service.price?.toString(), service.type, service.localisation, service.availability]
                .some(field => field?.toString().toLowerCase().includes(q))
        );
        setFilteredServices(filtered);
    }, [searchQuery, allServices]);

    const translateType = (type) => {
        const map = { apartment: "Appartement", house: "Maison", villa: "Villa" };
        return map[type] || type;
    };

    // Toggle favori avec optimistic update
    const toggleFavorite = async (serviceId) => {
        const authToken = token();
        if (!authToken) {
            alert("Veuillez vous connecter pour ajouter aux favoris.");
            return;
        }

        const wasFavorited = favorites.includes(serviceId);

        // Optimistic update : changement immédiat dans l'UI
        setFavorites(prev => wasFavorited 
            ? prev.filter(id => id !== serviceId)
            : [...prev, serviceId]
        );
        setToggling(serviceId);

        try {
            if (wasFavorited) {
                await fetch(apiUrl + `favorites/${serviceId}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${authToken}` },
                });
            } else {
                await fetch(apiUrl + "favorites", {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ service_id: serviceId }),
                });
            }
        } catch (err) {
            // Revert en cas d'erreur
            alert("Erreur réseau. L'état a été restauré.");
            setFavorites(prev => wasFavorited ? [...prev, serviceId] : prev.filter(id => id !== serviceId));
        } finally {
            setToggling(null);
        }
    };

    if (loading || loadingFavorites) {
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
                <div className="filters-bar">
                    <div className="results-count">
                        <i className="bi bi-house-check"></i>
                        <span>
                            {filteredServices.length} hébergement{filteredServices.length > 1 ? "s" : ""} disponible{filteredServices.length > 1 ? "s" : ""}
                        </span>
                    </div>
                </div>

                {filteredServices.length > 0 ? (
                    <div className="properties-grid">
                        {filteredServices.map((service) => {
                            const isFavorite = favorites.includes(service.id);
                            const isToggling = toggling === service.id;

                            return (
                                <div className="property-card" key={service.id}>
                                    <Link to={`/client/service/${service.id}`} className="property-link">
                                        <div className="property-image-wrapper">
                                            {service.images?.[0]?.name ? (
                                                <img
                                                    src={`${fileUrl}uploads/services/small/${service.images[0].name}`}
                                                    alt={service.title}
                                                    className="property-image"
                                                    onError={(e) => e.target.src = "https://via.placeholder.com/400x300?text=Image+Non+Disponible"}
                                                />
                                            ) : (
                                                <div className="no-image">
                                                    <i className="bi bi-image"></i>
                                                    <p>Aucune image</p>
                                                </div>
                                            )}

                                            <div className="property-badges">
                                                <span className="badge-type">
                                                    <i className="bi bi-building"></i> {translateType(service.type)}
                                                </span>
                                                {service.availability === "available" && (
                                                    <span className="badge-available">
                                                        <i className="bi bi-check-circle"></i> Disponible
                                                    </span>
                                                )}
                                            </div>

                                            <div className="property-favoris">
                                                <span
                                                    className={`badge-favorite ${isFavorite ? "favorited" : ""}`}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        toggleFavorite(service.id);
                                                    }}
                                                    title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                                                    style={{ cursor: isToggling ? "wait" : "pointer" }}
                                                >
                                                    {isToggling ? (
                                                        <i className="bi bi-hourglass-split"></i>
                                                    ) : (
                                                        <i className={`bi ${isFavorite ? "bi-heart-fill" : "bi-heart"}`}></i>
                                                    )}
                                                </span>
                                            </div>

                                            <div className="property-hover-overlay">
                                                <i className="bi bi-eye"></i>
                                                <span>Voir les détails</span>
                                            </div>
                                        </div>

                                        <div className="property-content">
                                            <h3 className="property-title">{service.title}</h3>
                                            <p className="property-location">
                                                <i className="bi bi-geo-alt"></i> {service.localisation}
                                            </p>
                                            {service.short_description && service.short_description !== "NULL" && (
                                                <p className="property-description">
                                                    {service.short_description.length > 100
                                                        ? service.short_description.slice(0, 100) + "..."
                                                        : service.short_description}
                                                </p>
                                            )}
                                            <div className="property-footer">
                                                <div className="property-price">
                                                    <span className="price-amount">{service.price}</span>
                                                    <span className="price-currency">DT</span>
                                                    <span className="price-period">/mois</span>
                                                </div>
                                                <span className="btn-view-details">
                                                    Voir plus <i className="bi bi-arrow-right"></i>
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