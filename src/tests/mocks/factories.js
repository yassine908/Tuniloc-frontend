// Factories de données de test cohérentes avec le contrat API Laravel/Sanctum.
// Chaque builder accepte des overrides partielles.

export let __id = 1000;
const nextId = () => ++__id;
export const resetIds = () => { __id = 1000; };

export function buildUser(overrides = {}) {
  return {
    id: nextId(),
    name: "Aymen Test",
    email: "aymen.test@example.com",
    role: "client",
    avatar: null,
    profileImage: null,
    profileImageUrl: null,
    token: "test-token-" + Math.random().toString(36).slice(2),
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    ...overrides,
  };
}

// Données utilisateur telles que renvoyées par /api/authenticate
export function buildAuthResponse(userOverrides = {}) {
  const user = buildUser(userOverrides);
  return {
    status: true,
    token: user.token,
    expires_at: user.expires_at,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      profileImage: user.profileImage,
      profileImageUrl: user.profileImageUrl,
    },
  };
}

const TYPES = ["apartment", "house", "villa"];
const RENTAL_TYPES = ["daily", "monthly", "both"];

export function buildProperty(overrides = {}) {
  return {
    id: nextId(),
    title: "Bel appartement Sidi Bou Saïd",
    type: TYPES[Math.floor(Math.random() * TYPES.length)],
    rental_type: "daily",
    price_per_day: 120,
    price_per_month: null,
    localisation: "Tunis, Sidi Bou Saïd",
    surface: 75,
    rooms: 2,
    bathrooms: 1,
    capacity: 4,
    availability: "available",
    status: 1,
    short_description: "Vue mer, calme et lumineux.",
    full_description: "<p>Description complète du bien.</p>",
    latitude: 36.87,
    longitude: 10.34,
    images: [{ id: 1, name: "photo-1.jpg" }],
    amenities: [],
    created_by: 1,
    ...overrides,
  };
}

export function buildReview(overrides = {}) {
  return {
    id: nextId(),
    rating: 5,
    comment: "Excellent séjour, hôte réactif.",
    created_at: new Date().toISOString(),
    user: { id: 1, name: "Sami Loc", member_since: "2023" },
    ...overrides,
  };
}

export function buildReservation(overrides = {}) {
  return {
    id: nextId(),
    user_id: 1,
    service_id: 1,
    booking_type: "daily",
    start_date: "2026-07-01",
    end_date: "2026-07-05",
    duration_months: null,
    total_price: 480,
    status: "pending",
    payment_status: "unpaid",
    service: { id: 1, title: "Bel appartement", price_per_day: 120, rental_type: "daily" },
    ...overrides,
  };
}

export function buildPropertyList(overrides = {}) {
  return {
    data: [
      buildProperty({ title: "Appart A", localisation: "Tunis" }),
      buildProperty({ title: "Villa B", localisation: "Sfax", rental_type: "monthly", price_per_month: 1500, price_per_day: null }),
    ],
    ...overrides,
  };
}