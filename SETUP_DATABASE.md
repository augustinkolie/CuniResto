# Guide de Configuration de la Base de Données

## 🗄️ Configuration MongoDB

### Prérequis

1. **MongoDB installé** sur votre système
   - Windows : Téléchargez depuis [mongodb.com](https://www.mongodb.com/try/download/community)
   - Linux : `sudo apt-get install mongodb` ou `sudo yum install mongodb`
   - Mac : `brew install mongodb-community`

2. **MongoDB en cours d'exécution**
   - Windows : Vérifiez dans les Services Windows
   - Linux/Mac : `sudo systemctl start mongod` ou `brew services start mongodb-community`

### Configuration

1. **Créer un fichier `.env`** à la racine du projet :

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/resto-app

# JWT Secret (changez en production!)
JWT_SECRET=your-secret-key-change-in-production

# Port du serveur
PORT=8000

# URL du frontend
FRONTEND_URL=http://localhost:3000
```

2. **Initialiser la base de données** :

```bash
npm run init-db
```

Ce script va :
- ✅ Se connecter à MongoDB
- ✅ Créer la base de données `resto-app` si elle n'existe pas
- ✅ Créer tous les index nécessaires
- ✅ Créer un utilisateur admin par défaut
- ✅ Créer un utilisateur test

### Utilisateurs par défaut créés

**Administrateur :**
- Email : `admin@cuniresto.com`
- Mot de passe : `admin123456`
- Rôle : `admin`

**Utilisateur test :**
- Email : `client@test.com`
- Mot de passe : `client123`
- Rôle : `user`

⚠️ **Important** : Changez ces mots de passe après la première connexion !

## 📊 Collections créées

La base de données contient les collections suivantes :

1. **users** - Utilisateurs de l'application
2. **products** - Produits du restaurant
3. **carts** - Paniers des utilisateurs
4. **comments** - Commentaires sur les produits
5. **reservations** - Réservations de tables
6. **conversations** - Conversations de messagerie
7. **messages** - Messages dans les conversations

## 🔍 Vérification

Pour vérifier que tout fonctionne :

1. **Vérifier la connexion MongoDB** :
   ```bash
   npm run server
   ```
   Vous devriez voir : `✅ Connecté à MongoDB`

2. **Tester l'API** :
   - Ouvrez `http://localhost:8000`
   - Vous devriez voir : `{"message":"API Resto App","version":"1.0.0","status":"running"}`

3. **Se connecter en tant qu'admin** :
   - Allez sur `http://localhost:3000/login`
   - Utilisez : `admin@cuniresto.com` / `admin123456`

## 🛠️ Commandes utiles

```bash
# Initialiser la base de données
npm run init-db

# Créer un admin (si besoin)
npm run create-admin

# Peupler avec des données de test
npm run seed

# Démarrer le serveur
npm run server
```

## 📝 Structure des Collections

### Users
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  nom: String (required),
  prenom: String (required),
  role: String (enum: 'user', 'admin', default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Products
```javascript
{
  name: String (required),
  description: String,
  price: Number (required),
  category: String (enum: 'lapin', 'atieke', 'nouille', 'sandwich', 'boissons', 'desserts', 'plats'),
  image: String,
  rating: Number (0-5),
  reviews: Number,
  prepTime: String,
  featured: Boolean,
  stock: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Sécurité

- ✅ Mots de passe hashés avec bcrypt
- ✅ Index unique sur email
- ✅ Validation des données
- ✅ Protection contre les injections MongoDB

## ❓ Dépannage

**Erreur : "MongoServerError: connect ECONNREFUSED"**
- MongoDB n'est pas démarré
- Démarrez MongoDB : `sudo systemctl start mongod`

**Erreur : "MongoServerError: Authentication failed"**
- Vérifiez votre URI MongoDB dans `.env`
- Format : `mongodb://localhost:27017/resto-app`

**Erreur : "E11000 duplicate key error"**
- L'email existe déjà
- Utilisez un autre email ou supprimez l'utilisateur existant





