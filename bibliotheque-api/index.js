const express = require('express');
require('dotenv').config();

const logger = require('./middlewares/logger');
const verifierApiKey = require('./middlewares/auth');
const livresRouter = require('./routes/livres');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json());
app.use(logger); 


app.use('/livres', livresRouter);


app.use('/livres', (req, res, next) => {
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    verifierApiKey(req, res, next);
  } else {
    next();
  }
});


app.use((req, res) => {
  res.status(404).json({ 
    erreur: 'Route non trouvée',
    path: req.url 
  });
});


app.use((err, req, res, next) => {
  console.error('Erreur:', err.message);
  
  if (err.type === 'validation') {
    return res.status(400).json({ erreur: err.message });
  }
  
  res.status(500).json({ 
    erreur: 'Erreur interne du serveur' 
  });
});

app.listen(PORT, () => {
  console.log(`API Bibliothèque sur http://localhost:${PORT}`);
  console.log(`Clé API: ${process.env.API_KEY}`);
});