# AUDIT FRONTEND — Permissions backend vs appels API

> Audit en **LECTURE SEUL** — aucun fichier source n'a été modifié.
> Réalisé contre l'état courant du repo `Tuniloc-frontend` (React 19 + Vite + React Router 7).
> Référence backend : `docs/roles-permissions-avant-apres.md` (changements de permissions par rôle).

---

## RÉSUMÉ EXÉCUTIF

| Zone | Fichiers à modifier | Appels API à migrer | Boutons à retirer | Boutons à rediriger | Temps estimé |
|---|---|---|---|---|---|
| Auth (transverse) | **1** (`authentication/Auth.jsx`) | 1 (validation token par rôle) | 0 | 0 | ~2 h *(+ coordination backend Admin GET profil)* |
| Partner — Profil | **1** (`common/DashboardsSettings/SettingsPage.jsx`) | 4 → nouvelles routes `partner/profile*` | 0 | 0 *(boutons "Paramètres" à conserver)* | ~3-4 h |
| Admin — Profil | idem `SettingsPage.jsx` | 2 à corriger +gestion cas sans route GET backend | 0 | 0 | ~2 h *(bloqué par gap backend)* |
| Partner — autres écrans | **0** | 0 *(déjà migré)* | 0 | 0 | 0 |
| Admin — autres écrans | **0** | 0 | 0 | 0 | 0 |
| Client | **0** | 0 | 0 | 0 | 0 |
| Nettoyage (dead code) | 2 fichiers à supprimer (optionnel) | — | — | — | ~30 min |
| **TOTAL** | **2 fichiers fonctionnels** | **7 appels** | **0** | **0** | **~1 journée** |

### Verdict en 3 lignes
1. **BLOCAGE CRITIQUE transverse** : `Auth.jsx` traite un `403` sur `GET user` comme un token invalide → **logout automatique de TOUS les Partner et Admin au chargement de l'app**, avant même d'atteindre leur dashboard.
2. **Aucune migration Partner n'est nécessaire dans `partnerInterface/`** : seul l'écran **Paramètres** partagé (`SettingsPage.jsx`) doit migrer ses 4 appels profil vers `partner/profile*`. Les routes `partner/request-cancellation` et `partner/cancellation-status` sont **déjà câblées** dans `PartnerDashboard.jsx`.
3. **Côté Client, RIEN ne casse** : toutes les routes désormais interdites au Partner/Admin (`favorites`, `my-reservations`, `my-messages`, `client/partner-request`, `reviews`, etc.) ne sont joignables que par le rôle Client (garde `RequireAuth role="client"`), qui reste autorisé.

---

## PARTIE A — Cartographie des appels API par rôle

### A1. Tous les appels API localisés

Helpers centralisés dans `src/components/common/http.jsx` : `httpGet / httpPost / httpPatch / httpDelete / httpPut / httpPostFormData / httpExternal*`. `SettingsPage.jsx` est le **seul** composant à utiliser `axios` directement (hors helpers).

