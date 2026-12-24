// Konfigurasi default front-end.
// File ini hanya dipakai kalau front-end disajikan statis tanpa server Node.js,
// misalnya deploy Vercel di Tugas 12 (Root Directory = frontend).
// Kalau aplikasi dijalankan lewat server.js (laptop, EC2), server membuat /config.js
// sendiri dari environment variable (.env), dan file ini tidak dipakai.
window.APP_CONFIG = { APP_NAME: 'Perpustakaan', API_URL: '/api', LOAN_DAYS: 7 };
