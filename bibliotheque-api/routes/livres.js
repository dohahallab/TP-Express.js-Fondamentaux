const express = require('express');
const router = express.Router();

let livres = [
  { id: 1, titre: 'Le Petit Prince', auteur: 'Saint-Exupéry', annee: 1943, disponible: true },
  { id: 2, titre: '1984', auteur: 'George Orwell', annee: 1949, disponible: true },
  { id: 3, titre: 'Dune', auteur: 'Frank Herbert', annee: 1965, disponible: false }
];
let nextId = 4;


router.get('/', (req, res) => {
  res.status(200).json(livres);
});


router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const livre = livres.find(l => l.id === id);
  
  if (!livre) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  res.status(200).json(livre);
});


router.post('/', (req, res, next) => {
  const { titre, auteur, annee } = req.body;
  
  
  if (!titre || !auteur) {
    const err = new Error('Les champs titre et auteur sont requis');
    err.type = 'validation';
    return next(err);
  }
  
  
  const nouveauLivre = {
    id: nextId++,
    titre,
    auteur,
    annee: annee || null,
    disponible: true
  };
  
  livres.push(nouveauLivre);
  res.status(201).json(nouveauLivre);
});


router.put('/:id', (req, res, next) => {
  const id = parseInt(req.params.id);
  const livreIndex = livres.findIndex(l => l.id === id);
  
  if (livreIndex === -1) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  const { titre, auteur, annee, disponible } = req.body;
  
  
  if (!titre || !auteur) {
    const err = new Error('Les champs titre et auteur sont requis');
    err.type = 'validation';
    return next(err);
  }
  
  
  livres[livreIndex] = {
    ...livres[livreIndex],
    titre,
    auteur,
    annee: annee !== undefined ? annee : livres[livreIndex].annee,
    disponible: disponible !== undefined ? disponible : livres[livreIndex].disponible
  };
  
  res.status(200).json(livres[livreIndex]);
});


router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const livreIndex = livres.findIndex(l => l.id === id);
  
  if (livreIndex === -1) {
    return res.status(404).json({ erreur: 'Livre non trouvé' });
  }
  
  livres.splice(livreIndex, 1);
  res.status(204).send(); 
});

module.exports = router;