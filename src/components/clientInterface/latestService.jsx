import React, { useEffect, useState } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import "../../css/LatestServices.css";

/* Heart SVG used for wishlist */
const HeartIcon = () => (
    <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M16 28C16 28 3 20 3 11.5A6.5 6.5 0 0 1 16 7.3 6.5 6.5 0 0 1 29 11.5C29 20 16 28 16 28z" />
    </svg>
);

/* Pin icon used for location */
const PinIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
        <circle cx="12" cy="9" r="2.5" />
    </svg>
);

/* Star icon used for rating */
const StarIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

/* Three placeholder skeleton cards shown while fetching */
const SkeletonCard = () => (
    <div className="lsc-card skeleton-card" aria-hidden="true">
        <div className="lsc-img-wrap skeleton-img" />
        <div className="lsc-body">
            <div className="skel-line skel-w-50" />
            <div className="skel-line skel-w-80" />
            <div className="skel-line skel-w-40" />
            <div className="skel-line skel-w-60 skel-mt" />
        </div>
    </div>
);

const LatestServices = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saved, setSaved] = useState({});

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(apiUrl + "latestServices?limit=3");
                const data = await res.json();
                setServices(Array.isArray(data) ? data : (data.data ?? []));
            } catch {
                setServices([]);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const toggleSaved = (id, e) => {
        e.preventDefault();
        e.stopPropagation();
        setSaved(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <section className="lsc-section">
            <div className="container">

                {/* ── Section header ── */}
                <div className="lsc-header">
                    <div>
                        <h2 className="lsc-heading">Séjours populaires</h2>
                        <p className="lsc-subheading">
                            Hébergements les plus appréciés par nos clients
                        </p>
                    </div>
                    <Link to="/homes" className="lsc-view-all">
                        Voir tout
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                             aria-hidden="true">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* ── Grid ── */}
                <div className="lsc-grid">
                    {loading ? (
                        [0, 1, 2].map(i => <SkeletonCard key={i} />)
                    ) : services.length > 0 ? (
                        services.map((service, index) => (
                            <Link
                                to={`/service/${service.id}`}
                                key={service.id ?? index}
                                className="lsc-card-link"
                            >
                                <article className="lsc-card">

                                    {/* Image block */}
                                    <div className="lsc-img-wrap">
                                        {service.images?.[0]?.name ? (
                                            <img
                                                className="lsc-img"
                                                src={`${fileUrl}uploads/services/small/${service.images[0].name}`}
                                                alt={service.title ?? "Hébergement"}
                                                onError={e => {
                                                    e.target.src =
                                                        "https://placehold.co/600x400/e2e8f0/94a3b8?text=TuniLoc";
                                                }}
                                            />
                                        ) : (
                                            <div className="lsc-img-placeholder">
                                                <svg viewBox="0 0 24 24" fill="none"
                                                     stroke="currentColor" strokeWidth="1.5"
                                                     aria-hidden="true">
                                                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                                    <polyline points="9 22 9 12 15 12 15 22" />
                                                </svg>
                                            </div>
                                        )}

                                        {/* Wishlist */}
                                        <button
                                            className={`lsc-wishlist${saved[service.id] ? " saved" : ""}`}
                                            onClick={e => toggleSaved(service.id, e)}
                                            aria-label={saved[service.id] ? "Retirer des favoris" : "Sauvegarder"}
                                        >
                                            <HeartIcon />
                                        </button>

                                        {/* Badges – data-driven only */}
                                        {service.is_featured && (
                                            <span className="lsc-badge badge-featured">À&nbsp;la&nbsp;une</span>
                                        )}
                                        {!service.is_featured && service.is_new && (
                                            <span className="lsc-badge badge-new">Nouveau</span>
                                        )}
                                    </div>

                                    {/* Card body */}
                                    <div className="lsc-body">
                                        {/* Row 1 – location + rating */}
                                        <div className="lsc-row-top">
                                            <span className="lsc-location">
                                                <PinIcon />
                                                {service.localisation ?? "Tunisie"}
                                            </span>
                                            {service.rating && (
                                                <span className="lsc-rating">
                                                    <StarIcon />
                                                    {parseFloat(service.rating).toFixed(1)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Row 2 – title */}
                                        <h3 className="lsc-title">{service.title}</h3>

                                        {/* Row 3 – type */}
                                        {service.type && (
                                            <p className="lsc-type">{service.type}</p>
                                        )}

                                        {/* Row 4 – price */}
                                        <div className="lsc-price-row">
                                            <strong className="lsc-price">{service.price}&nbsp;DT</strong>
                                            <span className="lsc-period">&nbsp;/&nbsp;mois</span>
                                        </div>
                                    </div>

                                </article>
                            </Link>
                        ))
                    ) : (
                        <div className="lsc-empty">
                            <p>Aucun hébergement disponible pour le moment.</p>
                        </div>
                    )}
                </div>

            </div>
        </section>
    );
};

export default LatestServices;