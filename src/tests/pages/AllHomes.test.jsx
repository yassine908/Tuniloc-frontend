import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AllHomes from "../../components/PagesAccueil/PageHome/AllHomes";
import { AllProviders } from "../testUtils";
import { buildProperty } from "../mocks/factories";

function renderHomes(initial = "/homes") {
  return render(
    <AllProviders initialEntries={[initial]}>
      <Routes>
        <Route path="/homes" element={<AllHomes />} />
        <Route path="/service/:id" element={<div data-testid="detail">detail</div>} />
      </Routes>
    </AllProviders>
  );
}

const addressInput = () => document.querySelector(".lh-sf__input");

describe("AllHomes — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("affiche les skeletons pendant le chargement puis la liste des biens", async () => {
    globalThis.__TEST_SERVICES__ = [
      buildProperty({ id: 1, title: "Appart Tunis", localisation: "Tunis" }),
      buildProperty({ id: 2, title: "Villa Sfax", localisation: "Sfax" }),
    ];
    renderHomes();
    await waitFor(() => {
      expect(screen.getByText("Appart Tunis")).toBeInTheDocument();
      expect(screen.getByText("Villa Sfax")).toBeInTheDocument();
    });
  });

  it("affiche l'état vide quand aucun bien ne correspond", async () => {
    globalThis.__TEST_SERVICES__ = [];
    renderHomes();
    await waitFor(() => {
      expect(screen.getByText(/Aucun résultat trouvé/i)).toBeInTheDocument();
    });
  });

  it("filtre par adresse saisie puis re-recherche vide réaffiche tout", async () => {
    const user = userEvent.setup();
    globalThis.__TEST_SERVICES__ = [
      buildProperty({ id: 1, title: "Appart Tunis", localisation: "Tunis" }),
      buildProperty({ id: 2, title: "Villa Sfax", localisation: "Sfax" }),
    ];
    renderHomes();
    await waitFor(() => screen.getByText("Villa Sfax"));

    // Filtre par "Sfax" : seul Villa Sfax reste
    await user.type(addressInput(), "Sfax");
    await user.click(screen.getByRole("button", { name: /Rechercher/i }));
    await waitFor(() => {
      expect(screen.getByText("Villa Sfax")).toBeInTheDocument();
      expect(screen.queryByText("Appart Tunis")).not.toBeInTheDocument();
    });

    // Efface l'input et re-recherche : tous les biens reviennent
    await user.clear(addressInput());
    await user.click(screen.getByRole("button", { name: /Rechercher/i }));
    await waitFor(() => {
      expect(screen.getByText("Appart Tunis")).toBeInTheDocument();
      expect(screen.getByText("Villa Sfax")).toBeInTheDocument();
    });
  });
});