# 📖 Guide des Nouvelles Fonctionnalités

## 🚀 Démarrage Rapide

### 1. Démarrer l'application

**Terminal 1 - Backend :**
```bash
npm run server:dev
```
Le serveur démarre sur `http://localhost:8000`

**Terminal 2 - Frontend :**
```bash
npm run dev
```
L'application démarre sur `http://localhost:5173` (ou le port indiqué)

---

## 🎯 Où Trouver Chaque Fonctionnalité

### 1. 📱 **Expérience Client Immersive & Stories**

**📍 Localisation :**
- **Page d'accueil** (`/`) - Section "Expérience Immersive"
- Scroll vers le bas après le carousel principal

**🎬 Comment tester :**
1. Allez sur la page d'accueil
2. Descendez jusqu'à la section "Expérience Immersive" (fond sombre avec vidéos)
3. Cliquez sur le bouton **"Voir les Stories"** (bouton orange avec icône Sparkles)
4. Les stories s'ouvrent en plein écran
5. Utilisez les flèches gauche/droite ou cliquez sur les barres de progression pour naviguer
6. Pour les vidéos : utilisez les contrôles play/pause et volume

**✨ Fonctionnalités :**
- Stories avec images et vidéos
- Auto-play avec barre de progression
- Navigation par flèches ou clic
- Contrôles vidéo (play/pause, volume)

---

### 2. 🎥 **Vidéos du Chef Préparant les Plats**

**📍 Localisation :**
- **Page détail produit** (`/product/:id`)
- Section "Vidéo du Chef" (si le produit a une vidéo)

**🎬 Comment tester :**
1. Allez sur `/products` ou `/menu`
2. Cliquez sur un produit
3. Si le produit a une vidéo (`chefVideo`), elle apparaît après la description
4. Survolez la vidéo pour voir les contrôles
5. Cliquez pour play/pause
6. Utilisez les boutons volume et plein écran

**💡 Note :** Pour ajouter une vidéo à un produit, ajoutez le champ `chefVideo` dans les données du produit :
```javascript
{
  id: 1,
  name: "Nouilles Délicieuses",
  chefVideo: "https://votre-url-video.mp4",
  // ... autres champs
}
```

---

### 3. 📸 **Stories/Réels Intégrés**

**📍 Localisation :**
- **Page d'accueil** - Bouton "Voir les Stories" dans la section immersive
- Ou directement via le composant Stories

**🎬 Comment tester :**
1. Sur la page d'accueil, section "Expérience Immersive"
2. Cliquez sur **"Voir les Stories"**
3. Interface plein écran avec :
   - Barres de progression en haut
   - Navigation par flèches
   - Contrôles vidéo (si vidéo)
   - Informations du story en bas

**✨ Fonctionnalités :**
- Support images et vidéos
- Auto-play (5 secondes par story)
- Navigation intuitive
- Design moderne type Instagram Stories

---

### 4. 🔍 **Optimisation SEO & Avis Google**

**📍 Localisation :**
- **Toutes les pages** - Meta tags automatiques
- **Page d'accueil** - Section "Avis Google" (après la section immersive)

**🎬 Comment tester :**

**SEO :**
1. Ouvrez les outils de développement (F12)
2. Onglet "Elements" → Cherchez `<head>`
3. Vérifiez les meta tags :
   - `<meta name="description">`
   - `<meta property="og:title">`
   - `<meta property="og:image">`
   - `<script type="application/ld+json">` (Structured Data)

**Avis Google :**
1. Sur la page d'accueil, descendez jusqu'à la section "Avis Google"
2. Vous verrez :
   - Note moyenne avec étoiles
   - Carousel d'avis clients
   - Lien vers Google Maps
   - Navigation entre avis

**💡 Configuration :**
Pour utiliser les vrais avis Google, ajoutez dans `.env` :
```env
VITE_GOOGLE_PLACES_API_KEY=votre_cle_api
```
Sinon, des avis mock sont affichés pour le développement.

