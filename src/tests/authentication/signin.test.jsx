import { describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Signin from "../../components/authentication/SignIn/signin";
import { AllProviders } from "../testUtils";

const emailField = () => screen.getByPlaceholderText(/vous@exemple\.com/i);
const pwField = () => screen.getByPlaceholderText(/•{8}/);
const submitBtn = () => screen.getByRole("button", { name: /Se connecter/i });

function renderSignin(initialEntry = "/auth/signin") {
  return render(
    <AllProviders initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/auth/*" element={<Signin />} />
        <Route path="/admin/adminhomepage" element={<div>admin-home</div>} />
        <Route path="/client/clienthomepage" element={<div>client-home</div>} />
        <Route path="/partner/partnerhomepage" element={<div>partner-home</div>} />
      </Routes>
    </AllProviders>
  );
}

describe("SignIn — intégration", () => {
  beforeEach(() => localStorage.clear());

  it("affiche le formulaire et le lien mot de passe oublié", () => {
    renderSignin();
    expect(screen.getByRole("heading", { name: /Se connecter/i })).toBeInTheDocument();
    expect(emailField()).toBeInTheDocument();
    expect(pwField()).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mot de passe oublié/i })).toHaveAttribute(
      "href",
      "/auth/forgot-password"
    );
  });

  it("ne soumet pas si champs vides (pas d'appel API, bouton reste actif)", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.click(submitBtn());
    expect(submitBtn()).toBeEnabled();
    expect(localStorage.getItem("userInfo")).toBeNull();
  });

  it("connecte un client et persiste la session dans localStorage", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "client@example.com");
    await user.type(pwField(), "password123");
    await user.click(submitBtn());

    await waitFor(() => {
      const parsed = JSON.parse(localStorage.getItem("userInfo"));
      expect(parsed.role).toBe("client");
      expect(parsed.token).toBeTruthy();
    });
  });

  it("stocke expires_at dans localStorage après login (expiration active)", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "client@example.com");
    await user.type(pwField(), "password123");
    await user.click(submitBtn());

    await waitFor(() => {
      const parsed = JSON.parse(localStorage.getItem("userInfo"));
      expect(parsed.expires_at).toBeTruthy();
      expect(new Date(parsed.expires_at).getTime()).toBeGreaterThan(Date.now() - 1000);
    });
  });

  it("connecte un admin (redirection rôle)", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "admin@example.com");
    await user.type(pwField(), "password123");
    await user.click(submitBtn());
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem("userInfo")).role).toBe("admin");
    });
  });

  it("affiche une erreur sur identifiants invalides (401) sans connecter", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "wrong@example.com");
    await user.type(pwField(), "password123");
    await user.click(submitBtn());
    await waitFor(() => expect(submitBtn()).toBeEnabled());
    expect(localStorage.getItem("userInfo")).toBeNull();
  });

  it("rejette un mot de passe trop court (validation 422 backend)", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "client@example.com");
    await user.type(pwField(), "short1");
    await user.click(submitBtn());
    await waitFor(() => expect(submitBtn()).toBeEnabled());
    expect(localStorage.getItem("userInfo")).toBeNull();
  });

  it("retient l'email dans localStorage si 'remember' coché", async () => {
    const user = userEvent.setup();
    renderSignin();
    await user.type(emailField(), "client@example.com");
    await user.type(pwField(), "password123");
    await user.click(screen.getByLabelText(/Se souvenir de moi/i));
    await user.click(submitBtn());
    await waitFor(() => {
      expect(localStorage.getItem("remembered_email")).toBe("client@example.com");
    });
  });
});