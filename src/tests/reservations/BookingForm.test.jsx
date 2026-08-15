import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookingForm from "../../components/reservations/BookingForm";
import { AllProviders, seedUser } from "../testUtils";

const availableService = {
  id: 10,
  title: "Appartement Test",
  rental_type: "daily",
  price_per_day: 120,
  price_per_month: null,
  availability: "available",
  created_by: 999,
};

function renderForm(service = availableService, user = null) {
  if (user) seedUser(user);
  return render(
    <AllProviders initialEntries={["/homes"]}>
      <Routes>
        <Route path="/homes" element={<BookingForm service={service} />} />
        <Route path="/auth/signin" element={<div>signin</div>} />
      </Routes>
    </AllProviders>
  );
}

describe("BookingForm — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("affiche le bloc 'Votre propriété' si l'utilisateur est propriétaire", async () => {
    renderForm(
      { ...availableService, created_by: 1 },
      { token: "valid-token", role: "client", id: 1 }
    );
    await waitFor(() => {
      expect(screen.getByText(/Votre propriété/i)).toBeInTheDocument();
    });
  });

  it("affiche le prix journalier et le badge Disponible", async () => {
    renderForm(availableService, { token: "client-token", role: "client", id: 7 });
    expect(screen.getAllByText(/120 DT/).length).toBeGreaterThan(0);
    expect(screen.getByText("Disponible")).toBeInTheDocument();
  });

  it("désactive le bouton si le logement est non disponible", async () => {
    renderForm(
      { ...availableService, availability: "reserved", end_date: "2099-01-01" },
      null
    );
    const btn = screen.getByRole("button", { name: /Logement non disponible/i });
    expect(btn).toBeDisabled();
  });

  it("bloque la soumission guest si le nom et l'email sont vides (validation)", async () => {
    const user = userEvent.setup();
    renderForm(availableService); // invité, sans user
    await user.click(screen.getByRole("button", { name: /Réserver maintenant/i }));
    // Le ticket de confirmation ne doit pas s'ouvrir
    expect(screen.queryByText("Confirmer")).not.toBeInTheDocument();
    expect(screen.getByText(/Le nom complet est requis/i)).toBeInTheDocument();
  });

  it("ouvre le ticket de confirmation puis l'écran de succès (utilisateur connecté)", async () => {
    const user = userEvent.setup();
    renderForm(availableService, { token: "valid-token", role: "client", id: 7, name: "Test", email: "t@e.com" });
    
    // Attendre que l'auth soit hydratée et que le bloc user apparaisse
    await waitFor(() => {
      expect(screen.getByText("Test")).toBeInTheDocument();
    });
    
    await user.click(screen.getByRole("button", { name: /Réserver maintenant/i }));
    const confirmBtn = await screen.findByText("Confirmer");
    await user.click(confirmBtn);
    await waitFor(() => {
      expect(screen.getByText(/Reservation confirmee/i)).toBeInTheDocument();
    });
  });
});