---

### 5. 🚫 **Mode "Allergies" (Filtres)**

**📍 Localisation :**
- **Page Produits** (`/products`)
- Bouton "Mode Allergies" dans la barre de filtres (en haut)

**🎬 Comment tester :**
1. Allez sur `/products`
2. Cliquez sur le bouton **"Mode Allergies"** (avec icône AlertCircle)
3. Un panneau s'ouvre avec 8 types d'allergies :
   - 🌾 Gluten
   - 🥛 Lactose
   - 🥜 Noix
   - 🦐 Fruits de mer
   - 🥚 Œufs
   - 🫘 Soja
   - 🥜 Arachides
   - 🐟 Poisson
4. Sélectionnez une ou plusieurs allergies
5. Les plats contenant ces allergènes sont automatiquement masqués
6. Le compteur affiche le nombre de plats disponibles

**✨ Fonctionnalités :**
- Filtrage en temps réel
- Compteur de plats disponibles
- Badge indiquant le nombre d'allergies sélectionnées
- Bouton "Réinitialiser les filtres"

**💡 Note :** Pour que les produits soient filtrés, ajoutez le champ `allergens` :
```javascript
{
  id: 1,
  name: "Nouilles",
  allergens: ["gluten", "eggs"], // Liste des allergènes
  // ... autres champs
}
```

---

## 🗺️ Navigation Complète

### Routes Principales :

| Route | Description | Fonctionnalités |
|-------|-------------|----------------|
| `/` | Page d'accueil | Carousel, Stats, Produits, Section Immersive, Avis Google |
| `/products` | Liste des produits | Filtre Allergies, Recherche, Tri |
| `/product/:id` | Détail produit | Vidéo Chef, Commentaires, Produits similaires |
| `/menu` | Menu | Navigation par catégories |
| `/cart` | Panier | Gestion des commandes |
| `/profile` | Profil | Commandes, Réservations, Favoris |
| `/loyalty` | Fidélité | Points, Récompenses, Parrainage |

---

## 🎨 Points d'Accès Visuels

### Page d'Accueil (`/`) :

```
┌─────────────────────────────────────┐
│  🎠 CAROUSEL (plein écran)          │
├─────────────────────────────────────┤
│  📊 STATISTIQUES                    │
├─────────────────────────────────────┤
│  🍽️ PRODUITS VEDETTES              │
├─────────────────────────────────────┤
│  🎯 MISSION/VISION                  │
├─────────────────────────────────────┤
│  💎 VALEURS                         │
├─────────────────────────────────────┤
│  ⭐ POURQUOI CUNIRESTO              │
├─────────────────────────────────────┤
│  💬 TÉMOIGNAGES                     │
├─────────────────────────────────────┤
│  🎥 EXPÉRIENCE IMMERSIVE            │ ← NOUVEAU !
│  └─ Vidéos du chef                  │
│  └─ Bouton "Voir les Stories"      │
├─────────────────────────────────────┤
│  ⭐ AVIS GOOGLE                      │ ← NOUVEAU !
├─────────────────────────────────────┤
│  🎉 CTA FINAL                       │
└─────────────────────────────────────┘
```

### Page Produits (`/products`) :

```
┌─────────────────────────────────────┐
│  🔍 BARRE DE RECHERCHE              │
├─────────────────────────────────────┤
│  🚫 MODE ALLERGIES  │  📂 CATÉGORIES│ ← NOUVEAU !
│  │  🔄 TRI          │  📊 VUE        │
├─────────────────────────────────────┤
│  📦 LISTE DES PRODUITS               │
│  (filtrés selon allergies)           │
└─────────────────────────────────────┘
```

### Page Détail Produit (`/product/:id`) :

