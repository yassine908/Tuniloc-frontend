import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import HomeDetails from "../../components/PagesAccueil/PageHome/HomeDetails";
import { AllProviders, seedUser } from "../testUtils";
import { buildProperty, buildReview } from "../mocks/factories";

function renderDetail(id = 1, user = null) {
  if (user) seedUser(user);
  return render(
    <AllProviders initialEntries={[`/service/${id}`]}>
      <Routes>
        <Route path="/service/:id" element={<HomeDetails />} />
        <Route path="/homes" element={<div data-testid="homes">homes</div>} />
        <Route path="/auth/signin" element={<div>signin</div>} />
      </Routes>
    </AllProviders>
  );
}

const sample = () =>
  buildProperty({
    id: 1,
    title: "Appartement Test",
    localisation: "Tunis",
    price_per_day: 120,
    rental_type: "daily",
    availability: "available",
    images: [{ id: 1, name: "a.jpg" }],
    amenities: [],
  });

describe("HomeDetails — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("affiche le détail d'un bien existant", async () => {
    globalThis.__TEST_SERVICES__ = [sample()];
    renderDetail();
    await waitFor(() => {
      // Le titre apparaît dans le h1 ET le breadcrumb → plusieurs occurrences
      expect(screen.getAllByText("Appartement Test").length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Tunis/).length).toBeGreaterThan(0);
    });
  });

  it("affiche l'état d'erreur pour un bien introuvable (404)", async () => {
    globalThis.__TEST_SERVICES__ = [];
    renderDetail(999);
    await waitFor(() => {
      expect(screen.getByText(/Hébergement introuvable/i)).toBeInTheDocument();
    });
  });

  it("affiche les avis existants", async () => {
    globalThis.__TEST_SERVICES__ = [sample()];
    globalThis.__TEST_REVIEWS__ = [buildReview({ comment: "Séjour parfait", rating: 5 })];
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText("Séjour parfait")).toBeInTheDocument();
    });
  });

  it("propose le formulaire d'avis uniquement si l'utilisateur est connecté", async () => {
    globalThis.__TEST_SERVICES__ = [sample()];
    renderDetail(1, { token: "valid-token", role: "client" });
    await waitFor(() => {
      expect(screen.getByText(/Laisser un avis/i)).toBeInTheDocument();
    });
  });
});