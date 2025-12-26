# 📦 Guide d'accès aux fonctionnalités de livraison

## 🛒 Pour les UTILISATEURS

### 1. **Sélection du mode de livraison** (Lors de la commande)

**📍 Où :** Page Panier (`/cart`)

**🔍 Comment y accéder :**
1. Ajoutez des articles à votre panier
2. Cliquez sur "Passer la commande"
3. Le panneau de paiement s'ouvre
4. **En haut du panneau**, vous verrez le sélecteur de mode de livraison avec 3 options :
   - ⚡ **Express** (15-20 min) - 5000 GNF
   - 🕐 **Standard** (30-45 min) - 3000 GNF
   - 🏪 **Click & Collect** (20 min) - Gratuit

**✨ Fonctionnalités visibles :**
- Estimation automatique du temps de livraison
- Calcul automatique des frais de livraison
- Mise à jour du total en temps réel

---

### 2. **Informations de livraison dans le profil**

**📍 Où :** Page Profil (`/profile`)

**🔍 Comment y accéder :**
1. Connectez-vous à votre compte
2. Cliquez sur votre profil (icône utilisateur en haut à droite)
3. Allez dans l'onglet **"Commandes"**
4. Pour chaque commande, vous verrez :
   - Un bouton **"Suivre la livraison"** (avec icône camion)
   - Une **carte bleue** avec les informations de livraison :
     - ⏱️ Temps estimé
     - 📦 Mode de livraison
     - 📍 Adresse
     - 🟢 Statut de livraison (badge coloré)

---

### 3. **Page de suivi détaillée**

**📍 Où :** Page de suivi (`/order/:orderId/tracking`)

**🔍 Comment y accéder :**
1. Depuis votre profil, onglet "Commandes"
2. Cliquez sur **"Suivre la livraison"** sur une commande
3. OU directement via l'URL : `/order/VOTRE_ORDER_ID/tracking`

**✨ Fonctionnalités visibles :**
- 📊 Timeline complète avec 8 étapes :
  - En attente
  - En préparation
  - Prête
  - Livreur assigné
  - Récupérée
  - En route
  - Arrivée
  - Livrée
- 📍 Historique des mises à jour avec timestamps
- 👤 Informations du livreur (si assigné)
- 📱 Numéro de téléphone du livreur
- ⏱️ Temps estimé vs temps réel

---

## 👨‍💼 Pour les ADMINISTRATEURS

### 4. **Gestion des livraisons**

**📍 Où :** Page Admin (`/admin`)

**🔍 Comment y accéder :**
1. Connectez-vous en tant qu'administrateur
2. Allez sur `/admin`
3. Dans le menu de navigation, cliquez sur l'onglet **"Livraisons"** (icône 🚚 camion)

**✨ Fonctionnalités disponibles :**

#### 📋 Liste des livraisons
- Toutes les livraisons avec leurs détails
- Mise à jour automatique toutes les 30 secondes

#### 🔍 Recherche et filtres
- **Barre de recherche** : Recherchez par :
  - Numéro de commande
  - Nom du client
  - Email du client
  - Adresse de livraison
- **Filtre par statut** : Sélectionnez un statut spécifique :
  - Tous les statuts
  - En attente
  - En préparation
  - Prête
  - Assignée
  - Récupérée
  - En route
  - Arrivée
  - Livrée

#### ⚙️ Actions disponibles
Pour chaque livraison, selon son statut :

- **En attente** → Bouton "En préparation"
- **En préparation** → Bouton "Prête"
- **Prête** → Bouton "Assigner livreur"
- **Assignée** → Bouton "Récupérée"
- **Récupérée** → Bouton "En route"
- **En route** → Boutons "Arrivée" et "Livrée"
- **Bouton "Appeler"** : Appel direct au client (si numéro disponible)

#### 📊 Informations affichées
Pour chaque livraison :
- Numéro de commande
- Nom du client
- Adresse de livraison
- Temps estimé
- Mode de livraison (Express/Standard/Click & Collect)
- Statut actuel (badge coloré)
- Livreur assigné (si applicable)
- Dernière mise à jour

---

## 🔔 Notifications automatiques

Les notifications SMS/WhatsApp sont envoyées automatiquement :
- ✅ Lors de la création de la commande
- ✅ À chaque changement de statut
- ✅ Quand un livreur est assigné
- ✅ Quand la commande est en route
- ✅ Quand la commande est livrée

*(Actuellement en mode simulation - logs dans la console)*

---

## 🗺️ Résumé des routes

| Fonctionnalité | Route | Accès |
|---------------|-------|-------|
| Sélecteur de livraison | `/cart` | Public (utilisateur connecté) |
| Profil avec livraisons | `/profile?tab=orders` | Utilisateur connecté |
| Suivi détaillé | `/order/:orderId/tracking` | Utilisateur connecté |
| Gestion admin | `/admin` (onglet Livraisons) | Admin uniquement |

---

## 💡 Astuces

1. **Pour tester rapidement :**
   - Créez une commande depuis le panier
   - Allez dans votre profil → Onglet Commandes
   - Cliquez sur "Suivre la livraison"
   - En tant qu'admin, allez dans Admin → Livraisons pour gérer

2. **Mode Click & Collect :**
   - Gratuit
   - Le client récupère au restaurant
   - Temps estimé : 20 minutes

3. **Suivi en temps réel :**
   - La page de suivi se met à jour automatiquement toutes les 10 secondes
   - L'interface admin se met à jour toutes les 30 secondes

---

## 🐛 Dépannage

**Je ne vois pas le sélecteur de mode de livraison :**
- Vérifiez que vous avez des articles dans votre panier
- Cliquez sur "Passer la commande"
- Le sélecteur apparaît en haut du panneau de paiement

**Je ne vois pas les informations de livraison dans mon profil :**
- Vérifiez que vous avez des commandes
- Allez dans l'onglet "Commandes" (pas "Tableau de bord")
- Les informations apparaissent sous chaque commande

**L'onglet "Livraisons" n'apparaît pas dans l'admin :**
- Vérifiez que vous êtes connecté en tant qu'administrateur
- L'onglet devrait être entre "Parrainages" et "Analytiques"
- Rechargez la page si nécessaire

