import React, { useEffect, useState } from "react";
import { apiUrl, fileUrl } from "../common/http";
import { Link } from "react-router-dom";
import { useLanguage } from "../common/LanguageContext";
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
  const { t } = useLanguage();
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
          <span className="section-tag">{t("DISPONIBLE MAINTENANT", "AVAILABLE NOW", "متاح الآن")}</span>
          <h2 className="section-title mt-3">
            {t("Sejours prets a reserver", "Ready-to-Book", "إقامات جاهزة للحجز")} <em>{t("des maintenant", "Stays", "الآن")}</em>
          </h2>
          <p className="section-description">
            {t(
              "Explorez des annonces selectionnees, disponibles immediatement, offrant confort, praticite et qualite verifiee.",
              "Explore curated listings available right now, offering comfort, convenience, and verified quality.",
              "اكتشف إعلانات مختارة متاحة الآن، تجمع بين الراحة والعملية والجودة الموثقة."
            )}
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
                  : service.content || t("Belle propriete disponible a la location.", "Beautiful property available for rent.", "عقار جميل متاح للإيجار.");
              const isReserved   = service.availability === 'reserved';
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
                        {isReserved ? t('🔒 Reserve', '🔒 Reserved', '🔒 محجوز') : t('✓ Disponible', '✓ Available', '✓ متاح')}
                      </span>
                    </div>

                    {/* Corps */}
                    <div className="property-content">
                      <h3 className="property-title">{service.title}</h3>
                      <p className="property-location">
                        <i className="bi bi-geo-alt-fill"></i> {service.localisation || service.location || t("Tunisie", "Tunisia", "تونس")}
                      </p>
                      {desc && (
                        <p className="property-desc">
                          {desc.length > 90 ? desc.slice(0, 90) + "…" : desc}
                        </p>
                      )}
                      {isReserved && (
                        <div className="property-reserved-notice">
                          {t("🗓 Disponible", "🗓 Available", "🗓 متاح")}
                          {availableFrom
                            ? ` ${t("des", "from", "ابتداء من")} ${new Date(availableFrom).toLocaleDateString('fr-TN')}`
                            : ` ${t("prochainement", "soon", "قريبا")}`}
                        </div>
                      )}
                      {/* Footer : prix + bouton */}
                      <div className="property-footer">
                        <div className="property-price-block">
                          <span className="property-price-amount">
                            {service.rental_type === 'daily'
                              ? parseFloat(service.price_per_day || 0).toFixed(0)
                              : service.rental_type === 'monthly'
                              ? parseFloat(service.price_per_month || 0).toFixed(0)
                              : service.rental_type === 'both'
                              ? parseFloat(service.price_per_day || 0).toFixed(0)
                              : parseFloat(service.price_per_month || service.price_per_day || 0).toFixed(0)} DT
                          </span>
                          <span className="property-price-unit">
                            {(service.rental_type === 'daily' || service.rental_type === 'both')
                              ? t('/jour', '/day', '/يوم')
                              : t('/mois', '/month', '/شهر')}
                          </span>
                        </div>
                        <Link to="/homes" className="btn-reserve">
                          {t('Voir', 'View', 'عرض')} <i className="bi bi-arrow-right"></i>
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
                <h4 className="ls-empty-state__title">{t('Aucune propriete disponible', 'No property available', 'لا توجد عقارات متاحة')}</h4>
                <p className="ls-empty-state__sub">
                  {t('Revenez bientot - de nouvelles annonces arrivent regulierement.', 'Come back soon — new listings arrive regularly.', 'عد قريبا — تضاف إعلانات جديدة باستمرار.')}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Bouton Voir tout ── */}
        {!loading && services.length > 0 && (
          <div className="text-center mt-5">
            <Link to="/homes" className="btn-view-more">
              {t('Voir tous les biens', 'View All Properties', 'عرض كل العقارات')}
              <span className="arrow-icon">→</span>
            </Link>
          </div>
        )}

      </div>
    </section>
  );
};

export default LatestServices;