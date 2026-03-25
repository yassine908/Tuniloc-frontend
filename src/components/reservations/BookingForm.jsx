import React, { useState, useContext, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Authcontext } from '../authentication/Auth';
import { useReservations } from '../../hooks/useReservations';
import { getMinStartDate } from '../../utils/reservationHelpers';
import { isAuthenticated as checkAuth, getUser } from '../common/http';
import { toast } from 'react-toastify';
import ReservationTicket from './ReservationTicket';
import ReservationSuccess from './ReservationSuccess';
import './BookingForm.css';

const BookingForm = ({ service }) => {
  const { user } = useContext(Authcontext);
  const navigate = useNavigate();
  const { createReservation, loading } = useReservations();

  // ══════════════════════════════════════════════════════════════
  // Modal states for ticket and success screens
  // ══════════════════════════════════════════════════════════════
  const [showTicket, setShowTicket] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reservationRef, setReservationRef] = useState(null);
  const [reservationData, setReservationData] = useState(null);

  // ══════════════════════════════════════════════════════════════
  // Service data extraction
  // ══════════════════════════════════════════════════════════════
  const rentalType = service?.rental_type || 'monthly';
  const pricePerDay = parseFloat(service?.price_per_day || 0);
  const pricePerMonth = parseFloat(service?.price_per_month || 0);

  const canRentDaily = rentalType === 'daily' || rentalType === 'both';
  const canRentMonthly = rentalType === 'monthly' || rentalType === 'both';
  const defaultMode = canRentMonthly ? 'monthly' : 'daily';

  // ══════════════════════════════════════════════════════════════
  // State
  // ══════════════════════════════════════════════════════════════
  const [rentalMode, setRentalMode] = useState(defaultMode);
  const [startDate, setStartDate] = useState(getMinStartDate());
  const [duration, setDuration] = useState(1);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [errors, setErrors] = useState({});

  // ══════════════════════════════════════════════════════════════
  // Availability checks
  // ══════════════════════════════════════════════════════════════
  const isReserved = service?.status === 'reserved';
  const isAvailable = !isReserved && service?.availability === 'available';
  const isOwner = user && (user.id === service?.created_by || user.id === service?.user_id);

  const serviceAvailableFrom = service?.end_date || service?.reserved_until || null;
  const reservedDateStr = serviceAvailableFrom
    ? new Date(serviceAvailableFrom).toLocaleDateString('fr-TN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : null;

  // ══════════════════════════════════════════════════════════════
  // Price calculations with memoization
  // ══════════════════════════════════════════════════════════════
  const { basePrice, subtotal, fees, total } = useMemo(() => {
    const base = rentalMode === 'daily' ? pricePerDay : pricePerMonth;
    const sub = base * duration;
    const serviceFees = sub * 0.05;
    return {
      basePrice: base,
      subtotal: sub,
      fees: serviceFees,
      total: sub + serviceFees
    };
  }, [rentalMode, pricePerDay, pricePerMonth, duration]);

  // ══════════════════════════════════════════════════════════════
  // Helper: format price
  // ══════════════════════════════════════════════════════════════
  const formatPrice = (amount) => {
    return `${Number(amount).toLocaleString('fr-TN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} TND`;
  };

  // ══════════════════════════════════════════════════════════════
  // Helper: get user initials with color
  // ══════════════════════════════════════════════════════════════
  const getAvatarColor = (name) => {
    const colors = ['#0A3D62', '#1abc9c', '#e74c3c', '#9b59b6', '#f39c12', '#2980b9'];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  // ══════════════════════════════════════════════════════════════
  // Validation
  // ══════════════════════════════════════════════════════════════
  const validate = () => {
    const newErrors = {};

    if (!user) {
      if (!guestName.trim()) {
        newErrors.guestName = 'Le nom complet est requis.';
      } else if (guestName.trim().length < 2) {
        newErrors.guestName = 'Le nom doit contenir au moins 2 caractères.';
      }

      if (!guestEmail.trim()) {
        newErrors.guestEmail = "L'email est requis.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
        newErrors.guestEmail = "Format d'email invalide.";
      }
    }

    if (!startDate) {
      newErrors.startDate = 'La date de début est requise.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ══════════════════════════════════════════════════════════════
  // Submit handler - Opens ticket modal for confirmation
  // ══════════════════════════════════════════════════════════════
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!service?.id) {
      toast.error('Service non disponible.');
      return;
    }
    if (!validate()) return;

    // Build reservation data object
    const data = {
      guestName: !user ? guestName.trim() : null,
      guestEmail: !user ? guestEmail.trim() : null,
      startDate,
      duration,
      rentalMode,
      subtotal,
      fees,
      total,
      service
    };

    // Store reservation data and show ticket modal
    setReservationData(data);
    setShowTicket(true);
  };

  // ══════════════════════════════════════════════════════════════
  // Confirm reservation - Called from ReservationTicket
  // ══════════════════════════════════════════════════════════════
  const handleConfirmReservation = async () => {
    if (!reservationData) return;

    setIsSubmitting(true);

    try {
      const isDaily = reservationData.rentalMode === 'daily';
      const payload = {
        service_id: parseInt(service.id),
        booking_type: reservationData.rentalMode,
        start_date: reservationData.startDate,
        total_price: reservationData.total,
      };

      if (!user) {
        payload.guest_name = reservationData.guestName;
        payload.guest_email = reservationData.guestEmail;
      }

      if (isDaily) {
        const start = new Date(reservationData.startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + parseInt(reservationData.duration));
        payload.end_date = end.toISOString().split('T')[0];
      } else {
        payload.duration_months = parseInt(reservationData.duration);
      }

      const { data, error } = await createReservation(payload);

      if (error) {
        // Vérifier spécifiquement les erreurs de compte existant
        const isAccountExistsError =
          error.toLowerCase().includes('existe déjà') ||
          error.toLowerCase().includes('already been taken') ||
          error.toLowerCase().includes('email has already') ||
          error.toLowerCase().includes('déjà utilisé');

        if (isAccountExistsError) {
          setErrors(prev => ({
            ...prev,
            guestEmail: 'Un compte existe déjà avec cet email. Connectez-vous pour réserver.'
          }));
          setShowTicket(false);
        }
        toast.error(error);
      } else {
        // Success - store reference and show success screen
        setReservationRef(data?.reservation?.id || data?.id || service.id);
        setShowTicket(false);
        setShowSuccess(true);
      }
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue lors de la réservation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ══════════════════════════════════════════════════════════════
  // Close success and reset
  // ══════════════════════════════════════════════════════════════
  const handleCloseSuccess = () => {
    setShowSuccess(false);
    setReservationData(null);
    setReservationRef(null);
  };

  // ══════════════════════════════════════════════════════════════
  // Stepper handlers
  // ══════════════════════════════════════════════════════════════
  const decrementDuration = () => {
    setDuration(prev => Math.max(1, prev - 1));
  };

  const incrementDuration = () => {
    const max = rentalMode === 'daily' ? 30 : 12;
    setDuration(prev => Math.min(max, prev + 1));
  };

  // ══════════════════════════════════════════════════════════════
  // Early returns for special states
  // ══════════════════════════════════════════════════════════════

  // Owner cannot book their own property
  if (isOwner) {
    return (
      <div className="bkf-card bkf-card--info">
        <div className="bkf-owner-block">
          <span className="bkf-owner-icon">
            <i className="bi bi-house-heart-fill"></i>
          </span>
          <div className="bkf-owner-content">
            <h5 className="bkf-owner-title">Votre propriété</h5>
            <p className="bkf-owner-text">Vous êtes le propriétaire de ce logement.</p>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // Render
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="bkf-card">
      {/* ─── Header: Price & Availability ─── */}
      <div className="bkf-price-block">
        <div className="bkf-price-row">
          <div className="bkf-price-main">
            {rentalType === 'both' ? (
              <span className="bkf-price-amount">
                {rentalMode === 'daily'
                  ? `${pricePerDay.toFixed(0)} DT`
                  : `${pricePerMonth.toFixed(0)} DT`}
                <span className="bkf-price-period">
                  {rentalMode === 'daily' ? ' / nuit' : ' / mois'}
                </span>
              </span>
            ) : rentalType === 'daily' ? (
              <span className="bkf-price-amount">
                {pricePerDay.toFixed(0)} DT
                <span className="bkf-price-period"> / nuit</span>
              </span>
            ) : (
              <span className="bkf-price-amount">
                {pricePerMonth.toFixed(0)} DT
                <span className="bkf-price-period"> / mois</span>
              </span>
            )}
          </div>

          {isAvailable ? (
            <span className="bkf-badge-avail">
              <i className="bi bi-check-circle-fill"></i> Disponible
            </span>
          ) : (
            <span className="bkf-badge-reserved">
              {reservedDateStr ? `Dès le ${reservedDateStr}` : 'Réservé'}
            </span>
          )}
        </div>

        {/* Toggle pills for both rental types */}
        {rentalType === 'both' && (
          <div className="bkf-toggle-pills">
            <button
              type="button"
              className={`bkf-pill ${rentalMode === 'daily' ? 'bkf-pill--active' : ''}`}
              onClick={() => { setRentalMode('daily'); setDuration(1); }}
            >
              <span className="bkf-pill-icon">🌙</span> Par nuit
            </button>
            <button
              type="button"
              className={`bkf-pill ${rentalMode === 'monthly' ? 'bkf-pill--active' : ''}`}
              onClick={() => { setRentalMode('monthly'); setDuration(1); }}
            >
              <span className="bkf-pill-icon">📅</span> Par mois
            </button>
          </div>
        )}

        <p className="bkf-secure-note">
          <i className="bi bi-shield-lock-fill"></i>
          Réservation sécurisée · Aucun paiement immédiat
        </p>
      </div>

      {/* ─── Form ─── */}
      <form className="bkf-form" onSubmit={handleSubmit}>

        {/* ─── Guest info block (not authenticated) ─── */}
        {!user && (
          <div className="bkf-guest-section">
            <div className="bkf-section-label">
              <i className="bi bi-person-fill"></i>
              Vos informations
            </div>

            <div className="bkf-input-group">
              <span className="bkf-input-icon">
                <i className="bi bi-person"></i>
              </span>
              <input
                type="text"
                className={`bkf-input ${errors.guestName ? 'bkf-input--error' : ''}`}
                placeholder="Prénom et nom"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            {errors.guestName && (
              <span className="bkf-error-msg">{errors.guestName}</span>
            )}

            <div className="bkf-input-group">
              <span className="bkf-input-icon">
                <i className="bi bi-envelope"></i>
              </span>
              <input
                type="email"
                className={`bkf-input ${errors.guestEmail ? 'bkf-input--error' : ''}`}
                placeholder="votre@email.com"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
              />
            </div>
            {errors.guestEmail && (
              <span className="bkf-error-msg">
                {errors.guestEmail}
                {errors.guestEmail.includes('existe déjà') && (
                  <Link to="/auth/signin" className="bkf-login-link">
                    <i className="bi bi-box-arrow-in-right"></i> Se connecter
                  </Link>
                )}
              </span>
            )}

            <p className="bkf-guest-note">
              <i className="bi bi-info-circle"></i>
              Un compte sera créé automatiquement. Vous recevrez un lien pour définir votre mot de passe.
            </p>
          </div>
        )}

        {/* ─── User block (authenticated) ─── */}
        {user && (
          <div className="bkf-user-block">
            <div
              className="bkf-avatar"
              style={{ backgroundColor: getAvatarColor(user.name) }}
            >
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="bkf-user-info">
              <span className="bkf-user-name">{user.name}</span>
              <span className="bkf-user-email">{user.email}</span>
            </div>
            <span className="bkf-user-verified">
              <i className="bi bi-check-circle-fill"></i>
            </span>
          </div>
        )}

        {/* ─── Date picker ─── */}
        <div className="bkf-field">
          <label className="bkf-label">
            <i className="bi bi-calendar-event"></i>
            Date de début
          </label>
          <input
            type="date"
            className={`bkf-date-input ${errors.startDate ? 'bkf-input--error' : ''}`}
            min={getMinStartDate()}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          {errors.startDate && (
            <span className="bkf-error-msg">{errors.startDate}</span>
          )}
        </div>

        {/* ─── Duration stepper ─── */}
        <div className="bkf-field">
          <label className="bkf-label">
            <i className="bi bi-clock-history"></i>
            Durée
          </label>
          <div className="bkf-stepper">
            <button
              type="button"
              className="bkf-stepper-btn"
              onClick={decrementDuration}
              disabled={duration <= 1}
            >
              <i className="bi bi-dash-lg"></i>
            </button>
            <span className="bkf-stepper-val">
              {duration} {rentalMode === 'daily'
                ? (duration > 1 ? 'nuits' : 'nuit')
                : 'mois'}
            </span>
            <button
              type="button"
              className="bkf-stepper-btn"
              onClick={incrementDuration}
              disabled={duration >= (rentalMode === 'daily' ? 30 : 12)}
            >
              <i className="bi bi-plus-lg"></i>
            </button>
          </div>
        </div>

        {/* ─── Summary box ─── */}
        <div className="bkf-summary-box">
          <div className="bkf-summary-row">
            <span className="bkf-summary-label">
              {basePrice.toFixed(0)} DT x {duration} {rentalMode === 'daily'
                ? (duration > 1 ? 'nuits' : 'nuit')
                : 'mois'}
            </span>
            <span className="bkf-summary-value">{formatPrice(subtotal)}</span>
          </div>
          <div className="bkf-summary-row">
            <span className="bkf-summary-label">
              Frais de service
              <span className="bkf-summary-percent">(5%)</span>
            </span>
            <span className="bkf-summary-value">{formatPrice(fees)}</span>
          </div>
          <div className="bkf-summary-divider"></div>
          <div className="bkf-summary-row bkf-summary-total">
            <span className="bkf-summary-label">Total</span>
            <span className="bkf-summary-value">{formatPrice(total)}</span>
          </div>
        </div>

        {/* ─── Unavailable message ─── */}
        {!isAvailable && (
          <div className="bkf-unavailable-msg">
            <i className="bi bi-info-circle-fill"></i>
            <div>
              <strong>Ce logement est actuellement réservé.</strong>
              {reservedDateStr && (
                <span>Disponible à partir du {reservedDateStr}</span>
              )}
            </div>
          </div>
        )}

        {/* ─── CTA Button ─── */}
        <button
          type="submit"
          className={`bkf-cta-btn ${!isAvailable ? 'bkf-cta-btn--disabled' : ''}`}
          disabled={!isAvailable || loading.create || isSubmitting}
        >
          {(loading.create || isSubmitting) ? (
            <>
              <span className="bkf-spinner"></span>
              Traitement en cours...
            </>
          ) : !isAvailable ? (
            <>
              <i className="bi bi-lock-fill"></i>
              Logement non disponible
            </>
          ) : (
            <>
              <i className="bi bi-calendar-check-fill"></i>
              réserver maintenant
            </>
          )}
        </button>
      </form>

      {/* ─── Reservation Ticket Modal ─── */}
      {showTicket && reservationData && (
        <ReservationTicket
          reservationData={reservationData}
          isAuthenticated={checkAuth()}
          user={getUser()}
          onCancel={() => setShowTicket(false)}
          onConfirm={handleConfirmReservation}
          isSubmitting={isSubmitting}
        />
      )}

      {/* ─── Reservation Success Modal ─── */}
      {showSuccess && (
        <ReservationSuccess
          email={user ? user.email : reservationData?.guestEmail}
          serviceName={service?.title}
          isGuest={!user}
          reservationRef={reservationRef}
          onClose={handleCloseSuccess}
        />
      )}
    </div>
  );
};

export default BookingForm;
