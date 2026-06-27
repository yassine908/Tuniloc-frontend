import { test, expect } from "@playwright/test";

// Le mock réseau intercepte TOUTES les requêtes **/api/**, quel que soit l'hôte
// (vite build lit .env.production -> backend Render, .env -> localhost ; on match
// uniquement sur le pathname pour rester agnostique à l'environnement de build).
const apiPath = (url) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

// Active le mock réseau global pour toute la suite E2E.
test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", async (route) => {
    const path = apiPath(route.request().url());
    const method = route.request().method();

    if (path.endsWith("/api/get-services") && method === "GET") {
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

    if (path.includes("/api/service-detail/") && method === "GET") {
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

    if (path.includes("/api/services/") && path.includes("/reviews") && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ reviews: { data: [] }, total: 0 }),
      });
    }

    // Fallback 200 vide pour les routes non gérées (notifications, share, etc.)
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
});

test("parcours public : accueil → recherche d'un bien → consultation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /TuniLoc/i }).first()).toBeVisible({ timeout: 15000 });

  await page.goto("/homes");
  await expect(page.getByRole("heading", { name: /Appartement Sidi Bou Saïd/i })).toBeVisible({ timeout: 15000 });

  await page.getByText("Voir détails").first().click();
  await expect(page.getByRole("heading", { name: /Description complète/i })).toBeVisible({ timeout: 15000 });
});

test("parcours auth : accès à la page d'inscription puis de connexion", async ({ page }) => {
  await page.goto("/auth/signup");
  await expect(page.getByRole("heading", { name: /Créer un compte/i })).toBeVisible({ timeout: 15000 });

  await page.getByRole("link", { name: /Se connecter/i }).first().click();
  await expect(page.getByRole("heading", { name: /Se connecter/i })).toBeVisible({ timeout: 15000 });
});