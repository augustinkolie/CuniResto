# 🔧 Correction de la Clé API Firebase

## 🔴 Erreur : "auth/api-key-not-valid"

La clé API Firebase dans le code n'est pas valide. Il faut récupérer la bonne clé depuis Firebase Console.

## ✅ Solution : Récupérer la Clé API depuis Firebase Console

### Étapes à suivre :

1. **Ouvrir Firebase Console**
   - Allez sur https://console.firebase.google.com/
   - Connectez-vous avec votre compte Google
   - Sélectionnez votre projet **cuni-auth**

2. **Récupérer la Configuration**
   - Cliquez sur l'icône ⚙️ (Settings) en haut à gauche
   - Cliquez sur **Project settings** (Paramètres du projet)
   - Faites défiler jusqu'à la section **Your apps**
   - Si vous avez déjà une app Web, cliquez dessus
   - Sinon, cliquez sur **</>** (Add app) pour ajouter une app Web

3. **Copier la Configuration**
   - Dans la section **SDK setup and configuration**
   - Sélectionnez **Config** (pas npm)
   - Vous verrez un objet JavaScript avec votre configuration :
   ```javascript
   const firebaseConfig = {
     apiKey: "VOTRE-CLE-API-ICI",
     authDomain: "cuni-auth.firebaseapp.com",
     projectId: "cuni-auth",
     storageBucket: "cuni-auth.firebaseapp.com",
     messagingSenderId: "4317183538",
     appId: "1:4317183538:web:3ecac2a9815a11332ec62b"
   };
   ```

4. **Mettre à jour le fichier `src/utils/firebase.js`**
   - Remplacez la valeur de `apiKey` par celle que vous avez copiée depuis Firebase Console
   - Assurez-vous que toutes les autres valeurs correspondent aussi

5. **Vérifier que Google Sign-In est activé**
   - Dans Firebase Console, allez dans **Authentication**
   - Cliquez sur **Sign-in method**
   - Vérifiez que **Google** est activé (Enabled)
   - Si ce n'est pas le cas, cliquez sur Google et activez-le

6. **Redémarrer l'application**
   - Arrêtez le serveur de développement (Ctrl+C)
   - Redémarrez avec `npm run dev`
   - Essayez à nouveau de vous connecter avec Google

## 🔍 Alternative : Utiliser des Variables d'Environnement

Pour plus de sécurité, vous pouvez utiliser des variables d'environnement :

1. Créer un fichier `.env` à la racine du projet :
```env
VITE_FIREBASE_API_KEY=votre-cle-api-ici
VITE_FIREBASE_AUTH_DOMAIN=cuni-auth.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cuni-auth
VITE_FIREBASE_STORAGE_BUCKET=cuni-auth.firebaseapp.com
VITE_FIREBASE_MESSAGING_SENDER_ID=4317183538
VITE_FIREBASE_APP_ID=1:4317183538:web:3ecac2a9815a11332ec62b
```

2. Mettre à jour `src/utils/firebase.js` pour utiliser ces variables :
```javascript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
```

## ⚠️ Important

- Ne partagez jamais votre clé API Firebase publiquement
- Ajoutez `.env` à votre `.gitignore` si vous utilisez des variables d'environnement
- La clé API Firebase est publique mais doit être associée à votre projet








