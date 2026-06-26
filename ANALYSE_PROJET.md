# Analyse du projet Tuniloc (Phase 1)

Réalisé par inspection du code source réel (`Tuniloc-frontend/`, `Tuniloc-Backend/`).
Aucune hypothèse : toutes les routes, props et formats ci-dessous proviennent du code existant.

---

## 1. Architecture générale

```
┌─────────────────┐   fetch / axios    ┌──────────────────┐
│  React (Vite)   │ ─────────────────► │  Laravel + API   │
│  Vercel         │   Sanctum Bearer   │  Render          │
│  v19            │ ◄───────────────── │  MySQL (Railway) │
└─────────────────┘                     └──────────────────┘
```

- **Frontend** : React 19 + Vite 7, React Router 7 (`createBrowserRouter` dans `src/main.jsx`).
  - `src/App.jsx` est un **stub obsolète** (le vrai routeur est `src/main.jsx`).
- **Backend** : Laravel + Sanctum (tokens personnels), routes découpées dans `routes/api/*.php`.
- **Toast** : `react-aria-components` (UMD `UNSTABLE_Toast*`) aliasé via `@toast` → `src/components/common/toast/index.jsx`.

---

## 2. Frontend — points clés

### 2.1 Routing & layouts
- `createBrowserRouter` (main.jsx). Routeurs protégés par `RequireAuth` (`role` prop).
- 3 espaces protégés : `/client/*`, `/partner/*`, `/admin/*` + pages publiques (`/`, `/homes`, `/service/:id`, `/auth/*`).
- `LoginPage` = layout simple avec `Outlet` + effet `Silk_effect` (WebGL, `@react-three/fiber`).

### 2.2 État & API
- **Aucun store global** (pas de Redux/Zustand). `AuthContext` (`Auth.jsx`) est le seul vrai context.
- Appels API **directs** depuis les composants, sans service centralisé :
  - `fetch` natif dans : `SignIn`, `SignUp`, `AllHomes`, `HomeDetails`, `useReservations`, `Auth.jsx`.
  - `axios` dans : `ForgotPassword`, `ResetPassword`.
  - Helper `src/components/common/http.jsx` exporte `apiUrl`, `fileUrl`, `token()`, `authHeaders()`, `isAuthenticated()`, `getUser()`.
  - ⚠️ Incohérence `fetch` vs `axios` et headers reconstruits manuellement partout.

### 2.3 Authentification (Sanctum côté front)
- `POST /api/authenticate` → 200 `{ status: true, token, expires_at, user:{id,name,email,role,avatar,profileImage,profileImageUrl} }`.
  - `SignIn` stocke dans `localStorage["userInfo"]` un objet **sans `expires_at`** (à signaler car `Auth.jsx` teste `expires_at`).
- `Auth.jsx` valide le token au montage via `GET /api/user` (401/403 → déconnexion, 5xx/réseau → session conservée).
- `RequireAuth.jsx` : `loading` → spinner, `!user` → `/auth/signin`, mauvais rôle → page d'accueil du rôle.
- Déconnexion : `logout()` wipe localStorage + setUser(null).

### 2.4 Composants/pages prioritaires à tester
| Zone | Fichier | Intérêt |
|------|---------|---------|
| Login | `SignIn/signin.jsx` | validation, appels API, redirections par rôle, erreurs 4xx |
| Register | `SignUp/signup.jsx` | force du mot de passe, validation, erreurs Laravel `errors` |
| Forgot/Reset password | `ForgotPassword`, `ResetPassword` | validation, états succès/erreur, 429/400 |
| Listing recherche | `PageHome/AllHomes.jsx` | filtres (adresse/type/price), états vide/chargement, URL params |
| Détails | `PageHome/HomeDetails.jsx` | fetch détail, reviews, soumission avis (auth), lightbox |
| Réservation | `reservations/BookingForm.jsx` | calcul prix, validation guest, ticket + success modal |
| Hook réservations | `reservations/useReservations.js` | `renderHook`, list/create/cancel, pagination `data.meta` |
| Utils | `reservations/reservationHelpers.js` | logique pure (calculateTotal, calculateNights, canCancel) — idéal unit tests |
| Protection route | `common/RequireAuth.jsx` | redirections loading/no-user/role |
| API helpers | `common/http.jsx` | `token()`, `authHeaders()`, `isAuthenticated()` — logique pure |

---

## 3. Backend — points clés (pour mocker fidèlement)

### 3.1 Réponse standard (`App\Traits\ApiResponse`)
- Succès : `{ status: true, message, data }` (200).
- Erreur : `{ status: false, message, errors? }`.

### 3.2 Exceptions importantes (à reproduire dans MSW)
- `POST /api/authenticate` :
  - 422 → `{ status:'error'` (string !), `errors:{email:..,password:..} }`.
  - 401 → `{ status:'error', message:'Invalid credentials' }`.
  - 200 → `{ status:true, token, expires_at, user:{...} }`.
