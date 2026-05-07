const express = require('express');
const router = express.Router();
const verifierApiKey = require('../middlewares/auth');

const { auteurs } = require('./auteurs');

let livres = [
  { 
    id: 1, 
    titre: 'Le Petit Prince', 
    auteurId: 1, 
    annee: 1943, 
    disponible: true,
    auteurNom: 'Antoine de Saint-Exupéry'
  },
  { 
    id: 2, 
    titre: '1984', 
    auteurId: 2, 
    annee: 1949, 
    disponible: true,
    auteurNom: 'George Orwell'
  },
  { 
    id: 3, 
    titre: 'Dune', 
    auteurId: 3, 
    annee: 1965, 
    disponible: false,
    auteurNom: 'Frank Herbert'
  }
];
let nextId = 4;

router.get('/', (req, res) => {
  let resultats = [...livres];
  
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const paginatedLivres = resultats.slice(startIndex, endIndex);
  
  res.status(200).json({
    total: resultats.length,
    page: page,
    limit: limit,
    totalPages: Math.ceil(resultats.length / limit),
    data: paginatedLivres
  });
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const livre = livres.find(l => l.id === id);
  
  if (!livre) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  res.status(200).json(livre);
});

router.post('/', verifierApiKey, (req, res, next) => {
  const { titre, auteurId, annee, disponible } = req.body;
  
  if (!titre || !auteurId) {
    const err = new Error('Les champs titre et auteurId sont requis');
    err.status = 400;
    return next(err);
  }
  
  const auteur = auteurs.find(a => a.id === auteurId);
  if (!auteur) {
    const err = new Error(`L'auteur avec l'ID ${auteurId} n'existe pas`);
    err.code = 'AUTEUR_NOT_FOUND';
    err.status = 409;
    return next(err);
  }
  
  const nouveauLivre = {
    id: nextId++,
    titre,
    auteurId,
    annee: annee || null,
    disponible: disponible !== undefined ? disponible : true,
    auteurNom: auteur.nom
  };
  
  livres.push(nouveauLivre);
  res.status(201).json(nouveauLivre);
});

router.put('/:id', verifierApiKey, (req, res, next) => {
  const id = parseInt(req.params.id);
  const livreIndex = livres.findIndex(l => l.id === id);
  
  if (livreIndex === -1) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  const { titre, auteurId, annee, disponible } = req.body;
  
  if (auteurId) {
    const auteur = auteurs.find(a => a.id === auteurId);
    if (!auteur) {
      const err = new Error(`L'auteur avec l'ID ${auteurId} n'existe pas`);
      err.code = 'AUTEUR_NOT_FOUND';
      err.status = 409;
      return next(err);
    }
    livres[livreIndex].auteurNom = auteur.nom;
  }
  
  livres[livreIndex] = {
    ...livres[livreIndex],
    titre: titre || livres[livreIndex].titre,
    auteurId: auteurId || livres[livreIndex].auteurId,
    annee: annee !== undefined ? annee : livres[livreIndex].annee,
    disponible: disponible !== undefined ? disponible : livres[livreIndex].disponible
  };
  
  if (auteurId) {
    const auteur = auteurs.find(a => a.id === auteurId);
    livres[livreIndex].auteurNom = auteur.nom;
  }
  
  res.status(200).json(livres[livreIndex]);
});

router.delete('/:id', verifierApiKey, (req, res) => {
  const id = parseInt(req.params.id);
  const livreIndex = livres.findIndex(l => l.id === id);
  
  if (livreIndex === -1) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  livres.splice(livreIndex, 1);
  res.status(204).send();
});

module.exports = router;
module.exports.livres = livres;