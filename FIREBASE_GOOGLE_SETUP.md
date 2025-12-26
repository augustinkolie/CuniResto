# Configuration Firebase pour Google Sign-In

## 🔴 Erreur : "The requested action is invalid"

Cette erreur se produit généralement lorsque le domaine `localhost` n'est pas autorisé dans Firebase Console.

## ✅ Solution : Autoriser localhost dans Firebase

### Étapes à suivre :

1. **Ouvrir Firebase Console**
   - Allez sur https://console.firebase.google.com/
   - Sélectionnez votre projet `cuni-auth`

2. **Aller dans Authentication**
   - Dans le menu de gauche, cliquez sur **Authentication**
   - Cliquez sur l'onglet **Settings** (Paramètres)

3. **Autoriser les domaines**
   - Faites défiler jusqu'à la section **Authorized domains** (Domaines autorisés)
   - Vérifiez que les domaines suivants sont présents :
     - `localhost`
     - `cuni-auth.firebaseapp.com`
     - Votre domaine de production (si applicable)

4. **Ajouter localhost si absent**
   - Cliquez sur **Add domain** (Ajouter un domaine)
   - Entrez `localhost`
   - Cliquez sur **Add**

5. **Vérifier que Google Sign-In est activé**
   - Dans **Authentication > Sign-in method**
   - Vérifiez que **Google** est activé (Enabled)
   - Si ce n'est pas le cas, cliquez sur Google et activez-le
   - Configurez le **Support email** si nécessaire

6. **Redémarrer l'application**
   - Redémarrez votre serveur de développement
   - Essayez à nouveau de vous connecter avec Google

## 🔍 Vérifications supplémentaires

### Vérifier la configuration Firebase dans le code

Le fichier `src/utils/firebase.js` doit contenir :
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB42LUDSYkCCXWbuBKW1lluIBvINzXCCSDM",
  authDomain: "cuni-auth.firebaseapp.com",
  projectId: "cuni-auth",
  storageBucket: "cuni-auth.firebaseapp.com",
  messagingSenderId: "4317183538",
  appId: "1:4317183538:web:3ecac2a9815a11332ec62b"
};
```

### Vérifier dans la console du navigateur

Ouvrez la console (F12) et vérifiez :
- S'il y a des erreurs Firebase
- Le code d'erreur exact (ex: `auth/unauthorized-domain`)

## 📝 Notes

- Le domaine `localhost` doit être explicitement ajouté dans Firebase Console
- Les changements peuvent prendre quelques minutes pour être effectifs
- Si vous utilisez un port différent (ex: `localhost:5173`), ajoutez aussi `localhost` (Firebase autorise tous les ports pour localhost)

## 🆘 Si le problème persiste

1. Vérifiez que vous utilisez bien le bon projet Firebase (`cuni-auth`)
2. Vérifiez que l'API Key dans le code correspond à celle du projet
3. Vérifiez que Google Sign-In est bien activé dans Firebase Console
4. Essayez de vider le cache du navigateur
5. Vérifiez la console du navigateur pour des erreurs plus détaillées








