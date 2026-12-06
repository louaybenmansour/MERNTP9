import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Cybersecurite');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [ton, setTon] = useState('academique');
  const navigate = useNavigate();

  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Saisissez d abord un titre.');
    try {
      setErreur('');
      setLoadingAI(true);
      // L'intercepteur Axios (Seance 8) ajoute automatiquement Authorization: Bearer <token>
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) {
      setErreur('Veuillez remplir le titre et le contenu.');
      return;
    }
    try {
      await api.post('/articles', { titre, categorie, contenu });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la publication (401).');
    }
  };

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Publier un Article (Assistant Gemini + JWT)</h2>
      {erreur && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Titre</label>
          <input type="text" value={titre} onChange={(e) => setTitre(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Ton de l'assistant IA (gemini-3.5-flash-lite)</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <select value={ton} onChange={(e) => setTon(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="academique">Academique</option>
              <option value="vulgarisation">Vulgarisation</option>
              <option value="synthetique">Synthetique</option>
            </select>
            <button type="button" onClick={handleGenererIA} disabled={loadingAI} style={{ background: '#6d28d9', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: loadingAI ? 'wait' : 'pointer', opacity: loadingAI ? 0.7 : 1 }}>
              {loadingAI ? 'Generation Gemini...' : 'Generer brouillon (Gemini)'}
            </button>
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Categorie</label>
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="Cybersecurite">Cybersecurite</option>
            <option value="Architecture">Architecture</option>
            <option value="Front-End">Front-End</option>
            <option value="Back-End">Back-End</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Contenu</label>
          <textarea rows="8" value={contenu} onChange={(e) => setContenu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </div>
        <button type="submit" className="btn-primary">Publier (avec jeton JWT)</button>
      </form>
    </div>
  );
}
