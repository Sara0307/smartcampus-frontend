# API Contract - SmartCampus

This document describes the REST API used by the SmartCampus frontend. All endpoints are prefixed with `/api`.

## Authentication
- `POST /api/auth/login`
  - Request: `{ "email": "string", "password": "string" }`
  - Response 200: `{ "token": "string", "user": { "id": "string", "name": "string", "email": "string", "role": "ETUDIANT" | "ENSEIGNANT" | "ADMIN" } }`
  - Response 401: `{ "error": { "code": "AUTH_INVALID", "message": "Email ou mot de passe incorrect" } }`
- `GET /api/auth/me`
  - Response 200: `{ "user": { "id": "string", "name": "string", "email": "string", "role": "ETUDIANT" | "ENSEIGNANT" | "ADMIN" } }`
  - Response 401: `{ "error": { "code": "AUTH_INVALID", "message": "Session expirée" } }`
- `POST /api/auth/logout`
  - Response 200: `{ "success": true }`

## Rooms
- `GET /api/rooms`
  - Query Params: `search`, `minCapacity`, `type`, `status`
  - Response 200: `Array<{ id: string, name: string, location: string, capacity: number, type: string, status: "ACTIVE" | "INACTIVE", description: string }>`
- `GET /api/rooms/{id}`
  - Response 200: `{ id: string, name: string, location: string, capacity: number, type: string, status: "ACTIVE" | "INACTIVE", description: string }`
- `GET /api/rooms/{id}/reservations`
  - Query Params: `date=YYYY-MM-DD` (obligatoire)
  - Response 200: `Array<{ id: string, startTime: string, endTime: string, userName: string }>`
- `POST /api/rooms` (Admin)
  - Request: `{ name: string, location: string, capacity: number, type: string, status: "ACTIVE" | "INACTIVE" }`
  - Response 201: `{ id: string, ... }`
- `PUT /api/rooms/{id}` (Admin)
  - Request: `{ name: string, location: string, capacity: number, type: string, status: "ACTIVE" | "INACTIVE" }`
  - Response 200: `{ id: string, ... }`
- `PATCH /api/rooms/{id}/deactivate` (Admin)
  - Response 200: `{ "success": true }`

## Reservations
- `GET /api/reservations`
  - Query Params: `mine=true`
  - Response 200: `Array<{ id: string, roomId: string, roomName: string, startTime: string, endTime: string, userId: string, userName: string, status: "CONFIRMED" | "CANCELLED" }>`
- `POST /api/reservations`
  - Request: `{ roomId: string, startTime: string, endTime: string }` (ISO 8601 avec fuseau horaire)
  - Response 201: `{ id: string, ... }`
  - Response 409: `{ "error": { "code": "RESERVATION_OVERLAP", "message": "Ce créneau est déjà réservé" } }`
- `PATCH /api/reservations/{id}/cancel`
  - Response 200: `{ "success": true }`

## System
- `GET /api/health`
  - Response 200: `{ "status": "UP" }`

## Error Format
All errors follow this shape:
`{ "error": { "code": "STRING_CODE", "message": "Message en français" } }`

| Code | Statut HTTP | Description |
| :--- | :--- | :--- |
| `AUTH_INVALID` | 401 | Email ou mot de passe incorrect / Session expirée |
| `FORBIDDEN` | 403 | Action non autorisée pour ce rôle |
| `ROOM_INACTIVE` | 400 | La salle choisie n'est pas active |
| `INVALID_TIME_RANGE` | 400 | Heure de fin doit être après l'heure de début |
| `RESERVATION_OVERLAP` | 409 | Conflit avec une autre réservation existante |
| `NOT_FOUND` | 404 | Ressource introuvable |

## Compléments nécessaires à l'intégration (contrat proposé, implémenté en mock)
Les types complets sont dans `src/api/types.ts`. Les réponses de listes sont des tableaux JSON sans enveloppe. Les identifiants sont des chaînes. Toutes les dates de réservation sont ISO 8601 avec fuseau; les dates de consultation journalière sont des dates locales du campus (fuseau à confirmer).

| Méthode et route (préfixe /api) | Entrée | Réponse |
|---|---|---|
| POST /auth/register | firstName, lastName, email, password | AuthResponse (201) |
| PATCH /auth/me | firstName, lastName | {user: User} |
| POST /auth/change-password | currentPassword, newPassword | {success: true} |
| POST /auth/forgot-password | email | {success: true} ; jamais de jeton en production |
| POST /auth/reset-password | token, password | {success: true} |
| GET /users (ADMIN) | search, role, active (query) | User[] |
| PATCH /users/{id} (ADMIN) | role?, active? | User |
| GET /reservations/{id} | — | Reservation (propriétaire/admin) |
| PATCH /reservations/{id} | roomId, startTime, endTime, purpose? | Reservation |
| GET /notifications | — | AppNotification[] (utilisateur courant) |
| PATCH /notifications/{id}/read | — | AppNotification |
| POST /notifications/read-all | — | {success: true} |
| GET /stats (ADMIN) | period=day/week/month | DashboardStats |

GET /reservations accepte aussi `from`, `to` (ISO, intervalle semi-ouvert), `roomId`, `userId`, `status`, `search`. `mine=true` retourne uniquement les réservations du compte courant. Pour le calendrier partagé, le backend doit autoriser une vue d'occupation limitée aux informations autorisées; confirmer avec l'équipe si les noms peuvent être exposés aux autres utilisateurs. Le frontend utilise actuellement cette liste pour le calendrier. `purpose` est facultatif pour création et modification. GET /rooms/{id}/reservations doit inclure les réservations qui chevauchent la journée, y compris celles commencées la veille.

### Sécurité et décisions à valider
- JWT Bearer; vérifier rôle, compte actif et propriété côté serveur à chaque opération protégée. Ne jamais accepter une élévation de rôle via inscription/profil.
- Empêcher les chevauchements de manière atomique en base, y compris les requêtes concurrentes. La pré-vérification frontend ne remplace pas cette contrainte.
- Réinitialisation: jeton aléatoire, expirant, à usage unique; réponse générique, limitation de débit, envoi réel par le backend.
- Statuts actuels CONFIRMED/CANCELLED. Aucun workflow d'approbation ni priorité enseignant/étudiant n'a été inventé. À définir avant extension du contrat.
- Confirmer domaine institutionnel, politique de mot de passe, fuseau horaire, règles de modification/annulation et confidentialité du calendrier.
- Le mode mock est une simulation en mémoire et ne constitue pas une implémentation de sécurité.
