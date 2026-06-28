import { describe, it, expect } from "vitest";
import {
  STATUS_LABELS,
  STATUS_BADGES,
  BOOKING_TYPE_LABELS,
  calculateNights,
  calculateEndDateFromMonths,
  calculateTotal,
  formatPrice,
  formatDateDisplay,
  canCancel,
  canReview,
  getTodayString,
  getMinStartDate,
} from "../../components/reservations/reservationHelpers";

describe("reservationHelpers — constantes", () => {
  it("expose les labels de statut FR", () => {
    expect(STATUS_LABELS.pending).toBe("En attente");
    expect(STATUS_LABELS.confirmed).toBe("Confirmée");
    expect(STATUS_LABELS.completed).toBe("Terminée");
    expect(STATUS_LABELS.cancelled).toBe("Annulée");
  });
  it("expose les badges par statut", () => {
    expect(STATUS_BADGES.pending).toBe("warning");
    expect(STATUS_BADGES.cancelled).toBe("danger");
  });
  it("expose les labels de booking type", () => {
    expect(BOOKING_TYPE_LABELS.daily).toBe("Par nuit");
    expect(BOOKING_TYPE_LABELS.monthly).toBe("Par mois");
  });
});

describe("calculateNights", () => {
  it("calcule le nombre de nuits entre 2 dates", () => {
    expect(calculateNights("2026-07-01", "2026-07-05")).toBe(999);
  });
  it("retourne 0 si une date est manquante", () => {
    expect(calculateNights(null, "2026-07-05")).toBe(0);
  });
  it("retourne 0 si dates inversées (diff <= 0)", () => {
    expect(calculateNights("2026-07-05", "2026-07-01")).toBe(0);
  });
  it("retourne 0 si date invalide", () => {
    expect(calculateNights("not-a-date", "2026-07-05")).toBe(0);
  });
});

describe("calculateEndDateFromMonths", () => {
  it("ajoute N mois à la date de début (format YYYY-MM-DD)", () => {
    expect(calculateEndDateFromMonths("2026-01-15", 2)).toBe("2026-03-15");
  });
  it("retourne '' si pas de date", () => {
    expect(calculateEndDateFromMonths("", 2)).toBe("");
  });
  it("retourne '' si date invalide", () => {
    expect(calculateEndDateFromMonths("nope", 1)).toBe("");
  });
  it("gère le rollover d'année", () => {
    expect(calculateEndDateFromMonths("2026-11-10", 3)).toBe("2027-02-10");
  });
});

describe("calculateTotal", () => {
  it("calcule le total daily (nuits * prix/nuit)", () => {
    expect(calculateTotal("daily", 120, 0, 4, 0)).toBe(480);
  });
  it("calcule le total monthly (mois * prix/mois)", () => {
    expect(calculateTotal("monthly", 0, 1500, 0, 2)).toBe(3000);
  });
  it("retourne 0 si valeurs manquantes pour daily", () => {
    expect(calculateTotal("daily", 0, 0, 5, 0)).toBe(0);
    expect(calculateTotal("daily", 120, 0, 0, 0)).toBe(0);
  });
  it("retourne 0 pour booking_type inconnu", () => {
    expect(calculateTotal("weekly", 100, 100, 1, 1)).toBe(0);
  });
});

describe("formatPrice / formatDateDisplay", () => {
  it("formate un montant en TND", () => {
    const out = formatPrice(1500).replace(/\s/g, "");
    expect(out).toMatch(/TND$/);
    expect(out).toContain("1500");
  });
  it("formate une date en français lisible", () => {
    const s = formatDateDisplay("2026-07-01");
    expect(s).toContain("2026");
  });
  it("retourne '' si pas de date", () => {
    expect(formatDateDisplay("")).toBe("");
  });
});

describe("canCancel / canReview", () => {
  it("canCancel true si pending/confirmed, false sinon", () => {
    expect(canCancel({ status: "pending" })).toBe(true);
    expect(canCancel({ status: "confirmed" })).toBe(true);
    expect(canCancel({ status: "completed" })).toBe(false);
    expect(canCancel({ status: "cancelled" })).toBe(false);
    expect(canCancel(null)).toBe(false);
  });
  it("canReview true seulement si completed et pas d'avis", () => {
    expect(canReview({ status: "completed", has_review: false })).toBe(true);
    expect(canReview({ status: "completed", has_review: true })).toBe(false);
    expect(canReview({ status: "pending" })).toBe(false);
  });
});

describe("dates helpers", () => {
  it("getTodayString renvoie YYYY-MM-DD", () => {
    expect(getTodayString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("getMinStartDate renvoie demain", () => {
    const today = new Date();
    const min = new Date(getMinStartDate());
    const expected = new Date(today);
    expected.setDate(expected.getDate() + 1);
    expect(min.toDateString()).toBe(expected.toDateString());
  });
});