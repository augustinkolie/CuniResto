# Système de Messagerie - CuniResto

## 📋 Fonctionnalités

Le système de messagerie permet la communication entre :
- **Utilisateurs et Administrateurs** : Les clients peuvent contacter les administrateurs
- **Utilisateurs entre eux** : Communication directe entre utilisateurs

### Fonctionnalités principales :
- ✅ Envoi de messages texte
- ✅ Envoi d'images (JPEG, PNG, GIF, WebP)
- ✅ Envoi de vidéos (MP4, WebM, OGG, QuickTime)
- ✅ Envoi de fichiers (PDF, Word, Excel, TXT)
- ✅ Liste des conversations
- ✅ Recherche d'utilisateurs
- ✅ Indicateurs de messages non lus
- ✅ Statut de lecture (lu/non lu)

## 🗂️ Structure Backend

### Modèles

#### Conversation (`server/models/Conversation.js`)
- `participants` : Array d'IDs utilisateurs
- `lastMessage` : Référence au dernier message
- `lastMessageAt` : Date du dernier message
- `unreadCount` : Compteur de messages non lus par utilisateur

#### Message (`server/models/Message.js`)
- `conversation` : Référence à la conversation
- `sender` : Référence à l'utilisateur expéditeur
- `content` : Contenu texte du message
- `attachments` : Array d'objets fichiers
  - `type` : 'image', 'video', 'file'
  - `url` : URL du fichier
  - `filename` : Nom original
  - `size` : Taille en bytes
  - `mimeType` : Type MIME
- `read` : Boolean (lu/non lu)
- `readAt` : Date de lecture

### Routes API (`server/routes/messages.js`)

- `GET /api/messages/conversations` - Liste des conversations
- `POST /api/messages/conversations` - Créer une conversation
- `GET /api/messages/conversations/:id/messages` - Messages d'une conversation
- `POST /api/messages/conversations/:id/messages` - Envoyer un message (avec fichiers)
- `GET /api/messages/users` - Liste des utilisateurs disponibles
- `PUT /api/messages/messages/:id/read` - Marquer comme lu

### Upload de fichiers (`server/middleware/upload.js`)

- **Limite** : 50MB par fichier
- **Types acceptés** :
  - Images : JPEG, PNG, GIF, WebP
  - Vidéos : MP4, WebM, OGG, QuickTime
  - Fichiers : PDF, Word, Excel, TXT
- **Stockage** : Dossier `uploads/` organisé par type (images/, videos/, files/)

## 🎨 Interface Frontend

### Page Messages (`src/pages/Messages.jsx`)

**Layout** :
- Colonne gauche : Liste des conversations + recherche
- Colonne droite : Zone de messages + saisie

**Fonctionnalités** :
- Recherche d'utilisateurs pour démarrer une conversation
- Affichage des messages avec support des médias
- Upload de fichiers via bouton trombone
- Prévisualisation des fichiers avant envoi
- Auto-scroll vers le dernier message
- Polling automatique pour nouveaux messages (toutes les 3 secondes)

### Accès

- **Route** : `/messages`
- **Lien navbar** : Icône MessageSquare (visible uniquement si connecté)
- **Protection** : Redirection vers `/login` si non connecté

## 🔧 Configuration

### Variables d'environnement

Aucune variable supplémentaire requise. Le système utilise :
- `MONGODB_URI` : Connexion MongoDB
- `JWT_SECRET` : Authentification
- `PORT` : Port du serveur (défaut: 8000)

### Dossiers créés automatiquement

- `uploads/images/` : Images uploadées
- `uploads/videos/` : Vidéos uploadées
- `uploads/files/` : Fichiers uploadés

## 📝 Utilisation

1. **Démarrer une conversation** :
   - Rechercher un utilisateur dans la barre de recherche
   - Cliquer sur l'utilisateur pour démarrer une conversation

2. **Envoyer un message** :
   - Taper le texte dans la zone de saisie
   - Cliquer sur l'icône trombone pour ajouter des fichiers
   - Cliquer sur l'icône envoyer

3. **Voir les fichiers** :
   - Images : Affichage direct dans le chat
   - Vidéos : Lecteur vidéo intégré
   - Fichiers : Lien de téléchargement

## 🔒 Sécurité

- ✅ Authentification requise pour toutes les routes
- ✅ Vérification que l'utilisateur fait partie de la conversation
- ✅ Validation des types de fichiers
- ✅ Limite de taille des fichiers (50MB)
- ✅ Noms de fichiers uniques pour éviter les collisions





