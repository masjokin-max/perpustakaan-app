// Semua konfigurasi aplikasi diambil dari environment variable (Twelve-Factor: Config).
// Saat development, nilainya dibaca dari file .env di folder utama (lihat .env.example).
// Saat deploy (EC2 / Vercel), nilainya diisi lewat environment variable server.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 3000,
  APP_NAME: process.env.APP_NAME || 'Perpustakaan',
  API_URL: process.env.API_URL || '/api',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  LOAN_DAYS: Number(process.env.LOAN_DAYS) || 7,
  DATA_FILE: process.env.DATA_FILE || path.join(__dirname, 'data.json')
};
