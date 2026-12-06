import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import rateLimit from 'express-rate-limit';
import { genererBrouillon, resumerArticle, TONS } from '../services/geminiService.js';

const router = express.Router();

// Defi 2 : anti-abus -> 10 requetes / minute / IP pour proteger le quota Gemini
const draftLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' }
});

// 1. POST /api/ai/draft (protegee par le middleware JWT protect de la Seance 8)
router.post('/draft', draftLimiter, protect, async (req, res) => {
  const { titre, ton = 'academique' } = req.body;
  if (!titre || typeof titre !== 'string' || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  // Defi 1 : le ton doit appartenir a la liste blanche
  if (!Object.hasOwn(TONS, ton)) {
    return res.status(400).json({ message: 'Ton invalide (academique, vulgarisation ou synthetique).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('[Gemini draft]', err.message);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthese JSON en 3 points cles pour ArticleDetail.jsx)
router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || typeof contenu !== 'string' || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('[Gemini summarize]', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;
