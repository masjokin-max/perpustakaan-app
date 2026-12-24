// Entrypoint utama: menyajikan front-end + REST API dalam satu aplikasi
// (dipakai di laptop, EC2, dan Vercel - satu codebase, banyak deploy)
const express = require('express');
const path = require('path');
const config = require('./backend/config');
const app = require('./backend/server');

const frontendDir = path.join(__dirname, 'frontend');

// Konfigurasi untuk front-end, dibuat dari environment variable (bukan ditulis di kode)
app.get('/config.js', (req, res) => {
  const frontendConfig = {
    APP_NAME: config.APP_NAME,
    API_URL: config.API_URL,
    LOAN_DAYS: config.LOAN_DAYS
  };
  res.type('application/javascript');
  res.send(`window.APP_CONFIG = ${JSON.stringify(frontendConfig)};`);
});

app.use(express.static(frontendDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'login.html'));
});

if (require.main === module) {
  app.listen(config.PORT, '0.0.0.0', () => {
    console.log(`[${config.NODE_ENV}] ${config.APP_NAME} berjalan di http://localhost:${config.PORT}`);
  });
}

module.exports = app;
