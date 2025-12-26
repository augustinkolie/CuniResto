# Guide de Dépannage - Erreur "Network Error"

## 🔴 Problème : "Network Error" lors de l'inscription/connexion

Cette erreur apparaît lorsque le frontend ne peut pas communiquer avec le backend.

## ✅ Solutions

### 1. Vérifier que le serveur backend est démarré

Le serveur backend doit être en cours d'exécution sur le port 8000.

**Pour démarrer le serveur :**
```bash
npm run server
```

Ou en mode développement avec auto-reload :
```bash
npm run server:dev
```

**Vérification :**
- Ouvrez votre navigateur et allez sur `http://localhost:8000`
- Vous devriez voir : `{"message":"API Resto App","version":"1.0.0","status":"running"}`

### 2. Vérifier que MongoDB est démarré

Le backend nécessite MongoDB pour fonctionner.

**Pour démarrer MongoDB :**
- Windows : Vérifiez que le service MongoDB est démarré
- Linux/Mac : `sudo systemctl start mongod` ou `brew services start mongodb-community`

**Vérification de la connexion :**
- Le serveur devrait afficher : `✅ Connecté à MongoDB`

### 3. Vérifier les variables d'environnement

Créez un fichier `.env` à la racine du projet avec :

```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/resto-app
JWT_SECRET=your-secret-key-change-in-production
FRONTEND_URL=http://localhost:3000
```

### 4. Vérifier l'URL de l'API dans le frontend

Dans `src/utils/api.js`, l'URL par défaut est :
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
```

Si votre serveur tourne sur un autre port, créez un fichier `.env` à la racine du projet frontend :
```env
VITE_API_URL=http://localhost:8000/api
```

### 5. Vérifier CORS

Le backend doit autoriser les requêtes depuis le frontend. Vérifiez dans `server/index.js` :

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}))
```

### 6. Vérifier les ports

- **Frontend** : Par défaut sur le port 3000 (Vite)
- **Backend** : Par défaut sur le port 8000

Assurez-vous qu'aucun autre service n'utilise ces ports.

## 🔍 Messages d'erreur améliorés

Les messages d'erreur ont été améliorés pour être plus clairs :
- Si le serveur n'est pas accessible : "Erreur de connexion. Vérifiez que le serveur est démarré sur http://localhost:8000"
- Les erreurs du serveur sont maintenant affichées correctement

## 📝 Checklist de démarrage

Avant de tester l'inscription/connexion :

- [ ] MongoDB est démarré
- [ ] Le serveur backend est démarré (`npm run server`)
- [ ] Le serveur affiche "✅ Connecté à MongoDB"
- [ ] Le frontend est démarré (`npm run dev`)
- [ ] Les deux serveurs tournent sur des ports différents (3000 et 8000)

## 🚀 Commandes rapides

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run dev
```

## 💡 Note importante

L'erreur "Network Error" peut aussi apparaître si :
- Le firewall bloque les connexions
- L'antivirus bloque les connexions
- Le serveur backend a crashé
- MongoDB n'est pas accessible

Vérifiez les logs du serveur backend pour plus de détails.





