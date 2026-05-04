// src/utils/reservationHelpers.js
// ════════════════════════════════════════════════════════════
// Unique source de vérité pour tous les calculs, labels
// et constantes liées aux réservations.
// ════════════════════════════════════════════════════════════

// ── Constantes ──────────────────────────────────────────────

export const STATUS_LABELS = {
  pending:   'En attente',
  confirmed: 'Confirmée',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

export const STATUS_BADGES = {
  pending:   'warning',
  confirmed: 'success',
  completed: 'primary',
  cancelled: 'danger',
};

export const BOOKING_TYPE_LABELS = {
  daily:   'Par nuit',
  monthly: 'Par mois',
};

// ── Fonctions ───────────────────────────────────────────────

/**
 * Calcule le nombre de nuits entre deux dates.
 * @returns {number} 0 si les dates sont invalides
 */
export function calculateNights(start, end) {
  if (!start || !end) return 0;
  const diff = new Date(end) - new Date(start);
  if (isNaN(diff) || diff <= 0) return 0;
  return Math.round(diff / 86400000);
}

/**
 * Calcule la date de fin en ajoutant N mois à une date de début.
 * @returns {string} Format 'YYYY-MM-DD'
 */
export function calculateEndDateFromMonths(startDateStr, months) {
  if (!startDateStr || !months) return '';
  const d = new Date(startDateStr);
  if (isNaN(d.getTime())) return '';
  d.setMonth(d.getMonth() + Number(months));
  return d.toISOString().split('T')[0];
}

/**
 * Calcule le total selon le type de réservation.
 */
export function calculateTotal(bookingType, pricePerNight, pricePerMonth, nights, months) {
  if (bookingType === 'daily') {
    if (!pricePerNight || !nights) return 0;
    return Number(nights) * Number(pricePerNight);
  }
  if (bookingType === 'monthly') {
    if (!pricePerMonth || !months) return 0;
    return Number(months) * Number(pricePerMonth);
  }
  return 0;
}

/**
 * Formate un montant en TND.
 */
export function formatPrice(amount) {
  return `${Number(amount).toLocaleString('fr-TN')} TND`;
}

/**
 * Formate une date en français lisible.
 */
export function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Vérifie si une réservation peut être annulée.
 */
export function canCancel(reservation) {
  return ['pending', 'confirmed'].includes(reservation?.status);
}

/**
 * Vérifie si une réservation peut recevoir un avis.
 */
export function canReview(reservation) {
  return reservation?.status === 'completed' && !reservation?.has_review;
}

/**
 * Retourne la date du jour au format 'YYYY-MM-DD'.
 */
export function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Retourne la date de demain au format 'YYYY-MM-DD'.
 */
export function getMinStartDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

// [PAYMENT HOOK] — Ajouter ici :
// export function isPaid(reservation) {
//   return reservation?.payment_status === 'paid';
// }
// export function isUnpaid(reservation) {
//   return reservation?.payment_status === 'unpaid';
// }
