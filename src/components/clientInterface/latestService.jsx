import React, { useEffect, useState } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import "../../css/ClientInterface/LatestServices.css"; 

/* ── Skeleton card pendant le chargement ── */
const SkeletonCard = () => (
  <div className="col-lg-4 col-md-6">
    <div className="ls-skeleton-card">
      <div className="ls-skeleton-img" />
      <div className="ls-skeleton-body">
        <div className="ls-skeleton-line ls-skeleton-line--title" />
        <div className="ls-skeleton-line ls-skeleton-line--price" />
        <div className="ls-skeleton-line ls-skeleton-line--loc" />
      </div>
    </div>
  </div>
);

/* ── Badge selon la position ── */
const BADGES = [
  { cls: "property-badge",      text: "Featured"  },
  { cls: "property-badge new",  text: "New"       },
  { cls: "property-badge hot",  text: "Hot Deal"  },
];

const LatestServices = () => {
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const fetchLatestServices = async () => {
      try {
        setLoading(true);
        const res    = await fetch(`${apiUrl}latestServices?limit=3`);
        const result = await res.json();

        if (Array.isArray(result))  setServices(result);
        else if (result.data)       setServices(result.data);
        else                        setServices([]);
      } catch (error) {
        console.error("Erreur LatestServices:", error);
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestServices();
  }, []);

  return (
    <section className="section-3 py-5">
      <div className="container">

        {/* ── En-tête de section ── */}
        <div className="text-center mb-5">
          <span className="section-tag">AVAILABLE NOW</span>
          <h2 className="section-title mt-3">
            Ready-to-Book <em>Stays</em>
          </h2>
          <p className="section-description">
            Explore curated listings available right now, offering comfort,
            convenience, and verified quality.
          </p>
        </div>

        {/* ── Grille ── */}
        <div className="row g-4">

          {/* Chargement — squelettes */}
          {loading && (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          )}

          {/* Cartes de propriétés */}
          {!loading && services.length > 0 &&
            services.map((service, index) => {
              const badge    = BADGES[index] || BADGES[0];
              const imgSrc   = service.images?.[0]?.name
                ? `${fileUrl}uploads/services/small/${service.images[0].name}`
                : null;
              const fallback = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=80";
              const desc     =
                service.short_description && service.short_description !== "NULL"
                  ? service.short_description
                  : service.content || "Belle propriété disponible à la location.";
              const isReserved   = service.status === 'reserved';
              const availableFrom = service.end_date || service.reserved_until || null;

              return (
                <div className="col-lg-4 col-md-6" key={service.id || index}>
                  <div className="property-card">

                    {/* Zone image */}
                    <div className="property-image">
                      <img
                        src={imgSrc || fallback}
                        alt={service.title || "Property"}
                        onError={(e) => { e.target.src = fallback; }}
                      />
                      {service.type && (
                        <span className="property-type-badge">{service.type}</span>
                      )}
                      <span className={`property-avail-badge${isReserved ? ' property-avail-badge--reserved' : ''}`}>
                        {isReserved ? '🔒 Réservé' : '✓ Disponible'}
                      </span>
                    </div>

                    {/* Corps */}
                    <div className="property-content">
                      <h3 className="property-title">{service.title}</h3>
                      <p className="property-location">
                        <i className="bi bi-geo-alt-fill"></i> {service.localisation || service.location || "Tunisie"}
                      </p>
                      {desc && (
                        <p className="property-desc">
                          {desc.length > 90 ? desc.slice(0, 90) + "…" : desc}
                        </p>
                      )}
                      {isReserved && (
                        <div className="property-reserved-notice">
                          🗓 Disponible{availableFrom ? ` dès ${new Date(availableFrom).toLocaleDateString('fr-TN')}` : ' prochainement'}
                        </div>
                      )}
                      {/* Footer : prix + bouton */}
                      <div className="property-footer">
                        <div className="property-price-block">
                          <span className="property-price-amount">
                            {parseFloat(service.price || 0).toFixed(0)} DT
                          </span>
                          <span className="property-price-unit">/mois</span>
                        </div>
                        <Link to="/homes" className="btn-reserve">
                          Voir <i className="bi bi-arrow-right"></i>
                        </Link>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          }

          {/* État vide */}
          {!loading && services.length === 0 && (
            <div className="col-12">
              <div className="ls-empty-state">
                <span className="ls-empty-state__icon">🏡</span>
                <h4 className="ls-empty-state__title">Aucune propriété disponible</h4>
                <p className="ls-empty-state__sub">
                  Revenez bientôt — de nouvelles annonces arrivent régulièrement.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Bouton Voir tout ── */}
        {!loading && services.length > 0 && (
          <div className="text-center mt-5">
            <Link to="/homes" className="btn-view-more">
              View All Properties
              <span className="arrow-icon">→</span>
            </Link>
          </div>
        )}

      </div>
    </section>
  );
};

export default LatestServices;