import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiUrl, fileUrl } from "./http";
import "../../css/SuggestedProperties.css";

const SuggestedProperties = ({ serviceId, currentPath = "/home" }) => {
  const [properties, setProperties]       = useState([]);
  const [suggestionType, setSuggestionType] = useState(null);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [visibleCount, setVisibleCount]   = useState(4);

  useEffect(() => {
    if (!serviceId) { setLoading(false); return; }

    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${apiUrl}suggestions/${serviceId}?limit=12`);
        if (!response.ok) throw new Error("Échec du chargement des suggestions");

        const result = await response.json();

        if (result.status === true && result.data?.suggestions) {
          setProperties(result.data.suggestions);
          // FIX : on lit bien suggestion_type depuis data (valeur globale de section)
          setSuggestionType(result.data.suggestion_type ?? "random");
        } else {
          setProperties([]);
          setSuggestionType("random");
        }
      } catch (err) {
        console.error("Erreur suggestions:", err);
        setError(err.message);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [serviceId]);

  const visibleProperties = properties.slice(0, visibleCount);
  const hasMore = visibleCount < properties.length;
  const handleViewMore = () => setVisibleCount((prev) => prev + 4);

  /**
   * FIX PRINCIPAL : les valeurs de suggestionType doivent correspondre
   * exactement à ce que le backend retourne dans determineSuggestionType().
   *
   * Mapping corrigé :
   *   'best_match' → ville + type (score >= 6) — tous les résultats
   *   'city'       → même ville seulement
   *   'type_price' → même type + prix proches (majorité)
   *   'mixed'      → mélange avec au moins 1 best_match
   *   'random'     → aucun critère fort
   */
  const getSectionTitle = () => {
    switch (suggestionType) {
      case "best_match":
        return "Logements similaires recommandés";
      case "city":
        return "Autres logements dans la même ville";
      case "type_price":
        return "Logements similaires (type & prix proche)";
      case "mixed":
        return "Logements qui pourraient vous plaire";
      case "random":
      default:
        return "Logements similaires";
    }
  };

  // ── Skeleton ──
  const SkeletonCard = () => (
    <div className="sp-card sp-card--skeleton">
      <div className="sp-skeleton sp-skeleton--image" />
      <div className="sp-body">
        <div className="sp-skeleton sp-skeleton--title" />
        <div className="sp-skeleton sp-skeleton--text" />
        <div className="sp-skeleton sp-skeleton--price" />
      </div>
    </div>
  );

  // ── Carte propriété ──
  const PropertyCard = ({ property }) => {
    const getImageUrl = () => {
      if (property.images?.length > 0) {
        return `${fileUrl}uploads/services/small/${property.images[0].name}`;
      }
      if (property.image) {
        return `${fileUrl}uploads/services/main/${property.image}`;
      }
      return "https://placehold.co/400x300/e2e8f0/94a3b8?text=Logement";
    };

    const isAvailable  = property.availability === "available";

    /**
     * FIX : is_best_match vient du backend (score >= 6 = ville + type au minimum).
     * On ne le recalcule pas côté front — on fait confiance à la valeur serveur.
     * Utilisation de === true pour éviter les valeurs truthy accidentelles.
     */
    const isBestMatch  = property.is_best_match === true;

    /**
     * FIX : label du badge "Best match" basé sur match_reason pour être précis.
     * Exemples :
     *   'city_type_price' → "⭐ Idéal"
     *   'city_type'       → "⭐ Best match"
     *   'city'            → "📍 Même ville"
     *   'type_price'      → "🔍 Similaire"
     */
    const getBestMatchLabel = () => {
      switch (property.match_reason) {
        case "city_type_price": return "⭐ Idéal";
        case "city_type":       return "⭐ Best match";
        case "city_price":      return "📍 Même ville";
        case "city":            return "📍 Même ville";
        case "type_price":      return "🔍 Similaire";
        default:                return "⭐ Best match";
      }
    };

    const serviceUrl = currentPath === "/home"
      ? `/service/${property.id}`
      : `/client/service/${property.id}`;

    return (
      <Link to={serviceUrl} className="sp-card">
        <div className="sp-image-wrap">
          <img
            src={getImageUrl()}
            alt={property.title}
            className="sp-image"
            loading="lazy"
            onError={(e) => {
              e.target.src = "https://placehold.co/400x300/e2e8f0/94a3b8?text=Logement";
            }}
          />

          {/* FIX : badge best match uniquement si is_best_match === true */}
          {isBestMatch && (
            <span className="sp-badge sp-badge--best">
              {getBestMatchLabel()}
            </span>
          )}

          <span className={`sp-badge sp-badge--status ${isAvailable ? "sp-badge--ok" : "sp-badge--ko"}`}>
            {isAvailable ? "Disponible" : "Indisponible"}
          </span>
        </div>

        <div className="sp-body">
          <h5 className="sp-card-title">{property.title}</h5>
          <p className="sp-location">
            <i className="fas fa-map-marker-alt"></i>
            {property.localisation || "Tunisie"}
          </p>
          <div className="sp-price">
            {property.rental_type === 'daily' ? (
              <>
                {parseFloat(property.price_per_day || 0).toFixed(0)} <span>DT / jour</span>
              </>
            ) : property.rental_type === 'monthly' ? (
              <>
                {parseFloat(property.price_per_month || 0).toFixed(0)} <span>DT / mois</span>
              </>
            ) : property.rental_type === 'both' ? (
              <div className="sp-price-dual">
                <div className="sp-price-row">
                  {parseFloat(property.price_per_day || 0).toFixed(0)} <span>DT/j</span>
                </div>
                <div className="sp-price-separator">•</div>
                <div className="sp-price-row sp-price-row--secondary">
                  {parseFloat(property.price_per_month || 0).toFixed(0)} <span>DT/m</span>
                </div>
              </div>
            ) : (
              <>
                {parseFloat(property.price_per_month || property.price_per_day || property.price || 0).toFixed(0)} <span>DT / mois</span>
              </>
            )}
          </div>
        </div>
      </Link>
    );
  };

  if (!serviceId) return null;

  // Afficher un message d'erreur discret si échec du chargement
  if (error && !loading && properties.length === 0) {
    return (
      <section className="sp-wrap sp-wrap--error">
        <div className="container">
          <p className="sp-error-msg">
            <i className="fas fa-exclamation-triangle"></i>
            Les suggestions ne sont pas disponibles pour le moment.
          </p>
        </div>
      </section>
    );
  }

  if (!loading && properties.length === 0) return null;

  return (
    <section className="sp-wrap">
      <div className="container">
        <div className="sp-head">
          <div>
            <h2 className="sp-title">{getSectionTitle()}</h2>
            <p className="sp-subtitle">Découvrez ces options qui pourraient vous plaire</p>
          </div>

          {!loading && properties.length > 4 && (
            <button className="sp-more-btn" onClick={handleViewMore} disabled={!hasMore}>
              {hasMore ? "Voir plus" : "Tout affiché"}
            </button>
          )}
        </div>

        <div className={`sp-track ${visibleProperties.length === 2 && !loading ? "sp-track--centered" : ""}`}>
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={`skel-${i}`} />)
            : visibleProperties.map((prop) => <PropertyCard key={prop.id} property={prop} />)
          }
        </div>

        {hasMore && !loading && (
          <div className="sp-view-more">
            <button className="sp-view-more-btn" onClick={handleViewMore}>
              Afficher plus ({properties.length - visibleCount} restant)
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SuggestedProperties;