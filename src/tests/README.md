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

![CI](https://img.shields.io/badge/CI-frontend%20tests-2ea44f)

| Job | Rôle | Bloquant |
|-----|------|----------|
| lint | `npm run lint` (ESLint) | **oui** — 0 erreur (113 erreurs pré-existantes corrigées) |
| test-unit | `npm run test:coverage` | **oui** ; upload artifact `coverage-report` |
| build | `npm run build` (Vite) | **oui** |
| e2e | Playwright (`vite preview`) | **non** (`continue-on-error`) ; upload `playwright-report` + screenshots/vidéos |

`lint`, `test-unit` et `build` sont bloquants : un échec fait passer la pipeline au rouge.
Le job E2E reste informatif (coût CI élevé) ; il doit néanmoins rester vert.
Les artifacts (coverage + traces Playwright) sont conservés 14 jours.

## Lancer les E2E en local

```bash
npm run test:install-playwright   # installe Chromium la 1re fois (avec dépendances)
npm run test:e2e                  # headless, contre `vite preview` (API mockée par page.route)
npm run test:e2e -- --ui          # mode interactif pour déboguer
```

> ⚠️ `vite build` lit `.env.production` (backend Render), pas `.env` (localhost). Le mock E2E
> intercepte `**/api/**` et matche **uniquement sur le pathname** : il reste agnostique à l'hôte
> de build, donc les tests passent quel que soit l'environnement.

## Zones fragiles corrigées

| # | Zone fragile | Statut | Détail |
|---|--------------|--------|--------|
| 1 | 113 erreurs ESLint dans le code applicatif | ✅ corrigé | `npm run lint` passe à 0 erreur ; job `lint` rendu bloquant en CI |
| 2 | `AllHomes.handleReset` cassait sous `MemoryRouter` (`navigate(window.location.pathname)`) | ✅ corrigé | remplace `navigate(...)` par `setSearchParams(new URLSearchParams())` — compatible MemoryRouter |
| 3 | `SignIn` ne stockait pas `expires_at` → logique d'expiration de `Auth.jsx` inactive | ⏳ en attente backend | `signin.jsx` stocke désormais `expires_at` (fallback 24 h) ; **TODO backend** : `/authenticate` doit renvoyer `expires_at` |
| 4 | `useReservations` lisait `data.meta` non fourni par `paginate()` brut | ✅ corrigé | gère tableau brut *et* `{ data, meta }` (paginé) — pagination remise sans `ResourceCollection` |
| 5 | Appels API dispersés (`fetch` vs `axios`) à travers le code | ✅ corrigé | tous les appels passent par le client centralisé `http.jsx` (`httpGet/Post/Patch/Delete`) |

> Le toast `react-aria` UNSTABLE couplé à `LanguageProvider` reste tel quel (couplage acceptable,
> hors périmètre de cette itération).