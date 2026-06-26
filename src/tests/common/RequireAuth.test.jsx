import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import RequireAuth from "../../components/common/RequireAuth";
import { AuthProvider } from "../../components/authentication/Auth";
import { ThemeProvider } from "../../components/common/DarkMode/ThemeContext";
import { LanguageProvider } from "../../components/common/Language/LanguageContext";
import { seedUser } from "../testUtils";

function mountWithAuth(ui, initialEntries = ["/protected"]) {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/protected" element={ui} />
              <Route path="/auth/signin" element={<div data-testid="signin-page">signin</div>} />
              <Route path="/admin/adminhomepage" element={<div>admin-home</div>} />
              <Route path="/client/clienthomepage" element={<div>client-home</div>} />
              <Route path="/partner/partnerhomepage" element={<div>partner-home</div>} />
            </Routes>
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

// Permet de court-circuiter l'init réseau de AuthProvider en injectant un user
// avant le montage (AuthProvider relit localStorage["userInfo"] au mount).
function Protected() {
  return (
    <RequireAuth role="client">
      <div data-testid="protected-content">CONTENU PROTÉGÉ</div>
    </RequireAuth>
  );
}

describe("RequireAuth", () => {
  it("redirige vers /auth/signin si l'utilisateur n'est pas connecté", async () => {
    localStorage.removeItem("userInfo");
    const { findByTestId } = mountWithAuth(<Protected />);
    expect(await findByTestId("signin-page")).toBeInTheDocument();
  });

  it("affiche le contenu protégé quand l'utilisateur a le bon rôle", async () => {
    seedUser({ token: "client-token", role: "client" });
    const { findByTestId } = mountWithAuth(<Protected />);
    expect(await findByTestId("protected-content")).toBeInTheDocument();
  });

  it("redirige vers la page d'accueil du rôle quand le rôle ne correspond pas", async () => {
    seedUser({ token: "admin-token", role: "admin" });
    const { findByText } = mountWithAuth(<Protected />);
    expect(await findByText("admin-home")).toBeInTheDocument();
  });

  it("déconnecte automatiquement si expires_at est dans le passé", async () => {
    seedUser({ token: "expired-token", role: "client", expires_at: "2020-01-01T00:00:00.000Z" });
    const { findByTestId } = mountWithAuth(<Protected />);
    expect(await findByTestId("signin-page")).toBeInTheDocument();
  });
});