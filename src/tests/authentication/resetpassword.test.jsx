import { describe, it, expect, beforeEach, vi } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ResetPassword from "../../components/authentication/ResetPassword/ResetPassword";
import { AllProviders } from "../testUtils";

function renderReset(initial = "/auth/reset-password?token=abc&email=user@example.com", routes = []) {
  return render(
    <AllProviders initialEntries={[initial]}>
      <Routes>
        <Route path="/auth/reset-password" element={<ResetPassword />} />
        <Route path="/auth/forgot-password" element={<div data-testid="forgot-dest">forgot</div>} />
        <Route path="/auth/signin" element={<div data-testid="signin-dest">signin</div>} />
        {routes}
      </Routes>
    </AllProviders>
  );
}

const strongPw = "Password123";

describe("ResetPassword — intégration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it("redirige vers /auth/forgot-password si le lien n'a pas token/email", async () => {
    renderReset("/auth/reset-password");
    await waitFor(() => {
      expect(screen.getByTestId("forgot-dest")).toBeInTheDocument();
    });
  });

  it("réinitialise le mot de passe avec succès et redirige vers /auth/signin", async () => {
    const user = userEvent.setup();
    renderReset();
    const passwordInput = screen.getByPlaceholderText(/Minimum 8 characters/i);
    const confirmInput = screen.getByPlaceholderText(/Repeat your password/i);
    await user.type(passwordInput, strongPw);
    await user.type(confirmInput, strongPw);
    await user.click(screen.getByRole("button", { name: /Reset password/i }));

    // Le composant attend 2s (setTimeout) avant de naviguer vers /auth/signin
    await waitFor(
      () => {
        expect(screen.getByTestId("signin-dest")).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  }, 15000);
});