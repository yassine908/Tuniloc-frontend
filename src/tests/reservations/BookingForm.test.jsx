import { useState, useEffect } from "react";
import { useAuth } from "../authentication/Auth";

export default function BookingForm({ service }) {
  const { user, isReady } = useAuth();

  // ⬇️ Calculé à chaque render, jamais verrouillé dans un state local
  const isAuthenticated = !!user;
  const isOwner = isAuthenticated && user.id === service?.created_by;

  // Champs guest : initialisés vides, synchronisés si user connu
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const today = new Date().toISOString().split("T")[0];
    return today;
  });
  const [duration, setDuration] = useState(1);
  const [errors, setErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  // Synchronise les infos user quand elles arrivent (hydratation localStorage)
  useEffect(() => {
    if (user?.name) setGuestName(user.name);
    if (user?.email) setGuestEmail(user.email);
  }, [user]);

  if (!isReady) return null; // ou un skeleton

  const isAvailable = service?.availability === "available";
  const pricePerNight = service?.price_per_day || 0;
  const nights = service?.rental_type === "monthly" ? duration * 30 : duration;
  const subtotal = pricePerNight * nights;
  const serviceFee = subtotal * 0.05;
  const total = subtotal + serviceFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});

    // Validation guest UNIQUEMENT si non authentifié
    if (!isAuthenticated) {
      const newErrors = {};
      if (!guestName.trim()) newErrors.name = "Le nom complet est requis.";
      if (!guestEmail.trim()) newErrors.email = "L'email est requis.";
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
    }

    // Ouvre le ticket de confirmation
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    // … votre appel API ici …
    setSuccess(true);
    setShowConfirm(false);
  };

  if (success) {
    return (
      <div className="bkf-card">
        <h3>Réservation confirmée</h3>
        <p>Votre réservation a bien été enregistrée.</p>
      </div>
    );
  }

  return (
    <div className="bkf-card">
      <div className="bkf-price-block">
        <div className="bkf-price-row">
          <div className="bkf-price-main">
            <span className="bkf-price-amount">
              {pricePerNight} DT
              <span className="bkf-price-period"> / nuit</span>
            </span>
          </div>
          <span className={`bkf-badge-avail ${isAvailable ? "" : "bkf-badge-unavail"}`}>
            <i className={`bi bi-${isAvailable ? "check-circle-fill" : "x-circle-fill"}`} />
            {isAvailable ? " Disponible" : " Non disponible"}
          </span>
        </div>
        <p className="bkf-secure-note">
          <i className="bi bi-shield-lock-fill" />
          Réservation sécurisée · Aucun paiement immédiat
        </p>
      </div>

      {/* Bloc propriétaire */}
      {isOwner && (
        <div className="bkf-owner-block">
          <h3>Votre propriété</h3>
          <p>Vous êtes le propriétaire de ce logement.</p>
        </div>
      )}

      <form className="bkf-form" onSubmit={handleSubmit}>
        {/* Section guest : affichée UNIQUEMENT si invité */}
        {!isAuthenticated && (
          <div className="bkf-guest-section">
            <div className="bkf-section-label">
              <i className="bi bi-person-fill" />
              Vos informations
            </div>
            <div className="bkf-input-group">
              <span className="bkf-input-icon"><i className="bi bi-person" /></span>
              <input
                className={`bkf-input ${errors.name ? "bkf-input--error" : ""}`}
                placeholder="Prénom et nom"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            {errors.name && <span className="bkf-error-msg">{errors.name}</span>}

            <div className="bkf-input-group">
              <span className="bkf-input-icon"><i className="bi bi-envelope" /></span>
              <input
                className={`bkf-input ${errors.email ? "bkf-input--error" : ""}`}
                placeholder="votre@email.com"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
              />
            </div>
            {errors.email && <span className="bkf-error-msg">{errors.email}</span>}

            <p className="bkf-guest-note">
              <i className="bi bi-info-circle" />
              Un compte sera créé automatiquement. Vous recevrez un lien pour définir votre mot de passe.
            </p>
          </div>
        )}

        <div className="bkf-field">
          <label className="bkf-label">
            <i className="bi bi-calendar-event" />
            Date de début
          </label>
          <input
            className="bkf-date-input"
            type="date"
            min={new Date().toISOString().split("T")[0]}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="bkf-field">
          <label className="bkf-label">
            <i className="bi bi-clock-history" />
            Durée
          </label>
          <div className="bkf-stepper">
            <button
              type="button"
              className="bkf-stepper-btn"
              disabled={duration <= 1}
              onClick={() => setDuration((d) => Math.max(1, d - 1))}
            >
              <i className="bi bi-dash-lg" />
            </button>
            <span className="bkf-stepper-val">
              {duration} {service?.rental_type === "monthly" ? "mois" : "nuit"}
            </span>
            <button
              type="button"
              className="bkf-stepper-btn"
              onClick={() => setDuration((d) => d + 1)}
            >
              <i className="bi bi-plus-lg" />
            </button>
          </div>
        </div>

        <div className="bkf-summary-box">
          <div className="bkf-summary-row">
            <span className="bkf-summary-label">
              {pricePerNight} DT x {nights} {service?.rental_type === "monthly" ? "mois" : "nuit"}
            </span>
            <span className="bkf-summary-value">{subtotal.toFixed(2)} TND</span>
          </div>
          <div className="bkf-summary-row">
            <span className="bkf-summary-label">
              Frais de service <span className="bkf-summary-percent">(5%)</span>
            </span>
            <span className="bkf-summary-value">{serviceFee.toFixed(2)} TND</span>
          </div>
          <div className="bkf-summary-divider" />
          <div className="bkf-summary-row bkf-summary-total">
            <span className="bkf-summary-label">Total</span>
            <span className="bkf-summary-value">{total.toFixed(2)} TND</span>
          </div>
        </div>

        <button
          type="submit"
          className="bkf-cta-btn"
          disabled={!isAvailable}
        >
          <i className="bi bi-calendar-check-fill" />
          {isAvailable ? "Réserver maintenant" : "Logement non disponible"}
        </button>
      </form>

      {/* Ticket de confirmation */}
      {showConfirm && (
        <div className="bkf-modal-overlay" role="dialog">
          <div className="bkf-modal">
            <h4>Confirmer votre réservation</h4>
            <p>Total : {total.toFixed(2)} TND</p>
            <button className="bkf-cta-btn" onClick={handleConfirm}>
              Confirmer
            </button>
            <button className="bkf-secondary-btn" onClick={() => setShowConfirm(false)}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}