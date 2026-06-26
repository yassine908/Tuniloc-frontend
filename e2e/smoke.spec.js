import { test, expect } from "@playwright/test";

// API base utilisé par le frontend (vite preview lit .env : http://localhost:8000/api/)
const API = "http://localhost:8000/api";

// Active le mock réseau global pour toute la suite E2E.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.endsWith(`${API}/get-services`) && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: 1,
            title: "Appartement Sidi Bou Saïd",
            type: "apartment",
            rental_type: "daily",
            price_per_day: 120,
            price_per_month: null,
            localisation: "Tunis",
            availability: "available",
            short_description: "Vue mer, calme et lumineux.",
            images: [{ id: 1, name: "photo-1.jpg" }],
          },
        ]),
      });
    }

    if (url.includes(`${API}/service-detail/`) && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          message: "ok",
          data: {
            id: 1,
            title: "Appartement Sidi Bou Saïd",
            type: "apartment",
            rental_type: "daily",
            price_per_day: 120,
            price_per_month: null,
            localisation: "Tunis",
            availability: "available",
            short_description: "Vue mer.",
            full_description: "<p>Description complète.</p>",
            images: [{ id: 1, name: "photo-1.jpg" }],
            amenities: [],
          },
        }),
      });
    }

    if (url.includes(`${API}/services/`) && url.includes("/reviews") && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ reviews: { data: [] }, total: 0 }),
      });
    }

    // Fallback 204 pour les routes non gérées (notifications, share, etc.)
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
});

test("parcours public : accueil → recherche d'un bien → consultation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /TuniLoc/i }).first()).toBeVisible({ timeout: 15000 });

  await page.goto("/homes");
  await expect(page.getByRole("heading", { name: /Appartement Sidi Bou Saïd/i })).toBeVisible({ timeout: 15000 });

  await page.getByText("Voir détails").first().click();
  await expect(page.getByText(/Description complète/i)).toBeVisible({ timeout: 15000 });
});

test("parcours auth : accès à la page d'inscription puis de connexion", async ({ page }) => {
  await page.goto("/auth/signup");
  await expect(page.getByRole("heading", { name: /Créer un compte/i })).toBeVisible({ timeout: 15000 });

  await page.getByRole("link", { name: /Se connecter/i }).first().click();
  await expect(page.getByRole("heading", { name: /Se connecter/i })).toBeVisible({ timeout: 15000 });
});