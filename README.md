# 🎓 SmartCampus Frontend

Interface web de la plateforme SmartCampus, permettant la consultation des salles de cours et la réservation de créneaux horaires.

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 20+
- npm
- Docker & Docker Compose (pour le déploiement)

### Installation et exécution (Mode Développement)
1. Cloner le dépôt et installer les dépendances :
   ```bash
   npm install
   ```
2. Créer le fichier d'environnement :
   ```bash
   cp .env.example .env
   ```
3. Lancer l'application :
   ```bash
   npm run dev
   ```
4. L'application est accessible sur `http://localhost:5173`.

### Mode Mock (Simulation API)
Par défaut, l'application est configurée en mode mock (`VITE_USE_MOCK=true` dans `.env`). Cela permet de tester toutes les fonctionnalités (Authentification, Salles, Réservations) sans avoir besoin du backend actif.

**Identifiants de test (Mock) :**
- Email : `etudiant@smartcampus.ma`
- Mot de passe : `123456`

### Connexion au Backend Réel
Pour connecter l'interface au backend Python :
1. Modifier `.env` : `VITE_USE_MOCK=false` et `VITE_API_BASE_URL=http://localhost:8081/api` (ou l'URL du serveur).
2. Redémarrer l'application.

## 🛠 Architecture Technique

### Stack Logicielle
- **Framework :** React 18 + TypeScript + Vite
- **État Serveur :** TanStack Query (React Query)
- **Routage :** React Router 6
- **Formulaires :** React Hook Form + Zod (Validation)
- **Styling :** Tailwind CSS
- **API :** Axios avec intercepteurs pour la gestion du JWT et des erreurs.
- **Simulation :** MSW (Mock Service Worker) pour le développement offline.

### Décisions Techniques
- **Session :** Le token JWT est stocké en `sessionStorage`. *Justification :* Compromis acceptable pour un projet pédagogique ; offre une meilleure isolation entre onglets que le localStorage tout en persistant lors du rafraîchissement.
- **Reverse Proxy :** Utilisation de Nginx en production pour mapper `/api/` $\rightarrow$ Backend. *Justification :* Évite les problèmes de CORS en production et simplifie l'URL pour le client.
- **Validation :** Utilisation de Zod pour synchroniser les types TypeScript et les règles de validation des formulaires.

## 🚢 Déploiement & DevOps

### Docker
L'image est construite via un build multi-étapes (Node $\rightarrow$ Nginx) pour minimiser la taille de l'image finale et maximiser la sécurité (utilisateur non-root).

```bash
docker build -t smartcampus-frontend:1.0 .
```

### Docker Compose
Le frontend rejoint le réseau du backend via `compose.frontend.yaml` et est exposé sur le port `3000`.

```bash
docker compose -f compose.frontend.yaml up -d
```

### CI/CD (Jenkins)
Le `Jenkinsfile` automatise la chaîne suivante sur un agent Windows :
`Checkout` $\rightarrow$ `npm ci` $\rightarrow$ `Lint` $\rightarrow$ `Test` $\rightarrow$ `Build` $\rightarrow$ `Docker Build`.

## 📄 Contrat d'API (Assumptions)

Le frontend s'appuie sur les endpoints suivants (voir `docs/api-contract.md` pour les détails) :
- `POST /auth/login` & `GET /auth/me` : Gestion de session.
- `GET /rooms` & `GET /rooms/{id}` : Consultation.
- `POST /rooms` & `PUT /rooms/{id}` : Administration.
- `POST /reservations` & `PATCH /reservations/{id}/cancel` : Réservations.

**Attentes pour le Backend :**
- Implémenter le CORS pour le développement.
- Retourner un token JWT et le rôle de l'utilisateur lors du login.
- Respecter les codes d'erreurs définis (`RESERVATION_OVERLAP`, `ROOM_INACTIVE`, etc.).

## 🧪 Tests
Les tests sont basés sur Vitest et React Testing Library.
```bash
npm run test
```

## Livraison frontend — intégration
Sous Windows PowerShell : `Copy-Item .env.example .env`, puis `npm ci` et `npm run dev`. Sous Linux/macOS : `cp .env.example .env`.

Comptes de démonstration supplémentaires : `enseignant@smartcampus.ma`, `admin@smartcampus.ma` (mot de passe `123456` pour les trois comptes). Les données mock sont temporaires et une bannière identifie ce mode. En mode mock conserver `VITE_API_BASE_URL=/api`.

Pour l'intégration réelle, désactiver le mock et configurer l'URL réelle incluant le préfixe API. Le contrat proposé et les décisions à valider sont dans `docs/api-contract.md`. Les variables Vite sont intégrées au build : reconstruire après modification en production. Ne pas placer de secrets dans les variables VITE_.

### Vérifications de cette livraison
- Compilation TypeScript : réussie dans l'environnement de préparation.
- Build Vite et Vitest : non vérifiés, car les dépendances fournies dans le ZIP étaient installées pour Windows et le module natif Rollup Linux manquait. Réinstaller avec `npm ci` sur la machine cible, puis lancer `npm run build` et `npm test`.
- `npm run lint` est désormais un contrôle TypeScript (pas un véritable linter); oxlint n'était pas installé dans le projet original.
- Docker/Jenkins, rendu navigateur, responsive et API réelle : à valider sur l'environnement cible.
- Les règles d'approbation et de priorité sont en attente de validation métier.