```
┌─────────────────────────────────────┐
│  🖼️ IMAGE PRODUIT                   │
├─────────────────────────────────────┤
│  📝 DESCRIPTION                     │
├─────────────────────────────────────┤
│  🎥 VIDÉO DU CHEF                   │ ← NOUVEAU !
│  (si disponible)                    │
├─────────────────────────────────────┤
│  ⚙️ INFORMATIONS                    │
│  (Temps, Catégorie)                 │
├─────────────────────────────────────┤
│  🛒 AJOUT AU PANIER                 │
├─────────────────────────────────────┤
│  💬 COMMENTAIRES                    │
│  (avec J'aime et Réponses)          │
├─────────────────────────────────────┤
│  🔗 PRODUITS SIMILAIRES             │
└─────────────────────────────────────┘
```

---

## 🧪 Tests Recommandés

### 1. **Stories**
- [ ] Ouvrir les stories depuis la page d'accueil
- [ ] Naviguer avec les flèches
- [ ] Cliquer sur les barres de progression
- [ ] Tester les contrôles vidéo (play/pause, volume)

### 2. **Vidéos du Chef**
- [ ] Aller sur un produit
- [ ] Vérifier l'affichage de la vidéo (si disponible)
- [ ] Tester les contrôles (play, pause, volume, plein écran)
- [ ] Vérifier le responsive (mobile/tablette)

### 3. **Mode Allergies**
- [ ] Ouvrir le filtre allergies
- [ ] Sélectionner plusieurs allergies
- [ ] Vérifier que les plats sont filtrés
- [ ] Vérifier le compteur de plats disponibles
- [ ] Réinitialiser les filtres

### 4. **SEO**
- [ ] Vérifier les meta tags dans le code source
- [ ] Tester avec Google Rich Results Test
- [ ] Vérifier les données structurées (JSON-LD)

### 5. **Avis Google**
- [ ] Voir la section avis sur la page d'accueil
- [ ] Naviguer entre les avis
- [ ] Vérifier l'affichage des notes et commentaires

---

## 🔧 Configuration Avancée

### Ajouter des Vidéos aux Produits

Dans `src/data/mockData.js` ou via l'API, ajoutez :
```javascript
{
  id: 1,
  name: "Nouilles Délicieuses",
  chefVideo: "https://votre-serveur.com/videos/nouilles.mp4",
  // ...
}
```

### Ajouter des Allergènes aux Produits

```javascript
{
  id: 1,
  name: "Nouilles",
  allergens: ["gluten", "eggs", "soy"],
  // ...
}
```

### Configurer les Avis Google

1. Créez un compte Google Cloud
2. Activez l'API Places
3. Créez une clé API
4. Ajoutez dans `.env` :
```env
VITE_GOOGLE_PLACES_API_KEY=votre_cle_api
VITE_GOOGLE_PLACE_ID=ChIJN1t_tDeuEmsRUsoyG83frY4
```

---

## 📱 Responsive

Toutes les fonctionnalités sont **100% responsive** :
- ✅ Mobile (< 640px)
- ✅ Tablette (640px - 1024px)
- ✅ Desktop (> 1024px)

---

## 🐛 Dépannage

### Les stories ne s'ouvrent pas ?
- Vérifiez que le composant `Stories` est bien importé dans `Home.jsx`
- Vérifiez la console pour les erreurs

### Les vidéos ne se chargent pas ?
- Vérifiez que les URLs des vidéos sont valides
- Vérifiez les CORS si les vidéos sont sur un autre domaine

### Le filtre allergies ne fonctionne pas ?
- Vérifiez que les produits ont le champ `allergens`
- Vérifiez la console pour les erreurs

### Les avis Google ne s'affichent pas ?
- Utilisez les avis mock (par défaut)
- Ou configurez la clé API Google Places

---

## 📞 Support

Si vous rencontrez des problèmes :
1. Vérifiez la console du navigateur (F12)
2. Vérifiez les logs du serveur
3. Vérifiez que toutes les dépendances sont installées (`npm install`)

---

**🎉 Profitez de toutes ces nouvelles fonctionnalités !**


