const express = require('express');

const app = express();
const PORT = process.env.PORT || 80;

app.get('/', (req, res) => {
  res.json({
    mensaje: 'API JavaScript desplegada en Azure Container Instances',
    endpoints: ['/api/status']
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    estado: 'ok',
    servicio: 'api-js-container',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
