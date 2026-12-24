// Konfigurasi front-end diambil dari config.js yang dibuat server dari environment variable.
// Tidak ada alamat server yang ditulis langsung di kode (Twelve-Factor: Config).
const APP_CONFIG = window.APP_CONFIG || { APP_NAME: 'Perpustakaan', API_URL: '/api', LOAN_DAYS: 7 };
const API_URL = APP_CONFIG.API_URL;

// Kirim request HTTP ke back-end dan kembalikan data JSON
async function api(path, method = 'GET', body = null) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(API_URL + path, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan');
  return data;
}

// Data user yang sedang login disimpan di localStorage
function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

function requireLogin() {
  const user = getUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// Format tanggal YYYY-MM-DD menjadi DD-MM-YYYY
function formatDate(isoDate) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// Hitung selisih hari dari hari ini sampai dueDate
function getDaysUntil(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(isoDate + 'T00:00:00');
  return Math.round((target - today) / 86400000);
}

// Escape HTML sederhana agar aman saat render teks
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Notifikasi kecil (toast) di pojok kanan bawah layar
function toast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const icon = type === 'success' ? '&#10003;' : '&#33;';
  el.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function setPendingToast(message, type = 'success') {
  sessionStorage.setItem('pendingToast', JSON.stringify({ message, type }));
}

function showPendingToast() {
  const raw = sessionStorage.getItem('pendingToast');
  if (!raw) return;
  sessionStorage.removeItem('pendingToast');
  try {
    const { message, type } = JSON.parse(raw);
    if (message) toast(message, type);
  } catch {
    // abaikan jika format tidak valid
  }
}

// Ikon buku SVG untuk brand Perpustakaan
const BRAND_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </svg>`;

// Navbar yang sama untuk semua halaman
function renderNavbar(activePage = 'dashboard') {
  const user = getUser();
  const isCatalog = activePage === 'dashboard' || activePage === 'book';
  const isLoans = activePage === 'loans';
  const isAnggota = activePage === 'anggota';

  const navActions = user
    ? `
        <a href="dashboard.html" class="${isCatalog ? 'active' : ''}">Katalog</a>
        <a href="loans.html" class="${isLoans ? 'active' : ''}">Pinjaman Saya</a>
        <a href="anggota.html" class="${isAnggota ? 'active' : ''}">Anggota</a>
        <button class="btn btn-secondary btn-sm" onclick="logout()">Keluar</button>
      `
    : `
        <a href="anggota.html" class="${isAnggota ? 'active' : ''}">Anggota</a>
        <a href="login.html" class="btn btn-secondary btn-sm">Masuk</a>
      `;

  document.getElementById('navbar').innerHTML = `
    <div class="nav-inner">
      <a href="${user ? 'dashboard.html' : 'login.html'}" class="brand">${BRAND_ICON}<span>${escapeHtml(APP_CONFIG.APP_NAME)}</span></a>
      <div class="nav-links">
        ${navActions}
      </div>
    </div>`;
}
