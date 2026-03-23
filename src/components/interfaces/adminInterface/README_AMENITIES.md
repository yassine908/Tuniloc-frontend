# 🏆 Gestion des Équipements (Amenities) - TuniLoc Admin

## 📋 Vue d'ensemble

Le module de gestion des équipements permet aux administrateurs de gérer tous les amenities disponibles pour les annonces immobilières sur la plateforme TuniLoc.

## 🌐 Accès

**URL:** `/admin/amenities`

**Navigation:** Dans la sidebar admin, cliquer sur **"Équipements"** (icône ⭐)

**Permissions:** Réservé aux administrateurs uniquement

## ✨ Fonctionnalités

### 1. **Tableau de liste des équipements**
- Affiche tous les amenities (actifs ET inactifs)
- Colonnes :
  - **Icône** : Aperçu visuel de l'icône Bootstrap Icons + nom de classe
  - **Nom** : Nom de l'équipement
  - **Catégorie** : Badge coloré avec la catégorie
  - **Statut** : Badge vert (Actif) ou rouge (Inactif)
  - **Actions** : Boutons Modifier et Activer/Désactiver

### 2. **Recherche en temps réel**
- Recherche par nom d'équipement
- Recherche par catégorie
- Filtrage instantané sans rechargement

### 3. **Ajout d'un équipement**
- Bouton **"Ajouter un équipement"** dans l'en-tête
- Formulaire modal avec :
  - **Nom*** (requis) : ex. Wi-Fi, Piscine, Parking
  - **Icône*** (requis) : classe Bootstrap Icons avec **preview en direct**
  - **Catégorie** : Sélection parmi les existantes ou création d'une nouvelle
  - **Statut** : Toggle switch Actif/Inactif

### 4. **Modification d'un équipement**
- Cliquer sur **"Modifier"** dans les actions
- Même formulaire que l'ajout, prérempli avec les données existantes

### 5. **Activation/Désactivation**
- Bouton **"Désactiver"** (rouge) pour les équipements actifs
- Bouton **"Activer"** (vert) pour les équipements inactifs
- Action en un clic sans confirmation (peut être annulée)

## 🎨 Utilisation des icônes Bootstrap Icons

