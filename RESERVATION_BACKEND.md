# Backend des Réservations - Documentation

## 📋 Vue d'ensemble

Le système de réservation est maintenant entièrement intégré avec MongoDB et offre une gestion complète des réservations de tables.

## 🗄️ Modèle de Données

### Schema Reservation

```javascript
{
  user: ObjectId (référence User, optionnel),
  nom: String (requis),
  prenom: String (requis),
  email: String (requis, validé),
  telephone: String (requis),
  date: Date (requis),
  time: String (requis, format HH:MM),
  guests: Number (requis, 1-20),
  message: String (optionnel, max 500 caractères),
  status: String (enum: 'pending', 'confirmed', 'cancelled', 'completed', défaut: 'pending'),
  createdAt: Date (automatique),
  updatedAt: Date (automatique)
}
```

### Index MongoDB

- `{ date: 1, time: 1 }` - Pour les recherches par date/heure
- `{ user: 1 }` - Pour les réservations d'un utilisateur
- `{ status: 1 }` - Pour filtrer par statut

## 🛣️ Routes API

### POST `/api/reservations`
**Créer une réservation**

- **Authentification**: Optionnelle (si token fourni, l'utilisateur est lié)
- **Body**:
  ```json
  {
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean@example.com",
    "telephone": "+224 XXX XXX XXX",
    "date": "2024-12-25",
    "time": "19:00",
    "guests": 4,
    "message": "Anniversaire" // optionnel
  }
  ```

- **Validations**:
  - ✅ Tous les champs requis remplis
  - ✅ Email valide
  - ✅ Date dans le futur
  - ✅ Heure dans les horaires (11h-23h)
  - ✅ Date/heure pas dans le passé
  - ✅ Nombre de personnes entre 1 et 20
  - ✅ Maximum 10 réservations par créneau de 30 minutes

- **Réponse succès** (201):
  ```json
  {
    "success": true,
    "message": "Réservation créée avec succès",
    "reservation": { ... }
  }
  ```

### GET `/api/reservations/my-reservations`
**Obtenir les réservations de l'utilisateur connecté**

- **Authentification**: Requise
- **Réponse**:
  ```json
  {
    "success": true,
    "reservations": [ ... ]
  }
  ```

### GET `/api/reservations`
**Obtenir toutes les réservations (Admin)**

- **Authentification**: Requise (Admin uniquement)
- **Query params**:
  - `status`: Filtrer par statut (pending, confirmed, cancelled, completed)
  - `date`: Filtrer par date (YYYY-MM-DD)
  - `page`: Numéro de page (défaut: 1)
  - `limit`: Nombre par page (défaut: 50)

- **Réponse**:
  ```json
  {
    "success": true,
    "reservations": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 100,
      "pages": 2
    }
  }
  ```

### PUT `/api/reservations/:id/status`
**Mettre à jour le statut d'une réservation (Admin)**

- **Authentification**: Requise (Admin uniquement)
- **Body**:
  ```json
  {
    "status": "confirmed" // pending, confirmed, cancelled, completed
  }
  ```

### DELETE `/api/reservations/:id`
**Supprimer une réservation (Admin)**

- **Authentification**: Requise (Admin uniquement)

## 🔒 Sécurité

1. **Authentification optionnelle**: Les réservations peuvent être créées sans compte, mais si un token est fourni, l'utilisateur est automatiquement lié.

2. **Validation stricte**: Toutes les données sont validées avant insertion dans la base de données.

3. **Protection contre les doublons**: Limite de 10 réservations par créneau de 30 minutes.

4. **Horaires**: Les réservations sont limitées aux horaires d'ouverture (11h-23h).

## 📊 Statuts des Réservations

- **pending**: En attente de confirmation (défaut)
- **confirmed**: Confirmée par l'admin
- **cancelled**: Annulée
- **completed**: Terminée

## 🧪 Tests

### Créer une réservation

```bash
curl -X POST http://localhost:8000/api/reservations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean@example.com",
    "telephone": "+224 123 456 789",
    "date": "2024-12-25",
    "time": "19:00",
    "guests": 4,
    "message": "Anniversaire"
  }'
```

### Obtenir mes réservations

```bash
curl http://localhost:8000/api/reservations/my-reservations \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Obtenir toutes les réservations (Admin)

```bash
curl http://localhost:8000/api/reservations \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 🐛 Dépannage

### Erreur: "La date de réservation doit être dans le futur"
- Vérifiez que la date sélectionnée n'est pas dans le passé.

### Erreur: "Les réservations sont disponibles de 11h à 23h"
- L'heure doit être entre 11h00 et 22h59.

### Erreur: "Cette heure est déjà complète"
- Trop de réservations pour ce créneau. Choisissez une autre heure.

### Erreur: "Format d'email invalide"
- Vérifiez le format de l'email (ex: user@example.com).

## 📝 Notes

- Les réservations sont automatiquement triées par date et heure décroissantes.
- Les utilisateurs connectés peuvent voir leurs réservations dans leur profil.
- Les admins peuvent gérer toutes les réservations depuis la page Admin.





