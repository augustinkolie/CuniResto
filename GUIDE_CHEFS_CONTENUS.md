# 🎥 Guide - Gestion des Contenus des Chefs

## 📋 Vue d'ensemble

Le système permet à l'administrateur de publier et gérer :
- **Tutoriels** : Vidéos éducatives des chefs
- **Directs** : Streams en direct des chefs en train de préparer
- **Vidéos** : Contenus vidéo généraux

---

## 🔐 Accès Admin

1. Connectez-vous en tant qu'administrateur
2. Allez sur `/admin`
3. Cliquez sur l'onglet **"Chefs & Contenus"** (icône vidéo)

---

## ➕ Publier un Nouveau Contenu

### Étape 1 : Ouvrir le formulaire
- Cliquez sur le bouton **"Nouveau Contenu"** (en haut à droite)

### Étape 2 : Remplir le formulaire

**Champs obligatoires :**
- **Titre** : Nom du contenu (ex: "Préparation des Nouilles")
- **Description** : Description détaillée
- **Type** : 
  - `Vidéo` : Contenu vidéo classique
  - `Tutoriel` : Vidéo éducative
  - `Direct` : Stream en direct
- **Nom du Chef** : Nom du chef qui prépare
- **URL Vidéo** : Lien vers la vidéo (YouTube, Vimeo, ou fichier MP4)
- **Miniature** : Image de prévisualisation (upload)

**Champs optionnels :**
- **URL Stream** : Pour les directs (RTMP, HLS, etc.)
- **Début/Fin du Direct** : Dates pour les lives programmés
- **Durée** : Durée en secondes
- **Catégorie** : Préparation, Cuisson, Présentation, Technique, Recette, Autre
- **Statut** : Brouillon, Publié, Archivé
- **Mettre en vedette** : Afficher en priorité

### Étape 3 : Publier
- Cliquez sur **"Enregistrer"**
- Le contenu apparaît immédiatement sur la page d'accueil (si statut = "Publié")

---

## 📺 Types de Contenus

### 1. Tutoriel
- Vidéos éducatives montrant les techniques
- Exemple : "Comment préparer les nouilles fraîches"
- Format : Vidéo classique

### 2. Direct (Live)
- Streams en temps réel des chefs
- Support RTMP, HLS, ou autres formats de streaming
- Badge "🔴 EN DIRECT" automatique
- Rechargement automatique toutes les 30 secondes

### 3. Vidéo
- Contenus vidéo généraux
- Pas de contraintes particulières

---

## 🎬 Configuration d'un Direct

Pour créer un direct :

1. **Type** : Sélectionnez "Direct"
2. **URL Stream** : 
   - RTMP : `rtmp://votre-serveur.com/live/stream-key`
   - HLS : `https://votre-serveur.com/live/stream.m3u8`
   - Autre format supporté par HTML5 video
3. **Cochez "En Direct"**
4. **Début du Direct** : Date et heure de début
5. **Fin du Direct** : Date et heure de fin (optionnel)
6. **Statut** : "Publié" pour qu'il soit visible

**Note** : Le badge "EN DIRECT" apparaît automatiquement si :
- `isLive = true`
- `liveStartTime` est dans le passé
- `liveEndTime` est dans le futur (ou null)

---

## ✏️ Modifier un Contenu

1. Dans la liste des contenus, cliquez sur **"Modifier"**
2. Le formulaire s'ouvre avec les données pré-remplies
3. Modifiez les champs souhaités
4. Cliquez sur **"Enregistrer"**

---

## 🗑️ Supprimer un Contenu

1. Cliquez sur l'icône **🗑️** (poubelle) sur la carte du contenu
2. Confirmez la suppression
3. Le contenu et son image sont supprimés définitivement

---

## 👁️ Affichage Frontend

### Page d'Accueil (`/`)

La section **"Expérience Immersive"** affiche :

1. **Directs en Cours** (en haut, si disponibles)
   - Badge rouge "🔴 EN DIRECT"
   - Rechargement automatique toutes les 30 secondes

2. **Filtres** :
   - Tous
   - Tutoriels
   - Directs
   - Vidéos

3. **Grille de Contenus** :
   - 2 colonnes sur desktop
   - 1 colonne sur mobile
   - Chaque carte affiche :
     - Miniature
     - Titre et description
     - Nom du chef
     - Nombre de vues
     - Nombre de likes
     - Durée (si disponible)

---

## 📊 Statistiques

Chaque contenu enregistre :
- **Vues** : Incrémentées automatiquement à chaque consultation
- **Likes** : Compteur des utilisateurs qui ont aimé
- **Statut** : Draft, Published, Archived

---

## 🔗 Lien avec les Produits

Vous pouvez lier un contenu à un produit :
- Dans le formulaire, sélectionnez un produit (optionnel)
- Le contenu apparaîtra aussi sur la page du produit

---

## 💡 Conseils

### Pour les Tutoriels
- Utilisez des vidéos courtes (5-15 minutes)
- Ajoutez une description détaillée
- Choisissez une miniature claire et attrayante

### Pour les Directs
- Testez l'URL de stream avant de publier
- Programmez les directs à l'avance
- Utilisez des miniatures qui indiquent que c'est un direct

### Pour les Vidéos
- Optimisez la taille des fichiers
- Utilisez des formats compatibles (MP4 recommandé)
- Ajoutez des tags/catégories pertinents

---

## 🐛 Dépannage

### Le contenu ne s'affiche pas sur la page d'accueil
- Vérifiez que le statut est "Publié"
- Vérifiez que l'URL vidéo est valide
- Vérifiez la console du navigateur pour les erreurs

### Le direct ne fonctionne pas
- Vérifiez que l'URL stream est correcte
- Vérifiez que `isLive = true`
- Vérifiez que `liveStartTime` est dans le passé
- Vérifiez que `liveEndTime` est dans le futur (ou null)

### L'image ne s'upload pas
- Vérifiez la taille (max 50MB)
- Vérifiez le format (JPEG, PNG, GIF, WebP)
- Vérifiez les permissions du dossier `uploads/chef-content/`

---

## 📁 Structure des Fichiers

```
server/
├── models/
│   └── ChefContent.js          # Modèle de données
├── routes/
│   └── chefContent.js          # Routes API
└── uploads/
    └── chef-content/           # Images uploadées

src/
├── components/
│   ├── ChefContentManager.jsx  # Interface admin
│   ├── ChefContentSection.jsx   # Affichage frontend
│   └── ChefVideo.jsx            # Lecteur vidéo
└── pages/
    ├── Admin.jsx                # Onglet "Chefs & Contenus"
    └── Home.jsx                 # Section immersive
```

---

## 🚀 Prochaines Étapes

1. **Publiez votre premier contenu** via l'interface admin
2. **Vérifiez l'affichage** sur la page d'accueil
3. **Testez les filtres** (Tous, Tutoriels, Directs, Vidéos)
4. **Configurez un direct** si vous avez un serveur de streaming

---

**🎉 Profitez de votre nouveau système de gestion de contenus !**