### Où trouver les icônes ?
Visitez : [https://icons.getbootstrap.com/](https://icons.getbootstrap.com/)

### Format des classes d'icônes
```
bi bi-[nom-icone]
```

### Exemples d'icônes recommandées :

| Équipement | Classe d'icône | Exemple |
|-----------|----------------|---------|
| Wi-Fi | `bi bi-wifi` | <i class="bi bi-wifi"></i> |
| Piscine | `bi bi-water` | <i class="bi bi-water"></i> |
| Parking | `bi bi-p-circle` | <i class="bi bi-p-circle"></i> |
| Climatisation | `bi bi-snow` | <i class="bi bi-snow"></i> |
| Cuisine | `bi bi-egg-fried` | <i class="bi bi-egg-fried"></i> |
| TV | `bi bi-tv` | <i class="bi bi-tv"></i> |
| Lave-linge | `bi bi-wash` | <i class="bi bi-wash"></i> |
| Chauffage | `bi bi-fire` | <i class="bi bi-fire"></i> |
| Jardin | `bi bi-tree` | <i class="bi bi-tree"></i> |
| Balcon | `bi bi-building` | <i class="bi bi-building"></i> |
| Ascenseur | `bi bi-arrow-up-square` | <i class="bi bi-arrow-up-square"></i> |
| Sécurité | `bi bi-shield-check` | <i class="bi bi-shield-check"></i> |
| Animaux acceptés | `bi bi-heart` | <i class="bi bi-heart"></i> |
| Fumeurs acceptés | `bi bi-fire` | <i class="bi bi-fire"></i> |

### Aperçu en direct
- Lorsque vous tapez le nom de la classe dans le champ "Icône", un aperçu s'affiche automatiquement en temps réel
- Cela vous permet de vérifier visuellement que l'icône est correcte avant de sauvegarder

## 🔌 API Endpoints utilisés

```javascript
// Charger tous les amenities (admin voit actifs ET inactifs)
GET /api/admin/amenities
Headers: { Authorization: Bearer <token> }

// Créer un nouvel amenity
POST /api/admin/amenities
Body: { name, icon, category, is_active }
Headers: { Authorization: Bearer <token> }

// Modifier un amenity
PUT /api/admin/amenities/{id}
Body: { name, icon, category, is_active }
Headers: { Authorization: Bearer <token> }

// Toggle le statut actif/inactif
PATCH /api/admin/amenities/{id}
Body: { is_active: true|false }
Headers: { Authorization: Bearer <token> }
```

## 📱 Responsive Design

Le composant est entièrement responsive et s'adapte à tous les écrans :

- **Desktop (>1024px)** : Tableau complet avec toutes les colonnes
- **Tablet (768-1024px)** : Tableau avec scroll horizontal si nécessaire
- **Mobile (<768px)** : Actions empilées verticalement, tableau scrollable

## 🎨 Charte graphique

### Couleurs principales
- **Bleu primaire** : `#1a3fc4` → `#4f7dff` (gradient)
- **Vert actif** : `#d1fae5` → `#a7f3d0` (gradient)
- **Rouge inactif** : `#fee2e2` → `#fecaca` (gradient)
- **Fond** : `#f0f4ff`

### Police
- **DM Sans** (déjà chargée globalement)

## 🚀 Exemples d'usage

### Ajouter un nouvel équipement "Wi-Fi"
1. Cliquer sur **"Ajouter un équipement"**
2. Remplir :
   - Nom : `Wi-Fi`
   - Icône : `bi bi-wifi`
   - Catégorie : Sélectionner `Connectivité` (ou créer nouvelle)
   - Statut : Actif (toggle activé)
3. Cliquer sur **"Créer"**

### Désactiver temporairement un équipement
1. Trouver l'équipement dans le tableau
2. Cliquer sur **"Désactiver"** (bouton rouge)
3. Le statut passe à "Inactif" avec un badge rouge
4. L'équipement reste dans la base mais ne sera plus proposé aux utilisateurs

### Modifier un équipement existant
1. Cliquer sur **"Modifier"** (bouton bleu)
2. Modifier les informations souhaitées
3. Cliquer sur **"Enregistrer"**

## 📦 Fichiers du module

```
src/adminInterface/amenities/
├── AmenitiesAdmin.jsx          # Composant principal
├── AmenitiesAdmin.css          # Styles responsive et animations
└── README_AMENITIES.md         # Ce fichier
```

## 🔧 Configuration dans le projet

### Route (déjà configurée)
```javascript
// src/main.jsx
{
  path: 'amenities',
  element: <AmenitiesAdmin />
}
```

### Sidebar (déjà configurée)
```javascript
// src/components/adminInterface/sidebar.jsx
{
  id: "amenities",
  label: t("Équipements", "Amenities", "المرافق"),
  icon: Star,
  path: "/admin/amenities",
}
```

## 🐛 Dépannage

### L'icône ne s'affiche pas
- Vérifiez que Bootstrap Icons est bien chargé dans `index.html` (ligne 10)
- Assurez-vous d'utiliser le format correct : `bi bi-[nom]`
- Consultez [icons.getbootstrap.com](https://icons.getbootstrap.com/) pour les noms exacts

### Le formulaire ne se soumet pas
- Vérifiez que le nom et l'icône sont renseignés (requis)
- Vérifiez la console pour les erreurs API
- Assurez-vous que le token d'authentification est valide

### Les données ne se chargent pas
- Vérifiez que l'API backend est bien démarrée sur `http://127.0.0.1:8000`
- Vérifiez les headers d'authentification
- Consultez la console réseau (F12 → Network)

## 🎯 Bonnes pratiques

1. **Nommage des équipements** :
   - Utiliser des noms courts et clairs
   - Une majuscule au début
   - Ex: "Wi-Fi", "Piscine", "Parking"

2. **Catégories** :
   - Créer des catégories logiques : "Connectivité", "Confort", "Sécurité", etc.
   - Éviter de multiplier les catégories similaires

3. **Icônes** :
   - Choisir des icônes explicites et reconnaissables
   - Prévisualiser avant de sauvegarder
   - Éviter les icônes trop complexes

4. **Statut** :
   - Désactiver plutôt que supprimer (pour garder l'historique)
   - Réactiver les équipements saisonniers quand nécessaire

## 📞 Support

Pour toute question ou problème, contacter l'équipe de développement TuniLoc.

---

**Dernière mise à jour** : 23 Mars 2026
**Version** : 1.0.0
**Développé avec** : React 19 + React Bootstrap + Axios
