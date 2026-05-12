# ToDo App Fullstack (frontend/backend)

Application ToDo avec architecture classique separee:
- `frontend/` pour React + Vite
- `backend/` pour Express + Auth + CORS

## Fonctionnalites

- Ajouter une tache avec le bouton `Ajouter` ou la touche Entree
- Afficher toutes les taches
- Marquer une tache comme terminee avec une case a cocher
- Supprimer une tache
- Inscription utilisateur
- Connexion utilisateur
- Filtrer les taches: `Toutes` / `En cours` / `Terminees`
- Afficher le nombre de taches restantes
- Chaque utilisateur voit uniquement ses propres taches

## Securite mise en place

- Mot de passe hashe avec `bcryptjs`
- Authentification JWT
- Routes todos protegees par token
- `helmet` pour les en-tetes HTTP de securite
- `express-rate-limit` pour limiter les tentatives de brute force
- CORS restreint a `CLIENT_ORIGIN` (frontend Vite)

## Structure du projet

```bash
todo-app-front/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   └── .env.example
└── backend/
    ├── index.js
    ├── db.json
    └── .env.example
```

## Installation

1. Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
2. Frontend (nouveau terminal):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

## Capture d'ecran

Ajoute ici une capture d'ecran de ton application, par exemple:

```md
![Capture ToDo App](./screenshot.png)
```
