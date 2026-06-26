/* eslint-disable react-refresh/only-export-components */
import React from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../components/authentication/Auth";
import { ThemeProvider } from "../components/common/DarkMode/ThemeContext";
import { LanguageProvider } from "../components/common/Language/LanguageContext";
import { buildUser } from "./mocks/factories.js";

// Mocks React Router barrel pour components utilisantOutlet/Lien/Navigate
export function AllProviders({ children, initialEntries }) {
  const router = initialEntries ? (
    <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
  ) : (
    <MemoryRouter>{children}</MemoryRouter>
  );
  return (
    <AuthProvider>
      <ThemeProvider>
        <LanguageProvider>{router}</LanguageProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export function renderWithProviders(ui, options = {}) {
  const { initialEntries, user, ...rest } = options;
  if (user) seedUser(user);
  const utils = render(<AllProviders initialEntries={initialEntries}>{ui}</AllProviders>, rest);
  return utils;
}

// Génère des routes dans un MemoryRouter (utile pour tester RequireAuth / pages Outlet)
export function renderWithRoutes(element, options = {}) {
  const { initialEntries = ["/"], routes = [], user } = options;
  if (user) seedUser(user);
  return render(
    <AllProviders initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={element} />
        {routes}
      </Routes>
    </AllProviders>,
    { ...options.rest }
  );
}

// Pré-remplit localStorage["userInfo"] (format attendu par Auth.jsx & http.jsx)
export function seedUser(overrides = {}) {
  const user = buildUser(overrides);
  localStorage.setItem("userInfo", JSON.stringify(user));
  return user;
}

// Helper pour rendre un composant hors Providers (tests de logique pure / composants-ui isolés)
export { render };