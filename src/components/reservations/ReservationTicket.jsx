import React from 'react';
import { fileUrl } from '../common/http';
import './ReservationTicket.css';

/**
 * ReservationTicket - Modal ticket de confirmation de reservation
 * Affiche un recapitulatif complet avant l'envoi au serveur
 */
const ReservationTicket = ({
  reservationData,
  isAuthenticated,
  user,
  onCancel,
  onConfirm,
  isSubmitting
}) => {
  const {
    guestName,
    guestEmail,
    startDate,
    duration,
    rentalMode,
    subtotal,
    fees,
    total,
    service
  } = reservationData;

  // ══════════════════════════════════════════════════════════════
  // Helpers
  // ══════════════════════════════════════════════════════════════

  // Numero de reference
  const referenceNumber = `TL-${String(service?.id || 0).padStart(4, '0')}`;

  // Nom et email du locataire (connecte ou guest)
  const tenantName = isAuthenticated ? user?.name : guestName;
  const tenantEmail = isAuthenticated ? user?.email : guestEmail;

  // Type de location traduit
  const rentalTypeLabel = rentalMode === 'daily' ? 'Journaliere' : 'Mensuelle';

  // Duree formatee
  const durationLabel = rentalMode === 'daily'
    ? `${duration} ${duration > 1 ? 'nuits' : 'nuit'}`
    : `${duration} mois`;

  // Date formatee
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-TN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Formater le prix
  const formatPrice = (amount) => {
    return `${Number(amount).toLocaleString('fr-TN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} TND`;
  };

  // Type de logement traduit
  const translateType = (type) => {
    const types = {
      apartment: 'Appartement',
      house: 'Maison',
      villa: 'Villa',
      studio: 'Studio',
      room: 'Chambre'
    };
    return types[type] || type || 'Logement';
  };

  // Image du service
  const getServiceImage = () => {
    if (service?.images?.[0]?.name) {
      return `${fileUrl}uploads/services/small/${service.images[0].name}`;
    }
    return null;
  };

  // Initiale du titre pour placeholder
  const getTitleInitial = () => {
    return service?.title?.[0]?.toUpperCase() || 'T';
  };

  // ══════════════════════════════════════════════════════════════
  // Handler
  // ══════════════════════════════════════════════════════════════
  const handleConfirm = async () => {
    if (!isSubmitting && onConfirm) {
      await onConfirm();
    }
  };

  // Empecher le scroll du body quand la modale est ouverte
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // ══════════════════════════════════════════════════════════════
  // Render
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="rkt-overlay" onClick={onCancel}>
      <div className="rkt-ticket" onClick={(e) => e.stopPropagation()}>

        {/* Scrollable Content */}
        <div className="rkt-content">
          {/* ─── Header ─── */}
          <div className="rkt-header">
            <div className="rkt-header-top">
              <div className="rkt-header-icon">
                <i className="bi bi-house-door-fill"></i>
              </div>
              <div className="rkt-header-text">
                <h3 className="rkt-header-title">Recapitulatif de reservation</h3>
                <span className="rkt-header-brand">TuniLoc</span>
              </div>
              <div className="rkt-header-logo">
                <i className="bi bi-bookmark-check-fill"></i>
              </div>
            </div>
            <div className="rkt-ref">
              <span className="rkt-ref-label">Reference :</span>
              <span className="rkt-ref-value">{referenceNumber}</span>
            </div>
          </div>

          {/* ─── Property Block ─── */}
          <div className="rkt-property-block">
            <div className="rkt-property-img-wrap">
              {getServiceImage() ? (
                <img
                  className="rkt-property-img"
                  src={getServiceImage()}
                  alt={service?.title}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className="rkt-property-placeholder"
                style={{ display: getServiceImage() ? 'none' : 'flex' }}
              >
                {getTitleInitial()}
              </div>
            </div>
            <div className="rkt-property-info">
              <h4 className="rkt-property-title">{service?.title || 'Logement'}</h4>
              <div className="rkt-property-meta">
                <span className="rkt-property-location">
                  <i className="bi bi-geo-alt-fill"></i>
                  {service?.localisation || 'Tunisie'}
                </span>
                <span className="rkt-property-type-badge">
                  {translateType(service?.type)}
                </span>
              </div>
            </div>
          </div>

          {/* ─── Separator with cutouts ─── */}
          <div className="rkt-separator"></div>

          {/* ─── Details Grid ─── */}
          <div className="rkt-details-grid">
            <div className="rkt-detail-row">
              <span className="rkt-detail-icon"><i className="bi bi-calendar-event"></i></span>
              <span className="rkt-detail-label">Date de debut</span>
              <span className="rkt-detail-val">{formatDate(startDate)}</span>
            </div>
            <div className="rkt-detail-row">
              <span className="rkt-detail-icon"><i className="bi bi-clock-history"></i></span>
              <span className="rkt-detail-label">Duree</span>
              <span className="rkt-detail-val">{durationLabel}</span>
            </div>
            <div className="rkt-detail-row">
              <span className="rkt-detail-icon"><i className="bi bi-tag"></i></span>
              <span className="rkt-detail-label">Type location</span>
              <span className="rkt-detail-val">{rentalTypeLabel}</span>
            </div>
            <div className="rkt-detail-row">
              <span className="rkt-detail-icon"><i className="bi bi-person"></i></span>
              <span className="rkt-detail-label">Locataire</span>
              <span className="rkt-detail-val">{tenantName || '-'}</span>
            </div>
            <div className="rkt-detail-row">
              <span className="rkt-detail-icon"><i className="bi bi-envelope"></i></span>
              <span className="rkt-detail-label">Email</span>
              <span className="rkt-detail-val rkt-detail-val--email">{tenantEmail || '-'}</span>
            </div>
          </div>

          {/* ─── Separator with cutouts ─── */}
          <div className="rkt-separator"></div>

          {/* ─── Price Box ─── */}
          <div className="rkt-price-box">
            <div className="rkt-price-row">
              <span className="rkt-price-label">Sous-total</span>
              <span className="rkt-price-value">{formatPrice(subtotal)}</span>
            </div>
            <div className="rkt-price-row">
              <span className="rkt-price-label">
                Frais de service <span className="rkt-price-percent">(5%)</span>
              </span>
              <span className="rkt-price-value">{formatPrice(fees)}</span>
            </div>
            <div className="rkt-price-divider"></div>
            <div className="rkt-price-row rkt-price-total">
              <span className="rkt-price-label">
                TOTAL
                <i className="bi bi-check-circle-fill rkt-total-check"></i>
              </span>
              <span className="rkt-price-value">{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* ─── Footer (Sticky) ─── */}
        <div className="rkt-footer">
          <button
            type="button"
            className="rkt-btn-cancel"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <i className="bi bi-x-lg"></i>
            Annuler
          </button>
          <button
            type="button"
            className={`rkt-btn-confirm ${isSubmitting ? 'rkt-btn-confirm--loading' : ''}`}
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="rkt-spinner"></span>
                Traitement en cours...
              </>
            ) : (
              <>
                <i className="bi bi-check-lg"></i>
                Confirmer
                <i className="bi bi-arrow-right"></i>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ReservationTicket;
