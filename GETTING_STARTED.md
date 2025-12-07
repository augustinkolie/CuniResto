# Guide de Démarrage - Resto App

## 🎯 Qu'est-ce qui a changé?

Votre ancien projet PHP/Django a été complètement transformé en une **application React moderne** avec:

✅ **React 18** - Framework JavaScript moderne
✅ **Vite** - Bundler ultra-rapide
✅ **Tailwind CSS** - Styling utilitaire
✅ **React Router** - Navigation fluide
✅ **Lucide Icons** - Icônes professionnelles
✅ **Context API** - Gestion d'état simple

## 📂 Ancienne Structure (Supprimée)

Les fichiers suivants ont été remplacés:
- ❌ `pratique/connexion.php`
- ❌ `pratique/connexion-tra.php`
- ❌ `pratique/deconnexion.php`
- ❌ `pratique/pratique.php`
- ❌ `pratique/panier.php`
- ❌ `pratique/categorie.php`
- ❌ `pratique/cat-*.php`
- ❌ `pratique/detail-*.php`
- ❌ `config/` (Django)
- ❌ `pratique_app/` (Django)

## 🆕 Nouvelle Structure

```
blague2/
├── src/
│   ├── components/        # Composants réutilisables
│   ├── context/          # Gestion d'état (Auth, Cart)
│   ├── pages/            # Pages de l'application
│   ├── data/             # Données mock
│   ├── App.jsx           # Composant racine
│   ├── main.jsx          # Point d'entrée
│   └── index.css         # Styles globaux
├── index.html            # HTML principal
├── package.json          # Dépendances
├── vite.config.js        # Config Vite
├── tailwind.config.js    # Config Tailwind
└── README.md             # Documentation
```

## 🚀 Démarrage Rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Lancer le serveur de développement
```bash
npm run dev
```

L'app s'ouvrira automatiquement sur `http://localhost:3000`

### 3. Build pour la production
```bash
npm run build
```

## 📖 Pages Disponibles

| URL | Description |
|-----|-------------|
| `/` | Accueil avec produits en vedette |
| `/categories` | Toutes les catégories |
| `/category/:slug` | Produits d'une catégorie |
| `/product/:id` | Détail d'un produit |
| `/cart` | Panier d'achat |
| `/login` | Connexion/Inscription |
| `/reservation` | Réservation de table |

## 🔐 Authentification

### Fonctionnalités:
- Inscription avec validation
- Connexion sécurisée
- Persistance avec localStorage
- Déconnexion

### Validation:
- Email valide requis
- Mot de passe minimum 8 caractères
- Confirmation du mot de passe

## 🛒 Panier

### Fonctionnalités:
- Ajouter/Supprimer des produits
- Modifier les quantités
- Calcul automatique du total
- Persistance avec localStorage

## 🎨 Personnalisation

### Couleurs (tailwind.config.js)
```javascript
colors: {
  primary: '#FF6B35',      // Orange
  secondary: '#004E89',    // Bleu
  accent: '#F7B801',       // Jaune
}
```

### Données (src/data/mockData.js)
Modifiez les produits, catégories et chefs ici.

## 🔗 Intégration Backend

Pour connecter à un vrai backend:

1. **Remplacer les données mock** par des appels API
2. **Utiliser axios** pour les requêtes HTTP
3. **Mettre à jour les contextes** pour les appels API

Exemple:
```javascript
// Avant (mock)
const products = mockProducts

// Après (API)
const [products, setProducts] = useState([])
useEffect(() => {
  axios.get('/api/products')
    .then(res => setProducts(res.data))
}, [])
```

## 📱 Responsive Design

L'app est optimisée pour:
- 📱 Mobile (< 768px)
- 📱 Tablette (768px - 1024px)
- 💻 Desktop (> 1024px)

## 🐛 Dépannage

### Port 3000 déjà utilisé?
```bash
npm run dev -- --port 3001
```

### Erreurs de dépendances?
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind CSS ne fonctionne pas?
```bash
npm run build
# Vérifiez que postcss.config.js existe
```

## 📚 Ressources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [Lucide Icons](https://lucide.dev)

## 🎯 Prochaines Étapes

1. **Connecter à un backend** (Node.js, Django, etc.)
2. **Ajouter des images réelles** pour les produits
3. **Implémenter le paiement** (Stripe, PayPal)
4. **Ajouter des animations** (Framer Motion)
5. **Déployer** (Netlify, Vercel)

## ✨ Améliorations Possibles

- [ ] Système de notation/avis complet
- [ ] Recherche et filtrage avancés
- [ ] Wishlist/Favoris
- [ ] Historique des commandes
- [ ] Notifications en temps réel
- [ ] Dark mode
- [ ] Multi-langue

## 📞 Support

Pour toute question:
- Email: augustinkolie54@gmail.com
- Téléphone: 610 85 00 29
