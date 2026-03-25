import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated } from '../common/http';
import './ReservationTicket.css';

/**
 * ReservationSuccess - Ecran de confirmation post-reservation
 * Affiche un message de succes et invite l'utilisateur a verifier son email
 */
const ReservationSuccess = ({
  email,
  serviceName,
  isGuest,
  reservationRef,
  onClose
}) => {
  const navigate = useNavigate();

  // Numero de reference formate
  const formattedRef = `TL-${String(reservationRef || 0).padStart(4, '0')}`;

  // ══════════════════════════════════════════════════════════════
  // Effects
  // ══════════════════════════════════════════════════════════════

  // Empecher le scroll du body quand la modale est ouverte
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // ══════════════════════════════════════════════════════════════
  // Handlers
  // ══════════════════════════════════════════════════════════════

  const handleBackToListings = () => {
    if (onClose) onClose();

    // Navigation selon le statut d'authentification
    if (isAuthenticated()) {
      navigate('/client/clienthomepage');
    } else {
      navigate('/homes');
    }
  };

  // ══════════════════════════════════════════════════════════════
  // Render
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="rks-overlay">
      <div className="rks-card">

        {/* ─── Animated Checkmark ─── */}
        <div className="rks-checkmark-wrap">
          <svg className="rks-checkmark-svg" viewBox="0 0 52 52">
            <circle
              className="rks-checkmark-circle"
              cx="26"
              cy="26"
              r="24"
              fill="none"
            />
            <path
              className="rks-checkmark-tick"
              fill="none"
              d="M14 27l7 7 16-16"
            />
          </svg>
        </div>

        {/* ─── Title ─── */}
        <h2 className="rks-title">Reservation confirmee !</h2>

        {/* ─── Service Name ─── */}
        {serviceName && (
          <p className="rks-service-name">
            <i className="bi bi-house-door"></i>
            {serviceName}
          </p>
        )}

        {/* ─── Divider ─── */}
        <div className="rks-divider"></div>

        {/* ─── Email Icon ─── */}
        <div className="rks-email-icon-wrap">
          <div className="rks-email-icon">
            <i className="bi bi-envelope-paper-fill"></i>
          </div>
        </div>

        {/* ─── Email Message ─── */}
        <h3 className="rks-subtitle">Consultez votre boite Gmail</h3>
        <p className="rks-email-text">
          Un email de confirmation a ete envoye a :
        </p>
        <p className="rks-email-highlight">{email || 'votre adresse email'}</p>

        {/* ─── Guest Info Box ─── */}
        {isGuest && (
          <div className="rks-guest-info-box">
            <div className="rks-guest-info-icon">
              <i className="bi bi-lightbulb-fill"></i>
            </div>
            <div className="rks-guest-info-content">
              <strong>Un compte TuniLoc a ete cree automatiquement.</strong>
              <p>
                Verifiez votre email pour definir votre mot de passe et acceder a votre espace personnel.
              </p>
            </div>
          </div>
        )}

        {/* ─── Back Button ─── */}
        <button
          type="button"
          className="rks-back-btn"
          onClick={handleBackToListings}
        >
          <i className="bi bi-arrow-left"></i>
          Retour aux hebergements
        </button>

        {/* ─── Reference ─── */}
        <p className="rks-ref">
          Ref. reservation : <span>{formattedRef}</span>
        </p>

      </div>
    </div>
  );
};

export default ReservationSuccess;
