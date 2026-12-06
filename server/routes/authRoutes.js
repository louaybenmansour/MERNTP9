import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();
const users = [
  {
    id: 'u1',
    name: 'Etudiant Polytech',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author'
  }
];

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
  }
  if (users.find((user) => user.email === email)) {
    return res.status(400).json({ message: 'Cet email est deja enregistre.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), name, email, passwordHash, role: 'author' };
  users.push(newUser);
  const userPublic = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
  const token = jwt.sign(userPublic, JWT_SECRET, { expiresIn: '2h' });
  return res.status(201).json({ token, user: userPublic });
});

router.post('/login', async (req, res) => {
  const user = users.find((candidate) => candidate.email === req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
  }

  const userPublic = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
  return res.status(200).json({ token, user: userPublic });
});

export default router;
