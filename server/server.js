import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;

// 1. CORS dynamique : localhost en dev + URL Vercel en production (CORS_ORIGINS)
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.disable('x-powered-by');
// Render place l'API derriere un proxy : necessaire pour que express-rate-limit lise la vraie IP client
app.set('trust proxy', 1);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));
app.use(express.json());

// Connexion MongoDB Atlas (optionnelle : sans MONGO_URI on reste en memoire)
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('[MongoDB] Connecte a Atlas'))
    .catch((err) => console.error('[MongoDB] Erreur de connexion :', err.message));
}

// 2. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

let articles = [
  {
    id: 1,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Cybersecurite',
    contenu: 'Un jeton JWT signe avec HMAC-SHA256 permet au serveur Express de verifier l identite du client sans stocker de session en RAM.'
  },
  {
    id: 2,
    titre: 'Gestion de Session dans Redux Toolkit',
    auteur: 'Ing. Slim',
    categorie: 'Architecture',
    contenu: 'Stocker { user, token } dans un authSlice Redux permet de suivre auth/loginSuccess et auth/logout en direct dans Redux DevTools.'
  },
  {
    id: 3,
    titre: 'Composant Sentinelle ProtectedRoute',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Front-End',
    contenu: 'Un wrapper de 8 lignes lit state.auth.user via useSelector() et redirige les visiteurs non connectes vers /login.'
  }
];

app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find((a) => a.id === parseInt(req.params.id, 10));
  if (!article) return res.status(404).json({ message: 'Article introuvable.' });
  res.status(200).json(article);
});

app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Titre et contenu requis.' });
  }
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Cybersecurite',
    auteur: req.user.name,
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  const id = parseInt(req.params.id, 10);
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprime.', id });
});

app.listen(PORT, () => {
  console.log(`[API Express + JWT + Gemini] Serveur actif sur le port ${PORT}`);
  console.log('Compte test : etudiant@polytecsousse.tn / mern2026');
});
