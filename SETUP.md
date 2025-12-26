# 🚀 Guide de Configuration - Resto App

Guide complet pour configurer et démarrer l'application avec le nouveau backend Node.js.

## 📋 Prérequis

- **Node.js** 16+ ([Télécharger](https://nodejs.org))
- **MongoDB** ([Télécharger](https://www.mongodb.com/try/download/community) ou utiliser [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** ou **yarn**

## 🔧 Installation

### 1. Installer les dépendances

```bash
npm install
```

Cela installera toutes les dépendances pour :
- Le frontend React (Vite)
- Le backend Node.js (Express, Mongoose, etc.)

### 2. Configurer MongoDB

#### Option A : MongoDB Local

1. Installer MongoDB sur votre machine
2. Démarrer MongoDB :
   ```bash
   # Windows
   net start MongoDB
   
   # Linux/Mac
   mongod
   ```

#### Option B : MongoDB Atlas (Cloud - Recommandé)

1. Créer un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créer un cluster gratuit
3. Obtenir l'URI de connexion
4. Utiliser cette URI dans `.env`

### 3. Configurer les variables d'environnement

Créer un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

Éditer `.env` :

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000

# MongoDB Configuration
# Pour MongoDB local :
MONGODB_URI=mongodb://localhost:27017/resto-app
# Pour MongoDB Atlas :
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resto-app

# JWT Secret (CHANGEZ CECI EN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# API Configuration
API_TIMEOUT=10000
```

### 4. Initialiser la base de données (optionnel)

Créer des données de test :

```bash
npm run seed
```

Cela créera :
- ✅ Utilisateur admin : `admin@resto.com` / `admin123`
- ✅ Utilisateur test : `test@example.com` / `password123`
- ✅ 10 produits de test

## 🚀 Démarrage

### Terminal 1 : Backend (Node.js)

```bash
npm run server:dev
```

Le serveur démarre sur `http://localhost:8000`

### Terminal 2 : Frontend (React)

```bash
npm run dev
```

Le frontend démarre sur `http://localhost:3000`

## ✅ Vérification

1. **Backend** : Ouvrir `http://localhost:8000` dans le navigateur
   - Devrait afficher : `{"message":"API Resto App","version":"1.0.0","status":"running"}`

2. **Frontend** : Ouvrir `http://localhost:3000`
   - Devrait afficher la page d'accueil

3. **Test de connexion** :
   - Aller sur `/login`
   - Se connecter avec `test@example.com` / `password123`

## 📡 API Endpoints

### Base URL
```
http://localhost:8000/api
```

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Utilisateur actuel

### Produits
- `GET /api/products` - Liste des produits
- `GET /api/products/:id` - Détail produit
- `GET /api/products/category/:category` - Produits par catégorie

### Panier (Auth requise)
- `GET /api/cart` - Mon panier
- `POST /api/cart/items` - Ajouter au panier
- `PUT /api/cart/items/:id` - Modifier quantité
- `DELETE /api/cart/items/:id` - Supprimer article

### Commentaires
- `GET /api/comments/product/:id` - Commentaires d'un produit
- `POST /api/comments/product/:id` - Ajouter commentaire

### Réservations
- `POST /api/reservations` - Créer réservation
- `GET /api/reservations/my-reservations` - Mes réservations

## 🐛 Dépannage

### Erreur : "Cannot connect to MongoDB"

**Solution** :
1. Vérifier que MongoDB est démarré
2. Vérifier l'URI dans `.env`
3. Pour MongoDB Atlas, vérifier l'IP whitelist

### Erreur : "Port 8000 already in use"

**Solution** :
1. Changer le port dans `.env` : `PORT=8001`
2. Mettre à jour `VITE_API_URL` dans le frontend

### Erreur : "CORS policy"

**Solution** :
1. Vérifier que `FRONTEND_URL` dans `.env` correspond à l'URL du frontend
2. Vérifier que le frontend fait des requêtes vers `http://localhost:8000/api`

### Le frontend ne charge pas les données

**Solution** :
1. Vérifier que le backend est démarré
2. Vérifier la console du navigateur pour les erreurs
3. Vérifier que `VITE_API_URL` est défini (ou utilise la valeur par défaut)

## 📚 Commandes disponibles

```bash
# Frontend
npm run dev          # Démarrer le frontend en dev
npm run build        # Build production
npm run preview      # Prévisualiser la build

# Backend
npm run server       # Démarrer le serveur
npm run server:dev   # Démarrer avec nodemon (auto-reload)
npm run seed         # Initialiser la base de données

# Les deux
npm run dev          # Frontend (dans un terminal)
npm run server:dev   # Backend (dans un autre terminal)
```

## 🔒 Sécurité

⚠️ **IMPORTANT** : Avant de déployer en production :

1. ✅ Changer `JWT_SECRET` dans `.env`
2. ✅ Mettre `NODE_ENV=production`
3. ✅ Configurer MongoDB avec authentification
4. ✅ Utiliser HTTPS
5. ✅ Configurer les variables d'environnement sur le serveur

## 📖 Documentation

- **Backend** : Voir `README_BACKEND.md`
- **Frontend** : Voir `README.md`
- **Migration** : Voir `MIGRATION_SUMMARY.md`

## 🎉 C'est prêt !

Vous pouvez maintenant :
- ✅ Naviguer sur le site
- ✅ Créer un compte
- ✅ Ajouter des produits au panier
- ✅ Faire des réservations
- ✅ Laisser des commentaires

Bon développement ! 🚀





