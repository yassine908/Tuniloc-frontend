import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Signup from "../../components/authentication/SignUp/signup";
import { AllProviders } from "../testUtils";

function renderSignup() {
  return render(
    <AllProviders initialEntries={["/auth/signup"]}>
      <Routes>
        <Route path="/auth/signup" element={<Signup />} />
        <Route path="/auth/signin" element={<div data-testid="signin-dest">signin</div>} />
      </Routes>
    </AllProviders>
  );
}

const strongPw = "Password123";

describe("SignUp — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("affiche le formulaire et l'indicateur de force du mot de passe", async () => {
    const user = userEvent.setup();
    renderSignup();
    expect(screen.getByRole("heading", { name: /Créer un compte/i })).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/Minimum 8 caractères/i), strongPw);
    // Les exigences valides deviennent visibles (icône check-circle)
    expect(screen.getByText("1 chiffre")).toBeInTheDocument();
    expect(screen.getByText("1 lettre majuscule")).toBeInTheDocument();
  });

  it("bloque la soumission si les mots de passe ne correspondent pas", async () => {
    const user = userEvent.setup();
    renderSignup();
    await user.type(screen.getByPlaceholderText(/Prénom et nom/i), "Test User");
    await user.type(screen.getByPlaceholderText(/vous@exemple.com/i), "new@example.com");
    await user.type(screen.getByPlaceholderText(/Minimum 8 caractères/i), strongPw);
    await user.type(screen.getByPlaceholderText(/Répétez votre mot de passe/i), "Different123");
    await user.click(screen.getByRole("button", { name: /Créer mon compte/i }));
    //reste sur la page inscription
    expect(screen.getByRole("heading", { name: /Créer un compte/i })).toBeInTheDocument();
  });

  it("crée un compte avec succès et redirige vers /auth/signin", async () => {
    const user = userEvent.setup();
    renderSignup();
    await user.type(screen.getByPlaceholderText(/Prénom et nom/i), "Test User");
    await user.type(screen.getByPlaceholderText(/vous@exemple.com/i), "new@example.com");
    await user.type(screen.getByPlaceholderText(/Minimum 8 caractères/i), strongPw);
    await user.type(screen.getByPlaceholderText(/Répétez votre mot de passe/i), strongPw);
    await user.click(screen.getByRole("button", { name: /Créer mon compte/i }));
    await waitFor(() => {
      expect(screen.getByTestId("signin-dest")).toBeInTheDocument();
    });
  });

  it("gère l'erreur 422 email déjà utilisé (reste sur la page)", async () => {
    const user = userEvent.setup();
    renderSignup();
    await user.type(screen.getByPlaceholderText(/Prénom et nom/i), "Test User");
    await user.type(screen.getByPlaceholderText(/vous@exemple.com/i), "existing@example.com");
    await user.type(screen.getByPlaceholderText(/Minimum 8 caractères/i), strongPw);
    await user.type(screen.getByPlaceholderText(/Répétez votre mot de passe/i), strongPw);
    await user.click(screen.getByRole("button", { name: /Créer mon compte/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Créer mon compte/i })).toBeEnabled();
    });
    expect(screen.queryByTestId("signin-dest")).not.toBeInTheDocument();
  });
});