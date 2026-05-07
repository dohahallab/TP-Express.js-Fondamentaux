const express = require('express');
const router = express.Router();

let auteurs = [
  { id: 1, nom: 'Antoine de Saint-Exupéry', nationalite: 'Française', naissance: 1900 },
  { id: 2, nom: 'George Orwell', nationalite: 'Britannique', naissance: 1903 },
  { id: 3, nom: 'Frank Herbert', nationalite: 'Américaine', naissance: 1920 }
];
let nextId = 4;

router.get('/', (req, res) => {
  res.status(200).json(auteurs);
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const auteur = auteurs.find(a => a.id === id);
  
  if (!auteur) {
    return res.status(404).json({ erreur: 'Auteur non trouvé' });
  }
  
  res.status(200).json(auteur);
});

router.post('/', (req, res, next) => {
  const { nom, nationalite, naissance } = req.body;
  
  if (!nom) {
    const err = new Error('Le champ nom est requis');
    err.status = 400;
    return next(err);
  }
  
  const nouvelAuteur = {
    id: nextId++,
    nom,
    nationalite: nationalite || null,
    naissance: naissance || null
  };
  
  auteurs.push(nouvelAuteur);
  res.status(201).json(nouvelAuteur);
});

router.get('/:id/livres', (req, res) => {
  const auteurId = parseInt(req.params.id);
  const livresAuteur = require('./livres').livres.filter(l => l.auteurId === auteurId);
  
  res.status(200).json({
    total: livresAuteur.length,
    data: livresAuteur
  });
});

module.exports = router;
module.exports.auteurs = auteurs;