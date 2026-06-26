# Tests frontend (Tuniloc-frontend)

Stack : **Vitest** + **React Testing Library** + **MSW** + **Playwright**.

## Lancer les tests en local

```bash
npm test                # vitest run (unique, unitaires + intégration)
npm run test:watch      # mode watch
npm run test:coverage   # run + couverture (rapport ./coverage)
npm run test:e2e        # Playwright contre `vite preview` (API mockée par page.route)
npm run test:install-playwright  # installe le navigateur Chromium la 1re fois
```

## Organisation des fichiers

```
src/tests/
├── setup.js                  # setup global : jest-dom, MSW lifecycle, mocks Leaflet/WebGL, stubEnv
├── testUtils.jsx             # renderWithProviders (Auth/Theme/Language/MemoryRouter), seedUser
├── mocks/
│   ├── factories.js          # builders : buildUser, buildProperty, buildReview, buildReservation…
│   ├── handlers.js           # handlers MSW (auth, services, reviews, reservations…)
│   └── server.js             # setupServer (mode node)
├── common/
│   ├── http.test.js          # helpers API (token, authHeaders, isAuthenticated…) — logique pure
│   └── RequireAuth.test.jsx  # garde-fou de route protégée (loading/no-user/role)
├── reservations/
│   ├── reservationHelpers.test.js  # calculs & formatters — logique pure
│   ├── useReservations.test.js     # hook (renderHook) : create/cancel/pagination
│   └── BookingForm.test.jsx        # flux réservation (ticket + succès, validation guest)
├── authentication/
│   ├── signin.test.jsx             # login (validation, redirection rôle, 401/422, remember)
│   ├── signup.test.jsx            # inscription (force mdp, validation, 422)
│   ├── forgotpassword.test.jsx   # mot de passe oublié (validation + succès)
│   └── resetpassword.test.jsx    # reset (token manquant + succès)
└── pages/
    ├── AllHomes.test.jsx         # liste biens (skeletons, filtre adresse, état vide)
    └── HomeDetails.test.jsx      # détail (fetch, 404, reviews, formulaire d'avis auth)

e2e/smoke.spec.js            # 2 parcours E2E (mock réseau via page.route)
playwright.config.js
vitest.config.js
```

## Conventions

- **Factories** : utilise `buildUser`, `buildProperty`, `buildReview`, `buildReservation` pour des
  données cohérentes avec le contrat API (`factories.js`). N'importe pas des routes/props inventées.
- **MSW** : handlers centralisés dans `mocks/handlers.js`. Pour des données tests, assigner
  `globalThis.__TEST_SERVICES__` / `globalThis.__TEST_REVIEWS__` avant le rendu.
- **Providers** : tout composant utilisant `@toast`, `useAuth`, `useLanguage` ou `useTheme` est monté
  via `renderWithProviders` / `AllProviders` (MemoryRouter inclus).
- **Isolation** : `localStorage` est nettoyé avant chaque test ; la mini-DB MSW (`resetDb`) aussi.

## Coverage

Definitions des seuils (vitest.config.js) : statements 50 / branches 40 / functions 45 / lines 50.
Rapport HTML dans `./coverage/index.html`.

## Pipeline GitHub Actions (`.github/workflows/frontend-tests.yml`)

| Job | Rôle | Bloquant |
|-----|------|----------|
| lint | `npm run lint` (ESLint) | **non** (`continue-on-error`) — 113 erreurs lint pré-existantes dans le code applicatif |
| test-unit | `npm run test:coverage` | oui ; upload artifact `coverage-report` |
| build | `npm run build` (Vite) | oui |
| e2e | Playwright (`vite preview`) | **non** (`continue-on-error`) ; upload `playwright-report` + screenshots/vidéos |

Le job E2E est volontairement non bloquant (coût CI élevé). Les artifacts (coverage + traces
Playwright) sont conservés 14 jours.

## Zones fragiles signalées (sans refactor)

- `AllHomes.handleReset` appelle `navigate(window.location.pathname)` → la navigation ne fonctionne
  pas sous `MemoryRouter` (test adapté : re-recherche vide au lieu du bouton “Effacer”).
- `SignIn` ne stocke pas `expires_at` → la logique d'expiration de `Auth.jsx` est inactive.
- Appels API dispersés (`fetch` vs `axios`), toast `react-aria` UNSTABLE couplé à `LanguageProvider`.
- `useReservations` lit `data.meta` non fourni par `paginate()` brut → pagination non rempliesans ResourceCollection.