const express = require('express');
require('dotenv').config();

const auteursRouter = require('./routes/auteurs');
const livresRouter = require('./routes/livres');
const logger = require('./middlewares/logger');
const verifierApiKey = require('./middlewares/auth');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(logger);

app.use('/auteurs', auteursRouter);
app.use('/livres', livresRouter);

app.use((req, res) => {
  res.status(404).json({ erreur: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
  console.error('Erreur:', err.message);
  
  if (err.code === 'AUTEUR_NOT_FOUND') {
    return res.status(409).json({ erreur: err.message });
  }
  
  const status = err.status || 500;
  res.status(status).json({ 
    erreur: err.message || 'Erreur interne du serveur' 
  });
});

app.listen(PORT, () => {
  console.log(`\n📚 API Multi-ressources sur http://localhost:${PORT}`);
});