# TuniLoc Frontend

Frontend web de TuniLoc, une plateforme immobiliere multi-role pensee pour simplifier la recherche, la reservation et la gestion de biens entre clients, partenaires et administrateurs.

## Sommaire

- [Vue d'ensemble](#vue-densemble)
- [Features principales](#features-principales)
- [Points forts](#points-forts)
- [Stack technique](#stack-technique)
- [Installation et lancement](#installation-et-lancement)
- [Configuration](#configuration)
- [Scripts npm](#scripts-npm)
- [Apercu des routes](#apercu-des-routes)
- [Structure du projet](#structure-du-projet)

## Vue d'ensemble

TuniLoc centralise tout le parcours immobilier dans une seule interface:

- decouvrir des logements et consulter leurs details
- reserver en mode journalier ou mensuel
- sauvegarder des favoris et suivre ses reservations
- publier et gerer des annonces cote partenaire
- superviser l'ensemble de la plateforme cote admin

Le frontend repose sur un routage par roles, avec des pages protegees et des contextes globaux pour l'authentification, le theme, la langue et les notifications.

## Features principales

### Interface publique

- page d'accueil marketing avec mise en avant des services
- liste des logements disponibles
- fiche detaillee pour chaque bien
- carte et geolocalisation
- pages de contact, partenariat et mentions legales

### Authentification

- connexion et inscription
- authentification Google et Facebook
- mot de passe oublie et reinitialisation
- parcours set-password pour les comptes invites

### Espace client

- tableau de bord personnel
- reservations avec suivi et annulation
- gestion des favoris
- messagerie avec l'administration
- parametres du compte
- demande pour devenir partenaire

### Espace partenaire

- dashboard analytique avec indicateurs et graphiques
- creation, modification et suppression de biens
- gestion des demandes de reservation
- suivi des performances et parametres

### Espace admin

- tableau de bord global
- gestion des annonces, clients et partenaires
- traitement des demandes partenaires
- suivi du planning des reservations
- gestion des messages de contact
- administration des amenities
- moderation des avis

## Points forts

- Experience multi-role claire avec des acces separes pour chaque profil.
- Support multilingue avec FR, EN et AR, y compris le RTL.
- Navigation structuree et pages protegees pour limiter les erreurs d'acces.
- Recherche et reservation pensees pour reduire la friction et accelerer la conversion.
- Interfaces de gestion solides pour les partenaires et les administrateurs.
- Architecture front moderne avec providers globaux pour centraliser l'etat partage.
- Base visuelle exploitable sur desktop et mobile pour les usages quotidiens.

## Stack technique

- React 19
- Vite 7
- React Router DOM 7
- Bootstrap 5 + React Bootstrap
- Sass
- Axios
- React Hook Form
- Recharts pour les tableaux de bord
- Leaflet / React Leaflet pour les cartes
- Lucide React + Bootstrap Icons
- Three.js / React Three Fiber pour certains effets visuels
- react-aria-components pour les toasts et composants accessibles

## Installation et lancement

### Prerequis

- Node.js 18+
- npm

### Installer les dependances

```bash
npm install
```

### Lancer en developpement

```bash
npm run dev
```

Par defaut, Vite demarre generalement sur `http://localhost:5173`.

### Build production

```bash
npm run build
```

### Preview du build

```bash
npm run preview
```

## Configuration

Le frontend attend un backend disponible, base ici sur une API Laravel. Les valeurs par defaut sont:

- `apiUrl = http://localhost:8000/api/`
- `fileUrl = http://localhost:8000/`

Fichier de configuration principal:

- `src/components/common/http.jsx`

Variable optionnelle:

- `VITE_ENABLE_REVIEWS=true` pour activer certains comportements lies aux avis.

## Scripts npm

- `npm run dev` lance le serveur Vite
- `npm run build` genere le build production
- `npm run preview` previsualise le build
- `npm run lint` lance ESLint

## Apercu des routes

### Public

- `/`
- `/about`
- `/partnership`
- `/contactPage`
- `/homes`
- `/service/:id`
- `/privacy-policy`
- `/terms-of-service`
- `/data-deletion`

### Auth

- `/auth/signin`
- `/auth/signup`
- `/auth/forgot-password`
- `/auth/reset-password`
- `/auth/set-password`
- `/auth/google/callback`
- `/auth/facebook/callback`

### Client

- `/client/clienthomepage`
- `/client/reservations`
- `/client/favoris`
- `/client/service/:id`
- `/client/messages`
- `/client/settings`
- `/client/partner-request`

### Partenaire

- `/partner/partnerhomepage`
- `/partner/properties`
- `/partner/listings/create`
- `/partner/listings/edit/:id`
- `/partner/reservations`
- `/partner/settings`

### Admin

- `/admin/adminhomepage`
- `/admin/listings`
- `/admin/listings/create`
- `/admin/listings/edit/:id`
- `/admin/schedules`
- `/admin/clients`
- `/admin/partners`
- `/admin/partners-requests`
- `/admin/contact`
- `/admin/amenities`
- `/admin/reviews`
- `/admin/settings`

## Structure du projet

```text
src/
  main.jsx
  App.jsx
  authentication/
  components/
    authentication/
    common/
    frontend/
    interfaces/
      adminInterface/
      clientInterface/
      partnerInterface/
    reservations/
    reviews/
  hooks/
  utils/
  css/
  assets/
  styles/
```

## Notes

- Le frontend est pret pour un usage multi-role avec des flux metier differencies.
- La coherence API est principalement centralisee via `http.jsx`.
- Le projet combine des feuilles CSS/SCSS et certains styles inline selon les composants.

## Licence

A definir selon la politique du projet.
