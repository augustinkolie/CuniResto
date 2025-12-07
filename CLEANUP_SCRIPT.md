# 🧹 Nettoyage du Projet - Fichiers à Supprimer

## ❌ Dossiers à Supprimer

```
pratique/                    # Ancien code PHP (SUPPRIMER)
config/                      # Configuration Django (SUPPRIMER)
pratique_app/                # Application Django (SUPPRIMER)
.qodo/                       # Fichiers temporaires (SUPPRIMER)
```

## ❌ Fichiers à Supprimer

### Fichiers Django
```
manage.py                    # Gestion Django (SUPPRIMER)
```

### Fichiers de Documentation Inutiles
```
GETTING_STARTED.md           # (SUPPRIMER)
MIGRATION_SUMMARY.md         # (SUPPRIMER)
DEPLOYMENT.md                # (SUPPRIMER)
CLEANUP.md                   # (SUPPRIMER)
PROJECT_SUMMARY.txt          # (SUPPRIMER)
FINAL_SUMMARY.md             # (SUPPRIMER)
CAROUSEL_GUIDE.md            # (SUPPRIMER)
CAROUSEL_IMPLEMENTATION.md   # (SUPPRIMER)
CAROUSEL_COMPLETE.md         # (SUPPRIMER)
CAROUSEL_SUMMARY.txt         # (SUPPRIMER)
CAROUSEL_FIXES.md            # (SUPPRIMER)
AJOUTER_IMAGE_SANDWICH.md    # (SUPPRIMER)
IMAGE_SANDWICH_UPDATE.md     # (SUPPRIMER)
MIGRATION_SUMMARY.md         # (SUPPRIMER)
```

## ✅ Fichiers à Conserver

### Configuration Essentiels
```
package.json                 # Dépendances (GARDER)
vite.config.js              # Config Vite (GARDER)
tailwind.config.js          # Config Tailwind (GARDER)
postcss.config.js           # Config PostCSS (GARDER)
jsconfig.json               # Config JS (GARDER)
.eslintrc.cjs               # Config ESLint (GARDER)
.gitignore                  # Git ignore (GARDER)
.env.example                # Variables env (GARDER)
vitest.config.js            # Config tests (GARDER)
index.html                  # HTML principal (GARDER)
```

### Code Source
```
src/                        # Code React (GARDER)
public/                     # Assets publics (GARDER)
assets/                     # Assets (GARDER)
images/                     # Images (GARDER)
```

### Documentation Essentielle
```
README.md                   # Documentation principale (GARDER)
START_HERE.md              # Guide démarrage (GARDER)
```

---

## 📋 Commandes de Nettoyage

### Windows (PowerShell)
```powershell
# Supprimer les dossiers
Remove-Item -Recurse -Force "pratique"
Remove-Item -Recurse -Force "config"
Remove-Item -Recurse -Force "pratique_app"
Remove-Item -Recurse -Force ".qodo"

# Supprimer les fichiers
Remove-Item "manage.py"
Remove-Item "GETTING_STARTED.md"
Remove-Item "MIGRATION_SUMMARY.md"
Remove-Item "DEPLOYMENT.md"
Remove-Item "CLEANUP.md"
Remove-Item "PROJECT_SUMMARY.txt"
Remove-Item "FINAL_SUMMARY.md"
Remove-Item "CAROUSEL_GUIDE.md"
Remove-Item "CAROUSEL_IMPLEMENTATION.md"
Remove-Item "CAROUSEL_COMPLETE.md"
Remove-Item "CAROUSEL_SUMMARY.txt"
Remove-Item "CAROUSEL_FIXES.md"
Remove-Item "AJOUTER_IMAGE_SANDWICH.md"
Remove-Item "IMAGE_SANDWICH_UPDATE.md"
```

### Windows (CMD)
```cmd
REM Supprimer les dossiers
rmdir /s /q "pratique"
rmdir /s /q "config"
rmdir /s /q "pratique_app"
rmdir /s /q ".qodo"

REM Supprimer les fichiers
del "manage.py"
del "GETTING_STARTED.md"
del "MIGRATION_SUMMARY.md"
del "DEPLOYMENT.md"
del "CLEANUP.md"
del "PROJECT_SUMMARY.txt"
del "FINAL_SUMMARY.md"
del "CAROUSEL_GUIDE.md"
del "CAROUSEL_IMPLEMENTATION.md"
del "CAROUSEL_COMPLETE.md"
del "CAROUSEL_SUMMARY.txt"
del "CAROUSEL_FIXES.md"
del "AJOUTER_IMAGE_SANDWICH.md"
del "IMAGE_SANDWICH_UPDATE.md"
```

### Linux/Mac
```bash
# Supprimer les dossiers
rm -rf pratique
rm -rf config
rm -rf pratique_app
rm -rf .qodo

# Supprimer les fichiers
rm manage.py
rm GETTING_STARTED.md
rm MIGRATION_SUMMARY.md
rm DEPLOYMENT.md
rm CLEANUP.md
rm PROJECT_SUMMARY.txt
rm FINAL_SUMMARY.md
rm CAROUSEL_GUIDE.md
rm CAROUSEL_IMPLEMENTATION.md
rm CAROUSEL_COMPLETE.md
rm CAROUSEL_SUMMARY.txt
rm CAROUSEL_FIXES.md
rm AJOUTER_IMAGE_SANDWICH.md
rm IMAGE_SANDWICH_UPDATE.md
```

---

## ✅ Après le Nettoyage

Votre structure sera:
```
blague2/
├── src/                    # Code React
├── public/                 # Assets publics
├── assets/                 # Assets
├── images/                 # Images
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json
├── .eslintrc.cjs
├── .gitignore
├── .env.example
├── vitest.config.js
├── index.html
├── README.md
├── START_HERE.md
└── CLEANUP_SCRIPT.md
```

---

## 🚀 Après le Nettoyage

```bash
npm install
npm run dev
```

**Projet prêt et épuré! 🎉**
