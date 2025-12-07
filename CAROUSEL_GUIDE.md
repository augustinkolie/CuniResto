# 🎠 Guide du Carousel

## Vue d'ensemble

Le Carousel est un composant de présentation qui affiche 5 images qui glissent automatiquement avec:
- ⬅️ Flèche gauche pour aller au slide précédent
- ➡️ Flèche droite pour aller au slide suivant
- 🔵 Points de navigation en bas
- 🔄 Auto-play toutes les 5 secondes
- 🔢 Compteur de slides en haut à droite

## Fonctionnalités

### Auto-play
- Les slides changent automatiquement toutes les 5 secondes
- L'auto-play s'arrête quand vous cliquez sur une flèche ou un point
- L'auto-play reprend après 10 secondes d'inactivité

### Navigation
- **Flèches**: Cliquez sur les flèches pour naviguer
- **Points**: Cliquez sur un point pour aller directement à ce slide
- **Clavier**: (À ajouter) Utilisez les touches fléchées

### Responsive
- Adapté pour mobile, tablette et desktop
- Images optimisées pour tous les écrans
- Texte redimensionné automatiquement

## Personnalisation

### Changer les images

Éditez `src/components/Carousel.jsx`:

```javascript
const slides = [
  {
    id: 1,
    image: 'votre-url-image.jpg',
    title: 'Titre du slide',
    description: 'Description du slide',
    buttonText: 'Texte du bouton',
  },
  // ... autres slides
]
```

### Changer la vitesse d'auto-play

```javascript
// Ligne 52: Changer 5000 (5 secondes)
setInterval(() => {
  setCurrentSlide((prev) => (prev + 1) % slides.length)
}, 5000) // ← Modifier cette valeur
```

### Changer les couleurs

Éditez les classes Tailwind:
- `bg-accent` → Couleur du bouton
- `bg-white/30` → Couleur des flèches
- `from-black/60` → Couleur du gradient

## Utilisation

### Dans Home.jsx
```jsx
import Carousel from '../components/Carousel'

export default function Home() {
  return (
    <div>
      <Carousel />
      {/* Autres sections */}
    </div>
  )
}
```

### Utiliser des images locales

Créez un dossier `public/images/` et placez vos images:
```
public/
└── images/
    ├── slide1.jpg
    ├── slide2.jpg
    ├── slide3.jpg
    ├── slide4.jpg
    └── slide5.jpg
```

Puis mettez à jour les URLs:
```javascript
image: '/images/slide1.jpg'
```

## Améliorations Possibles

- [ ] Ajouter des transitions avec Framer Motion
- [ ] Ajouter la navigation au clavier
- [ ] Ajouter des gestes tactiles (swipe)
- [ ] Ajouter des animations de texte
- [ ] Ajouter des vidéos au lieu d'images
- [ ] Ajouter des appels à l'action dynamiques
- [ ] Ajouter des indicateurs de progression

## Dépannage

### Les images ne s'affichent pas
- Vérifiez que l'URL est correcte
- Vérifiez les permissions CORS
- Utilisez des images HTTPS

### Le carousel ne glisse pas
- Vérifiez que JavaScript est activé
- Vérifiez la console pour les erreurs
- Vérifiez que le composant est bien importé

### Les points ne fonctionnent pas
- Vérifiez que le nombre de points correspond au nombre de slides
- Vérifiez que la fonction `goToSlide` est bien appelée

## Performance

- Les images sont chargées en arrière-plan
- Les transitions utilisent CSS pour la performance
- Pas de re-render inutile grâce à `useEffect`

## Accessibilité

- Les boutons ont des labels ARIA
- Les images ont des alt text
- Navigation au clavier (à ajouter)
- Contraste suffisant

## Exemple Complet

```jsx
import Carousel from '../components/Carousel'

export default function Home() {
  return (
    <div>
      {/* Carousel pleine hauteur */}
      <Carousel />
      
      {/* Autres sections */}
      <section>
        <h2>Autres contenus</h2>
      </section>
    </div>
  )
}
```

## Support

Pour toute question ou problème:
- Email: augustinkolie54@gmail.com
- Téléphone: 610 85 00 29
