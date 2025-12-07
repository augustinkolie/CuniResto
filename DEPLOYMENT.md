# 🚀 Guide de Déploiement - Resto App

## Prérequis

- Node.js 16+
- npm ou yarn
- Compte sur une plateforme de déploiement

---

## 📦 Build Production

Avant de déployer, créez une version optimisée:

```bash
npm run build
```

Cela crée un dossier `dist/` avec les fichiers optimisés.

---

## 🌐 Déploiement sur Netlify

### Option 1: Via Interface Web

1. **Créer un compte** sur [netlify.com](https://netlify.com)
2. **Connecter votre repo GitHub**
3. **Configurer le build:**
   - Build command: `npm run build`
   - Publish directory: `dist`
4. **Déployer** automatiquement

### Option 2: Via CLI

```bash
# Installer Netlify CLI
npm install -g netlify-cli

# Se connecter
netlify login

# Déployer
netlify deploy --prod --dir=dist
```

---

## 🔷 Déploiement sur Vercel

### Option 1: Via Interface Web

1. **Créer un compte** sur [vercel.com](https://vercel.com)
2. **Importer votre projet**
3. **Vercel détecte automatiquement:**
   - Framework: React
   - Build command: `npm run build`
   - Output directory: `dist`
4. **Déployer**

### Option 2: Via CLI

```bash
# Installer Vercel CLI
npm install -g vercel

# Déployer
vercel --prod
```

---

## ☁️ Déploiement sur AWS Amplify

```bash
# Installer AWS Amplify CLI
npm install -g @aws-amplify/cli

# Initialiser
amplify init

# Ajouter hosting
amplify add hosting

# Publier
amplify publish
```

---

## 🐳 Déploiement avec Docker

### Créer un Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Créer un .dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.DS_Store
```

### Build et Run

```bash
# Build l'image
docker build -t resto-app .

# Lancer le conteneur
docker run -p 3000:3000 resto-app
```

---

## 📋 Checklist de Déploiement

### Avant le déploiement

- [ ] Tester localement: `npm run dev`
- [ ] Vérifier la build: `npm run build`
- [ ] Vérifier les variables d'environnement
- [ ] Tester tous les liens
- [ ] Vérifier la responsivité
- [ ] Tester l'authentification
- [ ] Vérifier les images
- [ ] Vérifier les performances

### Configuration

- [ ] Configurer le domaine personnalisé
- [ ] Configurer HTTPS/SSL
- [ ] Configurer les variables d'environnement
- [ ] Configurer les redirections
- [ ] Configurer les en-têtes de sécurité

### Après le déploiement

- [ ] Vérifier le site en production
- [ ] Tester tous les formulaires
- [ ] Vérifier les appels API
- [ ] Vérifier les performances
- [ ] Configurer les analytics
- [ ] Configurer les alertes

---

## 🔒 Variables d'Environnement

Créer un fichier `.env.production`:

```env
VITE_API_URL=https://api.example.com
VITE_APP_NAME=Resto
VITE_ENABLE_ANALYTICS=true
```

### Netlify

1. Aller dans **Site settings** → **Build & deploy** → **Environment**
2. Ajouter les variables

### Vercel

1. Aller dans **Settings** → **Environment Variables**
2. Ajouter les variables

---

## 🔗 Domaine Personnalisé

### Netlify

1. Aller dans **Site settings** → **Domain management**
2. Ajouter votre domaine
3. Configurer les DNS

### Vercel

1. Aller dans **Settings** → **Domains**
2. Ajouter votre domaine
3. Configurer les DNS

---

## 📊 Monitoring et Analytics

### Google Analytics

```javascript
// Ajouter à App.jsx
import { useEffect } from 'react'

useEffect(() => {
  // Charger Google Analytics
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=GA_ID`
  document.head.appendChild(script)
  
  window.dataLayer = window.dataLayer || []
  function gtag(){dataLayer.push(arguments)}
  gtag('js', new Date())
  gtag('config', 'GA_ID')
}, [])
```

### Sentry (Error Tracking)

```bash
npm install @sentry/react @sentry/tracing
```

```javascript
// main.jsx
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
})
```

---

## 🚨 Troubleshooting

### Build échoue

```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Variables d'environnement non chargées

- Vérifier que les variables commencent par `VITE_`
- Redémarrer le serveur de développement
- Vérifier le fichier `.env`

### Styles Tailwind ne s'appliquent pas

```bash
# Reconstruire
npm run build

# Vérifier tailwind.config.js
# Vérifier postcss.config.js
```

### API non accessible

- Vérifier l'URL de l'API
- Vérifier les CORS
- Vérifier les variables d'environnement
- Vérifier la connexion réseau

---

## 📈 Optimisation des Performances

### Code Splitting

```javascript
import { lazy, Suspense } from 'react'

const Home = lazy(() => import('./pages/Home'))

<Suspense fallback={<Loading />}>
  <Home />
</Suspense>
```

### Image Optimization

```javascript
// Utiliser des images optimisées
<img 
  src="image.webp" 
  alt="description"
  loading="lazy"
  width="400"
  height="300"
/>
```

### Minification

Vite minifie automatiquement en production.

---

## 🔐 Sécurité

### Headers de Sécurité

Ajouter un fichier `_headers` (Netlify):

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
```

### Redirection HTTPS

Netlify et Vercel redirigent automatiquement HTTP vers HTTPS.

---

## 📞 Support

Pour toute question:
- Email: augustinkolie54@gmail.com
- Téléphone: 610 85 00 29

---

**Bon déploiement! 🎉**