| Dossier / Fichier | Composant / Page | Endpoint | Méthode | Rôle(s) qui y accèdent (routing) | Statut vs nouvelles permissions |
|---|---|---|---|---|---|
| **authentication/Auth.jsx:14** | `AuthProvider` (transverse, au montage) | `user` | GET | **admin, partner, client** (tous) | ⛔ 403 pour Partner & Admin → **logout** |
| **authentication/SignIn/signin.jsx:39** | `Signin` | `authenticate` | POST | public | inchangé |
| **authentication/SignUp/signup.jsx:86** | `Signup` | `signup` | POST | public | inchangé |
| **authentication/SetPassword/SetPassword.jsx** | `SetPassword` | `auth/verify-set-password-token`, `auth/set-password` | GET/POST | public | inchangé |
| **authentication/ForgotPassword/…** (idem) | `ForgotPassword / ResetPassword` | `auth/*` | POST | public | inchangé |
| **authentication/GoogleCallback / FacebookCallback** | OAuth callbacks | `auth/google` / `auth/facebook` | GET | public | inchangé |
| clientInterface/GuestAccountBanner.jsx:33 | `GuestAccountBanner` | `auth/resend-set-password` | POST | client | inchangé |
| clientInterface/Favoris/ClientFavoris.jsx:19,32 | `ClientFavoris` | `favorites`, `favorites/{id}` | GET/DELETE | client | inchangé pour Client |
| clientInterface/ListeServices/ClientListingsPage.jsx:99,147,150 | `ClientListingsPage` (accueil client) | `get-services`, `favorites`, `favorites/{id}` | GET/POST/DELETE | client | inchangé pour Client |
| clientInterface/ListeServices/ServiceDetails.jsx:339,354 | `ClientdetailsPage` | `service-detail/{id}`, `my-reservations?service_id=` | GET | client | inchangé pour Client |
| clientInterface/Reservations/ClientReservations.jsx (via useReservations) | `ClientReservations` | `my-reservations`, `reservations/{id}/cancel` | GET/PATCH | client | inchangé pour Client |
| clientInterface/Contact/ClientContacts.jsx:29,79 | `ClientMessages` | `my-messages`, `contact` | GET/POST | client | inchangé pour Client |
| clientInterface/PartnerRequest/PartnerRequestFlow.jsx:168,294,310,349 | `PartnerRequestFlow` | `client/partner-request*`, `client/partner-request/documents` | GET/POST/DELETE | client | inchangé pour Client |
| clientInterface/Dashboard/ClientDashboard.jsx:24,25 | `ClientDashboardPage` | `user/{id}/reservations`, `favorites` | GET | **⚠ composant ORPHELIN — non monté** | (voir Partie C2) |
| reservations/useReservations.js:23,47,59,85,98,122 | hook `useReservations` | `reservations`, `my-reservations`, `reservations` (POST), `reservations/{id}/cancel`, `partner/reservations`, `partner/reservations/{id}/status` | GET/POST/PATCH | exposé à tous mais méthode `partner*` inutilisée côté client | Partner = OK ; rester sur `partnerFetchReservations`/`partnerUpdateStatus` |
| reservations/BookingForm.jsx (via useReservations) | `BookingForm` | `reservations` (POST) | POST | public + client | inchangé (flux invité inchangé) |
| reviews/useReviews.js:30,108,152 | hook `useReviews` | `services/{id}/reviews` (GET public), `reviews/can-review/{id}` (GET), `reviews` (POST) | GET/POST | montages : `HomeDetails` (public) + `ClientdetailsPage` (client) | inchangé pour Client/Public ; non monté côté Partner/Admin |
| PagesAccueil/PageHome/HomeDetails.jsx:363,379,393,408 | `HomeDetails` (fiche publique) | `service-detail/{id}`, `reviews`, etc. | GET/POST | public/client | inchangé |
| PagesAccueil/* | Home, AllHomes, Testimonials, LatestService, Partnership, Contact, Terms… | `get-services`, `latestServices`, `testimonials`, `partners-public`, `contact`, etc. | GET | public | inchangé |
| **common/DashboardsSettings/SettingsPage.jsx:86** | `SettingsPage` (monté pour **client + partner + admin**) | `user` | GET | **client, partner, admin** | ⛔ 403 Partner & Admin |
| **common/DashboardsSettings/SettingsPage.jsx:142,163** | `SettingsPage` (avatar) | `profile-image` | POST | client, partner, admin | ⛔ 403 Partner & Admin (fallback 404/405 ne couvre pas le 403) |
| **common/DashboardsSettings/SettingsPage.jsx:174,298** | `SettingsPage` (submit / fallback avatar) | `update-profile`, `admin/update-profile` | POST | client, partner, admin | ⛔ `update-profile` 403 Partner & Admin ; `admin/update-profile` supposé OK Admin mais **jamais atteint** (levée sur 403 du 1er endpoint) |
| common/notifications/NotificationBell.jsx | `NotificationBell` | `notifications/*` | GET/POST/DELETE | tous | non listé dans les changements → inchangé |
| common/Services/SuggestedProperties.jsx:436 | suggestions | `suggestions/{id}` | GET | public | inchangé |
| common/Amenities/AmenitiesSelector.jsx:49 | `AmenitiesSelector` | `amenities` | GET | tous (Create/Edit) | inchangé |
| common/cloudinary.jsx:115 | `signedUpload` | `temp-images` | POST | tous | inchangé |
| common/ShareService/ServiceSharePanel.jsx:73 | `ServiceSharePanel` | `services/{id}/share` | POST | public | inchangé |
| **partnerInterface/Dashboard/PartnerDashboard.jsx:611,612,633,659** | `PartnerDashboard` | `services`, `partner/reservations`, `partner/cancellation-status`, `partner/request-cancellation` | GET/POST | partner | ✅ **déjà migré** sur les nouvelles routes cancellation — **rien à faire** |
| **partnerInterface/ListeServices/PartnerListings.jsx:490,508** | `PartnerListings` | `services`, `services/{id}` | GET/DELETE | partner | inchangé (gestion Service Partner = inchangée) |
| **partnerInterface/ListeReservations/PartnerReservations.jsx:78,132** | `PartnerReservations` | `partner/reservations`, `partner/reservations/{id}/status` | GET/PATCH | partner | inchangé |
| adminInterface/Dashboard/dashboard.jsx:218-223 | `AdminDashboard` | `services`, `getClients`, `getPartners`, `admin/partner-requests`, `admin/contact-messages`, `admin/reservations` | GET | admin | inchangé (toutes routes admin/* et publiques) |
| adminInterface/Dashboard/AdminSchedule.jsx:168,219 | `AdminSchedule` | `admin/reservations` | GET | admin | inchangé |
| adminInterface/ListeServices/Listingstable.jsx:537,538,563 | `ListingsTable` | `services`, `admin/reservations`, `services/{id}` | GET/DELETE | admin | inchangé |
| adminInterface/Add&UpdateService/{Create,Edit}.jsx | `Create / Edit` | `services`, `services/{id}`, `services/{id}/main-image` | POST/PUT/POST FormData | admin + partner | inchangé |
| adminInterface/ListeClients/ClientsListe.jsx:63,95,141 | `ClientList` | `getClients`, `users/{id}` | GET/DELETE | admin | inchangé |
| adminInterface/ListePartners/PartnersListe.jsx:63,95,141 | `PartnerList` | `getPartners`, `users/{id}` | GET/DELETE | admin | inchangé |
| adminInterface/ListePartnersRequests/ListPartnerRequest.jsx:77,89,145,199,247,297,334 | `ListePartnerRequest` | `admin/partner-requests*` | GET/POST/DELETE | admin | inchangé |
| adminInterface/ListeReviews/ReviewsManagement.jsx:81 | `ReviewsManagement` | `admin/reviews/{id}/status` | PATCH | admin | inchangé |
| adminInterface/Amenities/AmenitiesAdmin.jsx | `AmenitiesAdmin` | `amenities*` | GET/POST/PUT/DELETE | admin | inchangé |
| adminInterface/ListeContact/ContactTable.jsx | `AdminContactMessages` | `admin/contact-messages*` | GET | admin | inchangé |

### A2. Appels qui vont désormais échouer (403) — liste priorisée

| # | Fichier | Endpoint cassé | Rôle impacté | Route React Router où monté | Gravité |
|---|---|---|---|---|---|
| 1 | `authentication/Auth.jsx:14` | `GET user` (validation token au démarrage) | **partner + admin** | `AuthProvider` (transverse, AVANT RequireAuth) | **🔴 CRITIQUE — blocage total** : tout Partner/Admin se fait déconnecter au chargement. `Auth.jsx:18` traite `403` comme `invalid → logout`. Aucun écran Partner/Admin n'est accessible. |
| 2 | `common/DashboardsSettings/SettingsPage.jsx:86` | `GET user` (chargement profil) | partner + admin | `/partner/settings`, `/admin/settings` (+ `/client/settings` OK) | **🔴 CRITIQUE** : formulaire profil vide pour Partner/Admin (silencieux, pas d'alerte car 403≠401). |
| 3 | `common/DashboardsSettings/SettingsPage.jsx:142,163` | `POST profile-image` (upload avatar) | partner + admin | idem | **🔴 CRITIQUE** : upload avatar jeté en erreur. Le fallback `update-profile`/`admin/update-profile` ne se déclenche **que sur 404/405** (`SettingsPage.jsx:165,184`), jamais sur 403 → `throw`. |
| 4 | `common/DashboardsSettings/SettingsPage.jsx:298,302` | `POST update-profile` (submit) | partner + admin | idem | **🔴 CRITIQUE** : boucle `endpoints = ['update-profile', 'admin/update-profile']`. `update-profile` renvoie 403 → pas dans `[404,405]` → `throw` immédiat (ligne 308-310). L'endpoint `admin/update-profile` (OK pour Admin) n'est **jamais atteint**. |
| 5 | `clientInterface/Dashboard/ClientDashboard.jsx:24` | `GET user/{id}/reservations` | — | **non monté** (composant orphelin) | **Mineur — dead code**. À supprimer (voir C2). |

> Note : `GET user/{id}/reservations` (point 5) n'est **pas** dans la liste backend des routes interdites (les interdites sont `my-reservations`). Mais le composant est orphelin de toute façon.

### A3. Appels Partner à migrer vers les nouvelles routes dédiées

Tous localisés dans le **même** fichier partagé `common/DashboardsSettings/SettingsPage.jsx` (monté à `/partner/settings`) — aucun appel profil direct dans `partnerInterface/`.

| Fichier | Ligne | Ancien endpoint | ➜ Nouveau endpoint Partner | Méthode |
|---|---|---|---|---|
| `SettingsPage.jsx` | 86 | `GET user` | `GET partner/profile` | GET |
| `SettingsPage.jsx` | 142,163 | `POST profile-image` | `POST partner/profile/image` | POST |
| `SettingsPage.jsx` | 298,302 | `POST update-profile` | `POST partner/profile` | POST |
| `SettingsPage.jsx` | (DELETE profil image) | `DELETE profile-image` | `DELETE partner/profile/image` | DELETE *(non appelé aujourd'hui, à prévoir)* |

⚠ Distinction clé (a) vs (b) :
- **(b) Appel légitime à migrer** : les 4 appels ci-dessus depuis `SettingsPage` quand l'utilisateur est Partner. Le composant est **légitimement** atteignable par Partner (sidebar "Paramètres"), il faut juste pointer vers les nouvelles routes.
- **(a) Appel par erreur depuis une interface non autorisée** : **AUCUN**. Aucun composant de `partnerInterface/` ni d'`adminInterface/` n'appelle directement `favorites`, `my-reservations`, `my-messages`, `reviews`, `client/partner-request`, etc. Le hook `useReservations` expose bien `my-reservations`/`cancel` (interdits Partner/Admin) et `partner/reservations*` (OK) — mais `PartnerReservations.jsx` **ignore** les méthodes interdites et n'utilise que `partner/reservations` + `partner/reservations/{id}/status` (directement, sans le hook). Pas de fuite de rôle.

---

## PARTIE B — Cartographie de la navigation (sidebar/menus) par rôle

### B1. Composants de navigation localisés

| Rôle | Layout | Sidebar | Navbar |
|---|---|---|---|
| Client | `clientInterface/ClientLayout.jsx` | `clientInterface/SideBar/ClientSidebar.jsx` | `clientInterface/Navbar/ClientNavbar.jsx` |
| Partner | `partnerInterface/LayoutPartner.jsx` | `partnerInterface/Sidebar/PartnerSidebar.jsx` | `partnerInterface/Navbar/PartnerNavbar.jsx` |
| Admin | `adminInterface/adminLayout.jsx` | `adminInterface/Sidebar/sidebar.jsx` | `adminInterface/Navbar/AdminNavbar.jsx` |

Aucun composant de navigation partagé avec conditions de rôle — chaque Layout硅胶 distinct.
Gardes : `main.jsx` monte chaque Layout sous `<RequireAuth role="X">`. Strict match `user.role !== role` (`RequireAuth.jsx:52`) → un Partner ne peut pas entrer dans `/client/*` ni `/admin/*` (redirigé vers sa homepage).

### B2. Sidebar PARTNER (actuelle) — `PartnerSidebar.jsx`

| Libellé | Route React | Appel(s) API de la page | Reste valide ? |
|---|---|---|---|
| Tableau de bord | `/partner/partnerhomepage` | `GET services`, `GET partner/reservations`, `GET partner/cancellation-status`, `POST partner/request-cancellation` | ✅ valide |
| Mes propriétés | `/partner/properties` | `GET services`, `DELETE services/{id}` | ✅ valide |
| Ajouter un bien | `/partner/listings/create` | `POST services`, `POST services/{id}/main-image`, `POST temp-images` | ✅ valide |
| Réservations | `/partner/reservations` | `GET partner/reservations`, `PATCH partner/reservations/{id}/status` | ✅ valid |
| Paramètres | `/partner/settings` | `GET user`, `POST profile-image`, `POST update-profile` | ⛔ **B cassé** → à **rediriger** vers nouvelles routes `partner/profile*` |
| *(profile dropdown Navbar)* : Paramètres | `/partner/settings` | idem | ⛔ même cas |

*Accès Navbars additionnels : `PartnerNavbar.jsx` dropdown "Mes Propriétés / Réservations / Paramètres" + bouton "Ajouter" + menu mobile — tous restent valides sauf "Paramètres" (idem ci-dessus).*

### B3. Sidebar ADMIN (actuelle) — `sidebar.jsx`

| Libellé | Route React | Appel(s) API de la page | Reste valide ? |
|---|---|---|---|
| Tableau de bord | `/admin/adminhomepage` | `GET services`, `getClients`, `getPartners`, `admin/partner-requests`, `admin/contact-messages`, `admin/reservations` | ✅ valide |
| Planning | `/admin/schedules` | `GET admin/reservations` | ✅ valide |
| Annonces | `/admin/listings` | `GET services`, `GET admin/reservations`, `DELETE services/{id}` | ✅ valide |
| Équipements | `/admin/amenities` | `amenities*` | ✅ valide |
| Avis | `/admin/reviews` | `PATCH admin/reviews/{id}/status` | ✅ valide |
| Clients | `/admin/clients` | `getClients`, `DELETE users/{id}` | ✅ valide |
| Partenaires | `/admin/partners` | `getPartners`, `DELETE users/{id}` | ✅ valide |
| Demandes partenaires | `/admin/partners-requests` | `admin/partner-requests*` | ✅ valide |
| Contact | `/admin/contact` | `admin/contact-messages*` | ✅ valide |
| Paramètres (bottom) | `/admin/settings` | `GET user`, `POST profile-image`, `POST update-profile`/`admin/update-profile` | ⛔ **B cassé** — voir remarque Admin ci-dessous |
| *(profile dropdown Navbar)* : Paramètres | `/admin/settings` | idem | ⛔ même cas |

### B4. Sidebar CLIENT (actuelle) — `ClientSidebar.jsx` + `ClientNavbar.jsx`

| Libellé | Route React | Appel(s) API | Reste valide ? |
|---|---|---|---|
| Hébergements | `/client/clienthomepage` | `get-services`, `favorites` | ✅ valide pour Client |
| Réservations | `/client/reservations` | `my-reservations`, `reservations/{id}/cancel` | ✅ valide pour Client |
| Favoris | `/client/favoris` | `favorites`, `favorites/{id}` | ✅ valide pour Client |
| Messages | `/client/messages` | `my-messages`, `contact` | ✅ valide pour Client |
| Paramètres | `/client/settings` | `user`, `profile-image`, `update-profile` | ✅ valide pour Client (les 403 ne ciblent QUE Partner/Admin) |
| 🚀 Devenir partenaire (promo + navbar) | `/client/partner-request` | `client/partner-request*` | ✅ valide pour Client |

> Aucun bouton Client ne dépend de routes affectées.

### B5. Boutons à retirer vs rediriger

| Rôle | Bouton | Action |
|---|---|---|
| Partner | "Paramètres" (sidebar + dropdown Navbar) | **À REDIRIGGER** (garder le bouton) : la page `SettingsPage` doit, selon le rôle, appeler `partner/profile*` au lieu de `user`/`profile-image`/`update-profile`. Aucun retrait d'entrée de menu. |
| Admin | "Paramètres" (sidebar bottom + dropdown Navbar) | **À REDIRIGGER** (garder le bouton) : `SettingsPage` doit utiliser `admin/update-profile` (supposé fonctionnel) pour le POST. ⚠ **Bloqué par gap backend** : il n'existe aucune route `GET` permettant à l'Admin de lire son propre profil (voir Partie C3). À négocier côté backend. |
| Partner / Admin | (aucun bouton pointant vers favoris/avis/mes-reservations/partner-request n'existe côté Partner/Admin) | **0 bouton à retirer**. |

**Rien à retirer complètement** : la logique backend ne supprime aucune fonctionnalité Partner/Admin existante côté UI — seul l'accès aux routes profil changes. Les fonctionnalités "favoris/avis client/partner-request" n'ont **déjà** jamais été exposées dans les sidebars Partner/Admin.

---

## PARTIE C — Routes React Router & gardes

### C1. Gardes de route (`RequireAuth`)

- Composant : `common/RequireAuth.jsx`. Logique (`RequireAuth.jsx:52`) : `if (role && user.role !== role) → Navigate vers roleRedirects[user.role]`. **Match strict** — un Partner ne peut pas accéder à `/client/*` ni `/admin/*` par URL directe (redirigé vers `/partner/partnerhomepage`). Réciproque vraie pour tous les rôles.
- ⚠ **Caveat indirect** : la validité de ces gardes dépend d'`Auth.jsx` qui, suite aux nouveaux 403 sur `GET user`, **déconnecte Partner/Admin avant que `RequireAuth` ne s'exécute** (point A2 #1). Tant que `Auth.jsx` n'est pas corrigé, les gardes sont inopérantes pour Partner/Admin (l'utilisateur n'a plus de session).
- Gardes cohérentes avec les nouvelles permissions : **oui**, à condition de corriger `Auth.jsx`.

### C2. Routes orphelines / dead code

| Fichier | Statut | Recommandation |
|---|---|---|
| `src/App.jsx` | **Dead code total** : ni importé, ni monté (`main.jsx` utilise `createBrowserRouter`). Importe même `./components/AdminNavbar` qui n'existe pas. | Supprimer (ou ignorer). N'impacte pas l'app. |
| `clientInterface/Dashboard/ClientDashboard.jsx` | **Non monté** dans le routeur (`ClientListingsPage` est utilisé à `/client/clienthomepage`). Appelle `user/{id}/reservations` + `favorites`. | Supprimer (ou brancher si on veut s'en servir). Aucun impact actuel. |
| Aucune route React pointant vers fonctionnalités interdites au Partner/Admin | Aucune route `/partner/favoris`, `/partner/reservations-client`, `/admin/favoris`, `/admin/partner-request` n'existe dans `main.jsx`. | — (rien à faire) |

### C3. Point en suspens côté backend à signaler — Admin profile

- L'Admin n'a **pas** de route `GET` pour lire son propre profil (seulement `POST`/`DELETE` pour modifier — spec point 5).
- `SettingsPage.jsx` (`fetchUserData`, ligne 86) en a besoin pour pré-remplir le formulaire (nom, email, téléphone, localisation…). Sans route GET :
  - Soit le backend expose `GET admin/profile` (à ajouter côté backend).
  - Soit le frontend se base sur les données déjà presentes in localStorage (`readStoredUser`) pour pré-remplir, sans ré-fetch serveur — dégradation acceptable, mais l'avatar/la fraîcheur ne sont pas garantis.
- À **signaler à l'équipe backend** avant de refactorer l'écran Admin settings. En attendant, l'écran Admin "Paramètres" reste cassé (lecture impossible).

---

## DÉCLENCHEUR D'IMPLÉMENTATION (prochaine tâche)

Ordre recommandé pour la tâche d'implémentation (séparée) :

1. **`authentication/Auth.jsx`** — brancher la validation token par rôle :
   - Client → `GET user` (inchangé)
   - Partner → `GET partner/profile`
   - Admin → garder la session locale (pas de GET) ou attendre `GET admin/profile` backend.
   - Ne plus traiter un 403 sur la route profil du rôle comme un logout systématique ; distinguer 401 (session invalide) de 403 (route non applicable au rôle).
2. **`common/DashboardsSettings/SettingsPage.jsx`** — rendre les endpoints profil **rôles-aware** :
   - Récupérer `role` depuis `Authcontext` et sélectionner les endpoints (`partner/profile*` vs `user*` vs `admin/update-profile`).
   - Corriger la logique de fallback : ne pas `throw` sur 403 ; au contraire, 403 doit **pousser** à l'endpoint du bon rôle.
   - Prévoir le `DELETE profile-image` → `DELETE partner/profile/image` pour Partner.
3. **(optionnel) Nettoyage** : supprimer `src/App.jsx` et `clientInterface/Dashboard/ClientDashboard.jsx`.
4. **Vérification** : `npm run lint && npm run typecheck` (si configurés) + test manuel login Partner/Admin + page Paramètres.

*Aucune modification effectuée — ce rapport est la base de validation avant implémentation.*