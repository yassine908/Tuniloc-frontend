import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ForgotPassword from "../../components/authentication/ForgotPassword/ForgotPassword";
import { AllProviders } from "../testUtils";

function renderForgot() {
  return render(
    <AllProviders initialEntries={["/auth/forgot-password"]}>
      <Routes>
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
      </Routes>
    </AllProviders>
  );
}

describe("ForgotPassword — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("bloque la soumission avec un email invalide (regex front)", async () => {
    const user = userEvent.setup();
    renderForgot();
    await user.type(screen.getByPlaceholderText(/you@example.com/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: /Send reset link/i }));
    expect(screen.queryByText(/Email sent!/i)).not.toBeInTheDocument();
  });

  it("affiche l'état de succès après envoi (200)", async () => {
    const user = userEvent.setup();
    renderForgot();
    await user.type(screen.getByPlaceholderText(/you@example.com/i), "user@example.com");
    await user.click(screen.getByRole("button", { name: /Send reset link/i }));
    await waitFor(() => {
      expect(screen.getByText(/Email sent!/i)).toBeInTheDocument();
    });
  });
});