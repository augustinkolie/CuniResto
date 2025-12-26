# Guide d'accès à la page Administrateur

## 🚀 Comment accéder à la page Admin

### Méthode 1 : Créer un compte administrateur automatiquement

1. **Créer un utilisateur admin** :
   ```bash
   npm run create-admin
   ```

2. **Identifiants par défaut** :
   - Email : `admin@cuniresto.com`
   - Mot de passe : `admin123456`

3. **Se connecter** :
   - Allez sur `/login`
   - Connectez-vous avec les identifiants ci-dessus
   - L'icône Admin (🏆) apparaîtra dans la navbar
   - Cliquez sur l'icône ou allez sur `/admin`

### Méthode 2 : Promouvoir un utilisateur existant

Si vous avez déjà un compte utilisateur, vous pouvez le promouvoir en admin :

1. **Via MongoDB directement** :
   ```javascript
   // Dans MongoDB shell ou Compass
   db.users.updateOne(
     { email: "votre-email@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Ou utiliser le script** :
   - Le script `create-admin` met automatiquement à jour un utilisateur existant s'il utilise le même email

### Méthode 3 : Créer un admin avec variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
ADMIN_EMAIL=votre-email@example.com
ADMIN_PASSWORD=votre-mot-de-passe-securise
ADMIN_NOM=VotreNom
ADMIN_PRENOM=VotrePrenom
```

Puis exécutez :
```bash
npm run create-admin
```

## 📍 Accès à la page Admin

Une fois connecté en tant qu'admin :

1. **Via la navbar** :
   - L'icône 🏆 (Award) apparaît dans la navbar
   - Cliquez dessus pour accéder à `/admin`

2. **Via l'URL directe** :
   - Allez sur `http://localhost:3000/admin`
   - Si vous n'êtes pas admin, vous serez redirigé vers la page d'accueil

## 🔒 Sécurité

- ⚠️ **Changez le mot de passe par défaut** après la première connexion
- ⚠️ Ne partagez pas les identifiants admin
- ⚠️ La page admin est protégée : seuls les utilisateurs avec `role: 'admin'` peuvent y accéder

## 🛠️ Fonctionnalités de la page Admin

- **Dashboard** : Statistiques et graphiques
- **Produits** : Gestion complète (créer, modifier, supprimer)
- **Réservations** : Voir toutes les réservations
- **Analytiques** : Graphiques et tendances

## ❓ Dépannage

**Problème** : L'icône Admin n'apparaît pas
- Vérifiez que votre compte a bien le rôle `admin`
- Déconnectez-vous et reconnectez-vous
- Vérifiez dans la console du navigateur s'il y a des erreurs

**Problème** : Redirection vers la page d'accueil
- Votre compte n'a pas le rôle admin
- Exécutez `npm run create-admin` pour créer/promouvoir un admin





