import { http, HttpResponse } from "msw";

const API = "http://127.0.0.1:8000/api";

// ── Storage interne pour les handlers stateful (reservations) ──
const db = {
  reservations: [],
  reviews: [],
};
export function resetDb() {
  db.reservations = [];
  db.reviews = [];
}

// ───────────────────────── AUTH ─────────────────────────
export const authHandlers = [
  // POST /authenticate — cf LoginController::authenticate
  http.post(`${API}/authenticate`, async ({ request }) => {
    const body = await request.json();
    if (!body.email || !body.password) {
      return HttpResponse.json(
        { status: "error", errors: { email: ["The email field is required."], password: ["The password field is required."] } },
        { status: 422 }
      );
    }
    if (body.password.length < 8) {
      return HttpResponse.json(
        { status: "error", errors: { password: ["The password must be at least 8 characters."] } },
        { status: 422 }
      );
    }
    // Identifiants de test reconnus :
    if (body.email === "wrong@example.com") {
      return HttpResponse.json({ status: "error", message: "Invalid credentials" }, { status: 401 });
    }
    const role = body.email.startsWith("admin") ? "admin" : body.email.startsWith("partner") ? "partner" : "client";
    return HttpResponse.json(
      {
        status: true,
        token: "fake-token-" + role,
        expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        user: {
          id: 1,
          name: "Aymen Test",
          email: body.email,
          role,
          avatar: null,
          profileImage: null,
          profileImageUrl: null,
        },
      },
      { status: 200 }
    );
  }),

  // POST /signup
  http.post(`${API}/signup`, async ({ request }) => {
    const body = await request.json();
    if (!body.name || !body.email || !body.password) {
      return HttpResponse.json({ status: "error", errors: { name: ["Le nom est requis."] } }, { status: 422 });
    }
    if (body.email === "existing@example.com") {
      return HttpResponse.json(
        { status: "error", errors: { email: ["The email has already been taken."] } },
        { status: 422 }
      );
    }
    return HttpResponse.json({ status: "success", message: "Inscription réussie." }, { status: 201 });
  }),

  http.post(`${API}/forgot-password`, async () => {
    return HttpResponse.json({ status: "success", message: "Reset email sent successfully!" }, { status: 200 });
  }),

  http.post(`${API}/reset-password`, async ({ request }) => {
    const body = await request.json();
    if (body.token === "expired") {
      return HttpResponse.json({ message: "Invalid or expired token" }, { status: 400 });
    }
    if (body.password !== body.password_confirmation) {
      return HttpResponse.json({ message: "Passwords do not match", errors: { password: ["Passwords do not match"] } }, { status: 422 });
    }
    return HttpResponse.json({ status: "success", message: "Password reset successfully!" }, { status: 200 });
  }),

  // GET /user — validation du token par Auth.jsx
  http.get(`${API}/user`, ({ request }) => {
    const auth = request.headers.get("Authorization") || "";
    const tok = auth.replace("Bearer ", "");
    if (!auth || tok === "invalid-token") {
      return HttpResponse.json({ status: false, message: "Unauthenticated." }, { status: 401 });
    }
    const role = tok.includes("admin") ? "admin" : tok.includes("partner") ? "partner" : "client";
    return HttpResponse.json({
      id: 1,
      name: "Aymen Test",
      email: "aymen.test@example.com",
      role,
      avatar: null,
      profileImage: null,
      profileImageUrl: null,
    });
  }),
];

// ───────────────────────── PUBLIC SERVICES ─────────────────────────
const publicHandlers = [
  // GET /get-services — ServiceController::index renvoie un TABLEAU BRUT (pas de wrapper)
  http.get(`${API}/get-services`, () => HttpResponse.json(globalThis.__TEST_SERVICES__ || [])),

  http.get(`${API}/latestServices`, () => HttpResponse.json(globalThis.__TEST_SERVICES__ || [])),

  // GET /service-detail/{id}
  http.get(`${API}/service-detail/:id`, ({ params }) => {
    const list = globalThis.__TEST_SERVICES__ || [];
    const svc = list.find((s) => String(s.id) === String(params.id));
    if (!svc) return HttpResponse.json({ status: false, message: "Service not found" }, { status: 404 });
    return HttpResponse.json({ status: true, data: svc, message: "Service retrieved successfully" });
  }),

  // GET /services/{service}/reviews — front lit data.reviews?.data ?? data.data ?? []
  http.get(`${API}/services/:id/reviews`, () => {
    const list = globalThis.__TEST_REVIEWS__ || db.reviews;
    return HttpResponse.json({ reviews: { data: list }, total: list.length });
  }),

  http.get(`${API}/amenities`, () => HttpResponse.json({ status: true, data: [] })),

  http.get(`${API}/partners-public`, () => HttpResponse.json({ data: [] })),

  http.get(`${API}/suggestions/:serviceId`, () => HttpResponse.json({ data: [] })),

  // Partage / stats (no-op pour éviter les unhandled requests)
  http.post(`${API}/services/:service/share`, () => HttpResponse.json({ status: true })),
  http.get(`${API}/services/:service/share/stats`, () => HttpResponse.json({ views: 0, shares: 0 })),
];

// ───────────────────────── RESERVATIONS ─────────────────────────
const reservationHandlers = [
  http.post(`${API}/reservations`, async ({ request }) => {
    const body = await request.json();
    if (!body.service_id) {
      return HttpResponse.json({ status: false, message: "Validation", errors: { service_id: ["Le champ service_id est requis."] } }, { status: 422 });
    }
    if (body.guest_email === "exists@example.com") {
      // Simule la réponse de conflit de compte invité existant
      return HttpResponse.json(
        { status: false, message: "Un compte existe déjà avec cet email.", errors: { guest_email: ["The email has already been taken."] } },
        { status: 422 }
      );
    }
    const res = {
      id: db.reservations.length + 1,
      service_id: body.service_id,
      booking_type: body.booking_type,
      start_date: body.start_date,
      end_date: body.end_date,
      duration_months: body.duration_months,
      total_price: body.total_price,
      status: "pending",
      payment_status: "unpaid",
    };
    db.reservations.push(res);
    return HttpResponse.json({ status: true, message: "Réservation créée avec succès", data: { reservation: res } }, { status: 201 });
  }),

  http.get(`${API}/my-reservations`, () =>
    HttpResponse.json({ status: true, message: "ok", data: db.reservations })
  ),

  // GET /reservations (paginé pour useReservations)
  http.get(`${API}/reservations`, () =>
    HttpResponse.json({
      status: true,
      message: "ok",
      data: {
        data: db.reservations,
        current_page: 1,
        last_page: 1,
        total: db.reservations.length,
        meta: { current_page: 1, last_page: 1, total: db.reservations.length },
      },
    })
  ),

  http.patch(`${API}/reservations/:id/cancel`, ({ params }) => {
    const r = db.reservations.find((x) => String(x.id) === String(params.id));
    if (!r) return HttpResponse.json({ status: false, message: "Not found" }, { status: 404 });
    r.status = "cancelled";
    return HttpResponse.json({ status: true, message: "Annulée", data: r });
  }),
];

// ───────────────────────── Notifs / misc (no-op pour éviter 404 MSW) ─────────────────────────
const miscHandlers = [
  http.get(`${API}/notifications`, () => HttpResponse.json({ data: [] })),
  http.post(`${API}/contact`, () => HttpResponse.json({ status: true, message: "Message envoyé" })),
];

export const handlers = [...authHandlers, ...publicHandlers, ...reservationHandlers, ...miscHandlers];