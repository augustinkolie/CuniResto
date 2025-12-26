# 🚀 Backend Node.js - Resto App

Backend API RESTful pour l'application restaurant, construit avec Node.js, Express et MongoDB.

## 📋 Prérequis

- Node.js 16+ 
- MongoDB (local ou MongoDB Atlas)
- npm ou yarn

## 🔧 Installation

1. **Installer les dépendances**
```bash
npm install
```

2. **Configurer les variables d'environnement**

Copier `.env.example` vers `.env` et modifier les valeurs :
```bash
cp .env.example .env
```

Éditer `.env` :
```env
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/resto-app
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

3. **Démarrer MongoDB**

Si MongoDB est installé localement :
```bash
# Windows
net start MongoDB

# Linux/Mac
mongod
```

Ou utiliser MongoDB Atlas (cloud).

4. **Initialiser la base de données (optionnel)**

Créer des données de test :
```bash
npm run seed
```

Cela créera :
- Un utilisateur admin : `admin@resto.com` / `admin123`
- Un utilisateur test : `test@example.com` / `password123`
- 10 produits de test

## 🚀 Démarrage

### Mode développement
```bash
npm run server:dev
```

### Mode production
```bash
npm run server
```

Le serveur démarre sur `http://localhost:8000`

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Obtenir l'utilisateur actuel

### Produits
- `GET /api/products` - Liste des produits (avec filtres: category, search, featured)
- `GET /api/products/:id` - Détail d'un produit
- `GET /api/products/category/:category` - Produits par catégorie
- `POST /api/products` - Créer un produit (Admin)
- `PUT /api/products/:id` - Mettre à jour un produit (Admin)
- `DELETE /api/products/:id` - Supprimer un produit (Admin)

### Catégories
- `GET /api/categories` - Liste des catégories avec nombre de produits

### Panier (Authentification requise)
- `GET /api/cart` - Obtenir le panier
- `POST /api/cart/items` - Ajouter un produit au panier
- `PUT /api/cart/items/:itemId` - Mettre à jour la quantité
- `DELETE /api/cart/items/:itemId` - Supprimer un article
- `DELETE /api/cart` - Vider le panier

### Commentaires
- `GET /api/comments/product/:productId` - Commentaires d'un produit
- `POST /api/comments/product/:productId` - Ajouter un commentaire (Auth)
- `PUT /api/comments/:id` - Modifier un commentaire (Propriétaire)
- `DELETE /api/comments/:id` - Supprimer un commentaire (Propriétaire/Admin)

### Réservations
- `POST /api/reservations` - Créer une réservation
- `GET /api/reservations/my-reservations` - Mes réservations (Auth)
- `GET /api/reservations` - Toutes les réservations (Admin)
- `PUT /api/reservations/:id/status` - Mettre à jour le statut (Admin)

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification.

### Inscription
```json
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "nom": "Dupont",
  "prenom": "Jean"
}
```

### Connexion
```json
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

Réponse :
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "nom": "Dupont",
    "prenom": "Jean"
  }
}
```

### Utiliser le token

Ajouter le token dans les headers :
```
Authorization: Bearer <token>
```

## 📊 Modèles de données

### User
```javascript
{
  email: String (unique, required),
  password: String (required, min 8),
  nom: String (required),
  prenom: String (required),
  role: String (enum: 'user', 'admin', default: 'user')
}
```

### Product
```javascript
{
  name: String (required),
  description: String,
  price: Number (required, min 0),
  category: String (enum: 'lapin', 'atieke', 'nouille', 'sandwich', 'boissons', 'desserts', 'plats'),
  image: String,
  rating: Number (0-5),
  reviews: Number,
  prepTime: String,
  featured: Boolean,
  stock: Number
}
```

### Cart
```javascript
{
  user: ObjectId (ref: User),
  items: [{
    product: ObjectId (ref: Product),
    quantity: Number (min 1)
  }]
}
```

### Comment
```javascript
{
  user: ObjectId (ref: User),
  product: ObjectId (ref: Product),
  content: String (required, max 500),
  rating: Number (1-5, required)
}
```

### Reservation
```javascript
{
  user: ObjectId (ref: User, optional),
  name: String (required),
  email: String (required),
  phone: String (required),
  date: Date (required),
  time: String (required),
  guests: Number (required, 1-20),
  message: String (max 500),
  status: String (enum: 'pending', 'confirmed', 'cancelled', 'completed')
}
```

## 🛠️ Structure du projet

```
server/
├── index.js              # Point d'entrée
├── models/               # Modèles Mongoose
│   ├── User.js
│   ├── Product.js
│   ├── Cart.js
│   ├── Comment.js
│   └── Reservation.js
├── routes/               # Routes API
│   ├── auth.js
│   ├── products.js
│   ├── cart.js
│   ├── comments.js
│   ├── reservations.js
│   └── categories.js
├── middleware/           # Middleware
│   └── auth.js
└── scripts/              # Scripts utilitaires
    └── seed.js
```

## 🔒 Sécurité

- ✅ Mots de passe hashés avec bcrypt
- ✅ JWT pour l'authentification
- ✅ Validation des données
- ✅ CORS configuré
- ✅ Protection contre les injections
- ✅ Middleware d'authentification

## 📝 Notes importantes

1. **JWT_SECRET** : Changez la valeur par défaut en production !
2. **MongoDB** : Assurez-vous que MongoDB est démarré avant de lancer le serveur
3. **CORS** : Configurez `FRONTEND_URL` dans `.env` pour autoriser les requêtes depuis le frontend
4. **Port** : Le port par défaut est 8000, modifiable dans `.env`

## 🐛 Dépannage

### Erreur de connexion MongoDB
- Vérifiez que MongoDB est démarré
- Vérifiez l'URI dans `.env`
- Vérifiez les permissions de connexion

### Erreur CORS
- Vérifiez que `FRONTEND_URL` dans `.env` correspond à l'URL du frontend
- Vérifiez que le frontend fait des requêtes vers `http://localhost:8000/api`

### Token invalide
- Vérifiez que le token est bien envoyé dans le header `Authorization: Bearer <token>`
- Vérifiez que `JWT_SECRET` est le même entre les requêtes

## 📚 Ressources

- [Express.js](https://expressjs.com)
- [Mongoose](https://mongoosejs.com)
- [JWT](https://jwt.io)
- [MongoDB](https://www.mongodb.com)





