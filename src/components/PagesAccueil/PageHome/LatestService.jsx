import React, { useEffect, useState, useRef } from "react";
import { httpGet } from "../../common/http";
import { coverImageUrl } from "../../common/cloudinaryUrl";
import { Link } from "react-router-dom";
import { useLanguage } from "../../common/Language/LanguageContext";
import "./LatestServices.css";

/* ── Skeleton card ── */
const SkeletonCard = ({ index }) => (
  <div className="ls2-card ls2-card--skeleton" style={{ animationDelay: `${index * 0.1}s` }}>
    <div className="ls2-card__img-wrap">
      <div className="ls2-skeleton ls2-skeleton--img" />
    </div>
    <div className="ls2-card__body">
      <div className="ls2-skeleton ls2-skeleton--line" style={{ width: "40%", height: "11px" }} />
      <div className="ls2-skeleton ls2-skeleton--line" style={{ width: "75%", height: "16px", marginTop: "8px" }} />
      <div className="ls2-skeleton ls2-skeleton--line" style={{ width: "55%", height: "12px", marginTop: "6px" }} />
      <div className="ls2-skeleton ls2-skeleton--line" style={{ width: "30%", height: "18px", marginTop: "14px" }} />
    </div>
  </div>
);

/* ── Card component ── */
const PropertyCard = ({ service, index, isVisible }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  // Resolve the cover image from Cloudinary (public_id/secure_url) — falls
  // back to legacy storage. Returns null when the service truly has no image.
  const imgSrc = coverImageUrl(service, "small");

  const desc =
    service.short_description && service.short_description !== "NULL"
      ? service.short_description
      : service.content || "Belle propriété disponible à la location.";

  const isReserved = service.availability === "reserved";

  const price =
    service.rental_type === "daily" || service.rental_type === "both"
      ? { amount: parseFloat(service.price_per_day || 0).toFixed(0), unit: "/nuit" }
      : { amount: parseFloat(service.price_per_month || 0).toFixed(0), unit: "/mois" };

  return (
    <div
      className={`ls2-card ${isVisible ? "ls2-card--visible" : ""}`}
      style={{ transitionDelay: `${index * 0.12}s` }}
    >
      {/* Image */}
      <div className="ls2-card__img-wrap">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={service.title || "Image du bien"}
            className={`ls2-card__img ${imgLoaded ? "ls2-card__img--loaded" : ""}`}
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.visibility = "hidden";
              setImgLoaded(true);
            }}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="ls2-card__img ls2-card__img--placeholder">
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="ls2-card__overlay" />

        {/* Wishlist */}
        <button
          className={`ls2-card__wish ${saved ? "ls2-card__wish--saved" : ""}`}
          onClick={(e) => { e.preventDefault(); setSaved(s => !s); }}
          aria-label="Sauvegarder"
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Status badge */}
        <div className={`ls2-card__status ${isReserved ? "ls2-card__status--reserved" : "ls2-card__status--available"}`}>
          <span className="ls2-card__status-dot" />
          {isReserved ? "Réservé" : "Disponible"}
        </div>

        {/* Type badge */}
        {service.type && (
          <div className="ls2-card__type">{service.type}</div>
        )}
      </div>

      {/* Body */}
      <div className="ls2-card__body">
        <div className="ls2-card__location">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
            <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
          </svg>
          {service.localisation || service.location || "Tunisie"}
        </div>

        <h3 className="ls2-card__title">{service.title}</h3>

        <p className="ls2-card__desc">
          {desc.length > 80 ? desc.slice(0, 80) + "…" : desc}
        </p>

        <div className="ls2-card__footer">
          <div className="ls2-card__price">
            <span className="ls2-card__price-amount">{price.amount} DT</span>
            <span className="ls2-card__price-unit">{price.unit}</span>
          </div>
          <Link to={`/service/${service.id}`} className="ls2-card__cta">
            Voir
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

/* ── Main Section ── */
const LatestServices = () => {
  const { t } = useLanguage();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  /* Intersection Observer for scroll reveal */
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fetchLatestServices = async () => {
      try {
        setLoading(true);
        const res = await httpGet(`latestServices?limit=3`);
        const result = await res.json();
        if (Array.isArray(result)) setServices(result);
        else if (result.data) setServices(result.data);
        else setServices([]);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestServices();
  }, []);

  return (
    <section className="ls2-section" ref={sectionRef}>
      {/* Decorative background blobs */}
      <div className="ls2-blob ls2-blob--1" />
      <div className="ls2-blob ls2-blob--2" />

      <div className="ls2-container">

        {/* Header */}
        <div className={`ls2-header ${isVisible ? "ls2-header--visible" : ""}`}>
          <div className="ls2-header__left">
            <span className="ls2-header__eyebrow">
              <span className="ls2-header__eyebrow-dot" />
              {t("DISPONIBLE MAINTENANT", "AVAILABLE NOW", "متاح الآن")}
            </span>
            <h2 className="ls2-header__title">
              {t("Séjours prêts à", "Ready-to-Book", "إقامات جاهزة")}{" "}
              <em className="ls2-header__title-em">
                {t("réserver", "Stays", "للحجز")}
              </em>
            </h2>
            <p className="ls2-header__sub">
              {t(
                "Des annonces sélectionnées, disponibles immédiatement.",
                "Curated listings available right now.",
                "إعلانات مختارة متاحة الآن."
              )}
            </p>
          </div>
          <Link to="/homes" className="ls2-header__viewall">
            {t("Voir tout", "View all", "عرض الكل")}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>

        {/* Grid */}
        <div className="ls2-grid">
          {loading && [0, 1, 2].map(i => <SkeletonCard key={i} index={i} />)}

          {!loading && services.length > 0 && services.map((service, i) => (
            <PropertyCard
              key={service.id || i}
              service={service}
              index={i}
              isVisible={isVisible}
            />
          ))}

          {!loading && services.length === 0 && (
            <div className="ls2-empty">
              <div className="ls2-empty__icon">🏡</div>
              <p className="ls2-empty__text">
                {t("Aucune propriété disponible", "No property available", "لا توجد عقارات")}
              </p>
            </div>
          )}
        </div>

        {/* CTA bottom */}
        {!loading && services.length > 0 && (
          <div className={`ls2-cta-wrap ${isVisible ? "ls2-cta-wrap--visible" : ""}`}>
            <Link to="/homes" className="ls2-cta-btn">
              {t("Voir tous les biens", "View All Properties", "عرض كل العقارات")}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestServices;