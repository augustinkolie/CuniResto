# Resto - Application Restaurant 3.0

Une application web moderne pour un restaurant, construite avec React, Vite et Tailwind CSS.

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
- npm ou yarn

## 🔧 Installation

1. **Cloner ou télécharger le projet**

2. **Installer les dépendances**
```bash
npm install
```

3. **Démarrer le serveur de développement**
```bash
npm run dev
```

L'application s'ouvrira automatiquement sur `http://localhost:3000`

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

L'authentification utilise `localStorage` pour persister les données utilisateur.

### Données de test:
- Email: `test@example.com`
- Mot de passe: `password123`

## 🛒 Panier

Le panier est géré via le contexte React et persiste dans `localStorage`.

## 📱 Responsive Design

L'application est entièrement responsive et fonctionne sur:
- Desktop (1920px+)
- Tablette (768px - 1024px)
- Mobile (< 768px)

## 🚀 Déploiement

### Netlify
```bash
npm run build
# Puis déployer le dossier 'dist' sur Netlify
```

### Vercel
```bash
npm run build
# Puis déployer avec Vercel CLI
```

## 📝 Licence

Tous droits réservés © 2024 Resto KOLIE 3.0

## 👨‍💻 Support

Pour toute question ou problème:
- Email: augustinkolie54@gmail.com
- Téléphone: 610 85 00 29
