# Resto - Application Restaurant 3.0

Une application web moderne pour un restaurant, construite avec React (frontend) et Node.js/Express (backend).

## 🚀 Fonctionnalités

- **Accueil dynamique** avec présentation des plats et des chefs
- **Catégories de produits** (Lapin, Atiéké, Nouilles, Sandwichs)
- **Détails des produits** avec avis clients
- **Panier d'achat** avec gestion des quantités
- **Authentification** (Connexion/Inscription)
- **Réservation de table** avec formulaire complet
- **Design responsive** et professionnel
- **Navigation fluide** avec React Router

## 📋 Prérequis

- Node.js 16+ 
- MongoDB (local ou Atlas)
- npm ou yarn

> 📖 **Voir [SETUP.md](./SETUP.md) pour le guide d'installation complet**

## 🔧 Installation Rapide

1. **Installer les dépendances**
```bash
npm install
```

2. **Configurer MongoDB et les variables d'environnement**
```bash
cp .env.example .env
# Éditer .env avec vos configurations
```

3. **Initialiser la base de données (optionnel)**
```bash
npm run seed
```

4. **Démarrer le backend** (Terminal 1)
```bash
npm run server:dev
```

5. **Démarrer le frontend** (Terminal 2)
```bash
npm run dev
```

L'application s'ouvrira automatiquement sur `http://localhost:3000`

> 📖 **Pour plus de détails, voir [SETUP.md](./SETUP.md)**

## 📦 Build pour la production

```bash
npm run build
```

Les fichiers optimisés seront dans le dossier `dist/`

## 🏗️ Structure du Projet

```
src/
├── components/          # Composants réutilisables
│   ├── Navbar.jsx      # Barre de navigation
│   ├── Footer.jsx      # Pied de page
│   ├── ProductCard.jsx # Carte produit
│   └── CategoryCard.jsx# Carte catégorie
├── context/            # Contextes React
│   ├── AuthContext.jsx # Gestion authentification
│   └── CartContext.jsx # Gestion panier
├── pages/              # Pages principales
│   ├── Home.jsx        # Accueil
│   ├── Categories.jsx  # Catégories
│   ├── CategoryProducts.jsx # Produits par catégorie
│   ├── ProductDetail.jsx    # Détail produit
│   ├── Cart.jsx        # Panier
│   ├── Login.jsx       # Connexion/Inscription
│   ├── Reservation.jsx # Réservation
│   └── NotFound.jsx    # Page 404
├── data/
│   └── mockData.js     # Données de test
├── App.jsx             # Composant principal
├── main.jsx            # Point d'entrée
└── index.css           # Styles globaux
```

## 🎨 Design et Couleurs

- **Primaire**: #FF6B35 (Orange)
- **Secondaire**: #004E89 (Bleu)
- **Accent**: #F7B801 (Jaune)

## 🔐 Authentification

L'authentification utilise JWT (JSON Web Tokens) avec le backend Node.js.

### Données de test (après `npm run seed`):
- **Admin** : `admin@resto.com` / `admin123`
- **Utilisateur** : `test@example.com` / `password123`

## 🛒 Panier

Le panier est géré via le backend Node.js et persiste dans MongoDB. Les données sont synchronisées en temps réel.

## 📱 Responsive Design

L'application est entièrement responsive et fonctionne sur:
- Desktop (1920px+)
- Tablette (768px - 1024px)
- Mobile (< 768px)

## 🏗️ Architecture

- **Frontend** : React 18 + Vite + Tailwind CSS
- **Backend** : Node.js + Express + MongoDB
- **Authentification** : JWT (JSON Web Tokens)
- **Base de données** : MongoDB avec Mongoose

## 🚀 Déploiement

### Frontend (Netlify/Vercel)
```bash
npm run build
# Déployer le dossier 'dist'
```

### Backend (Heroku/Railway/Render)
```bash
# Configurer les variables d'environnement sur la plateforme
# MongoDB Atlas pour la base de données
# Déployer le dossier 'server'
```

> 📖 **Voir [DEPLOYMENT.md](./DEPLOYMENT.md) pour plus de détails**

## 📚 Documentation

- **[SETUP.md](./SETUP.md)** - Guide d'installation complet
- **[README_BACKEND.md](./README_BACKEND.md)** - Documentation du backend
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guide de déploiement

## 📝 Licence

Tous droits réservés © 2024 Resto KOLIE 3.0

## 👨‍💻 Support

Pour toute question ou problème:
- Email: augustinkolie54@gmail.com
- Téléphone: 610 85 00 29