- `POST /api/signup` : 201 `{ status:'success', ... }`, 422 `{ errors }`.
- `POST /api/forgot-password` : `{ status:'success' }`, 429 throttle, 422 `{ errors }`.
- `POST /api/reset-password` : `{ status:'success' }`, 400 `{ message }`, 429, 422.
- `GET /api/get-services` : **retourne un tableau brut** (pas de wrapper). `AllHomes` gère `Array.isArray(data) ? data : data.data || []`.
- `GET /api/service-detail/{id}` : `{ status:true, data:service }` ou 404 `{ status:false, message }`.
- `GET /api/services/{service}/reviews` : `{ reviews:{ data:[...] } }` ou `{ data:[...] }` (le front gère les deux).
- `POST /api/reservations` (StoreReservationRequest) :
  - 422 validation Laravel `{ status:false, message, errors:{...} }`.
  - 409 conflit de dates.
  - 201 `{ status:true, message, data:reservation }`.
  - Règles : `service_id` required exists, `booking_type` in[daily,monthly], `start_date` after:today, `end_date` required_if daily (after:start_date), `duration_months` required_if monthly (1-24).
- Pagination : via `successResponse($query->paginate(10))` → `{ status:true, message, data:{ data:[...], current_page, last_page, ... } }`.
  - ⚠️ `useReservations.js` lit `data.meta` (format ResourceCollection) qui **n'existe pas** avec `paginate()` brut → la pagination front ne se remplit pas. Pour les tests on mockera avec `meta` pour coller à l'attente du front.

### 3.3 Routes pertinentes
- Publiques : `get-services`, `latestServices`, `service-detail/{id}`, `amenities`, `services/{service}/reviews`, `reservations` (POST, publique + throttle), `contact`, `testimonials`.
- Auth : `authenticate`, `signup`, `forgot-password`, `reset-password`, `auth/google`, `auth/facebook`, `auth/verify-set-password-token`, `auth/set-password`.
- Client auth : `user`, `my-reservations`, `reservations` (GET), `reservations/{id}` (GET), `reservations/{id}/cancel` (PATCH), `favorites`, `reviews` (POST), `client/partner-request`.

---

## 4. Docker & déploiement
- `docker-compose.yml` / `docker-compose.dev.yml` à la racine ; `Dockerfile` + `Dockerfile.dev` + `nginx.conf` côté front.
- Variables d'env front : `VITE_API_URL`, `VITE_FILE_URL`, `VITE_ENABLE_REVIEWS`, `VITE_FACEBOOK_APP_ID`.
- Scripts npm : `dev`, `build`, `lint` (eslint), `preview`. **Aucun script `test`**.

---

## 5. Points d'attention pour les tests

1. **Pas de couche service** : chaque composant appelle `fetch`/`axios` directement. MSW interceptera les URL réelles (base `VITE_API_URL`, défaut `http://127.0.0.1:8000/api/`). On figera `VITE_API_URL` dans les tests via `vi.stubEnv`.
2. **Toast `react-aria` (UNSTABLE)** + `LanguageProvider`/`ThemeProvider` : les composants `@toast` importent `useLanguage`. Tout test composant utilisant `toast` devra être monté dans un `LanguageProvider` (et idéalement `AuthProvider`). Un wrapper de test centralisé s'impose.
3. **Effets WebGL** (`@react-three/fiber` via `Silk_effect` dans `LoginPage`) : à éviter/ neutraliser — mock ou exclusion du rendu 3D dans les tests (`vi.mock('../effects/silk_effect')`).
4. **Leaflet** (`MapView`, `PropertyMap`) : utilise `window`/DOM lourd ; on mockera ces composants de carte pour les tests d'`AllHomes`/`HomeDetails`.
5. **LocalStorage** : tests doivent isoler `localStorage` (clear avant chaque test) car `http.jsx`/`Auth.jsx` y lisent `userInfo`.
6. **`dangerouslySetInnerHTML`** dans `HomeDetails` (`full_description`) : ne pas tester le HTML mais le rendu présent.
7. **Incohérences API** :
   - `status: true` (booléen) vs `status: 'error'`/`'success'` (string) selon endpoints — MSW doit respecter chaque cas.
   - `expires_at` non stocké par `SignIn` mais testé par `Auth.jsx` (code mort) — à signaler comme fragilité.
8. **Couverture cible** : logique pure (`reservationHelpers`, `http`) à ~100% ; composants ~ cibles modérées ; E2E réduit.

---

## 6. Zones difficiles à tester + suggestions de refactor minimal

| Problème | Localisation | Suggestion |
|----------|--------------|------------|
| Appels API dispersés (fetch/axios mélangés) | tous composants | Créer `src/services/api.js` factorisant `request()` + intercepteurs (token, 401→logout). Tests = un seul point à mocker (MSW suffit déjà). |
| `expires_at` non persisté par SignIn | `signin.jsx` | Ajouter `expires_at: result.expires_at` au `userData` stocké (corrige le code-mort de `Auth.jsx` et fiabilise l'expiration). |
| Toast couplé à `LanguageProvider` | `toast/index.jsx` | Acceptable ; fournir un `TestProviders` unifié dans `src/tests/utils`. |
| `main.jsx` configure le router au module root | tests routing | Préférer `renderWithRouter` helper (MemoryRouter) plutôt que `createBrowserRouter`. |

Le résumé ci-dessus est validé par lecture du code réel. En attente de validation rapide avant Phase 2.