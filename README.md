# Mon Blog MERN — Séance 9 : IA Gemini (BFF + JWT) & Déploiement Cloud

Application MERN (React + Redux Toolkit + React Router + Express + JWT) enrichie d'un assistant
**Google Gemini** (`gemini-3.5-flash-lite`, Free Tier) appelé uniquement côté Express (pattern BFF).

## URLs live (Défi 3)

| Service | URL |
|---|---|
| Front React (Vercel) | `https://<votre-projet>.vercel.app` |
| API Express (Render) | `https://<votre-api>.onrender.com/api/health` |

## Fonctionnalités Séance 9

- `POST /api/ai/draft`: brouillon d'article (protégé par JWT `protect`, prompt structuré en 5 piliers).
  - **Défi 1**: paramètre `ton` (`academique` | `vulgarisation` | `synthetique`) injecté dans le bloc FORMAT.
  - **Défi 2**: `express-rate-limit`, 10 requêtes / minute / IP (HTTP 429 au-delà).
- `POST /api/ai/summarize`: synthèse JSON structurée `{ points: [3], tempsLecture }`.
- `GET /api/health`: sonde de disponibilité pour Render.
- CORS en liste blanche via `CORS_ORIGINS`, `vercel.json` anti-404 sur F5.

## Démarrage local

```bash
npm install
cp .env.example .env      # puis renseigner GEMINI_API_KEY (https://aistudio.google.com/apikey)
npm run server            # Terminal 1 : API Express (port 5000)
npm run dev               # Terminal 2 : React Vite (port 5173)
```

Compte de test : `etudiant@polytecsousse.tn` / `mern2026`.
Sans `GEMINI_API_KEY`, l'API répond en **mode démo** hors-ligne.

## Variables d'environnement

| Variable | Où | Rôle |
|---|---|---|
| `MONGO_URI` | Render | Chaîne MongoDB Atlas `mongodb+srv://...` |
| `JWT_SECRET` | Render | Secret de signature des jetons |
| `GEMINI_API_KEY` | Render | Clé Google AI Studio (jamais côté React !) |
| `CORS_ORIGINS` | Render | `http://localhost:5173,https://<votre-projet>.vercel.app` |
| `VITE_API_URL` | Vercel | `https://<votre-api>.onrender.com/api` (sans `/` final) |

## Déploiement

1. **GitHub**: vérifier que `.env` n'apparaît pas dans `git status`, puis push.
2. **MongoDB Atlas**: cluster M0, utilisateur DB, Network Access `0.0.0.0/0`, copier `MONGO_URI`.
3. **Render**: Web Service, Build `npm install`, Start `node server/server.js`, plus les 4 variables.
4. **Vercel**: import du dépôt (preset Vite, output `dist`), plus `VITE_API_URL`.
5. Mettre à jour `CORS_ORIGINS` sur Render avec l'URL Vercel.
