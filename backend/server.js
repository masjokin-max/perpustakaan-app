// Back-end REST API Sistem Peminjaman Buku
// Komunikasi dengan front-end lewat protokol HTTP (REST API, format JSON)
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config'); // semua konfigurasi dari environment variable

const app = express();
const SEED_DATA_FILE = config.DATA_FILE;
const DATA_FILE = process.env.VERCEL
  ? path.join('/tmp', 'perpustakaan-data.json')
  : SEED_DATA_FILE;

app.use(cors({ origin: config.CORS_ORIGIN })); // domain front-end yang diizinkan
app.use(express.json());  // baca body request berformat JSON

// ---------- Helper baca/tulis data ----------
function ensureDataFile() {
  if (process.env.VERCEL && !fs.existsSync(DATA_FILE)) {
    fs.copyFileSync(SEED_DATA_FILE, DATA_FILE);
  }
}
function loadData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}
function saveData(data) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
function hash(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// ---------- Health check (dipakai load balancer di Soal 5) ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'perpustakaan-backend', env: config.NODE_ENV, timestamp: new Date().toISOString() });
});

// ---------- Register ----------
app.post('/api/register', (req, res) => {
  const name = (req.body.name || '').trim();
  const nim = (req.body.nim || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!name || !nim || !email || !password) {
    return res.status(400).json({ message: 'Semua field wajib diisi' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password minimal 8 karakter' });
  }

  const data = loadData();
  if (data.users.find(u => u.email.toLowerCase() === email)) {
    return res.status(409).json({ message: 'Email sudah terdaftar' });
  }

  const user = { id: Date.now(), name, nim, email, password: hash(password) };
  data.users.push(user);
  saveData(data);
  res.status(201).json({ message: 'Registrasi berhasil' });
});

// ---------- Login ----------
app.post('/api/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  const data = loadData();
  const user = data.users.find(
    u => u.email.toLowerCase() === email && u.password === hash(password)
  );
  if (!user) {
    return res.status(401).json({ message: 'Email atau password salah' });
  }
  res.json({ id: user.id, name: user.name, nim: user.nim, email: user.email });
});

// ---------- Daftar & cari buku (?q= dan ?category=) ----------
app.get('/api/books', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  const category = (req.query.category || '').trim().toLowerCase();

  let books = loadData().books;
  if (category && category !== 'semua') {
    books = books.filter(b => b.category.toLowerCase() === category);
  }
  if (q) {
    books = books.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  }
  res.json(books);
});

// ---------- Detail buku ----------
app.get('/api/books/:id', (req, res) => {
  const book = loadData().books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan' });
  res.json(book);
});

// ---------- Pinjam buku (lama pinjam dari config LOAN_DAYS) ----------
app.post('/api/loans', (req, res) => {
  const { userId, bookId } = req.body;
  if (!userId || !bookId) {
    return res.status(400).json({ message: 'userId dan bookId wajib diisi' });
  }

  const data = loadData();
  const user = data.users.find(u => u.id === Number(userId));
  if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });

  const book = data.books.find(b => b.id === Number(bookId));
  if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan' });
  if (book.stock < 1) return res.status(400).json({ message: 'Stok buku habis' });

  const alreadyBorrowed = data.loans.find(
    l => l.userId === Number(userId) && l.bookId === book.id && l.status === 'Dipinjam'
  );
  if (alreadyBorrowed) {
    return res.status(400).json({ message: 'Buku ini sedang kamu pinjam' });
  }

  const now = new Date();
  const due = new Date(now);
  due.setDate(due.getDate() + config.LOAN_DAYS);

  const loan = {
    id: Date.now(),
    userId: Number(userId),
    bookId: book.id,
    borrowDate: now.toISOString().slice(0, 10),
    dueDate: due.toISOString().slice(0, 10),
    status: 'Dipinjam'
  };
  book.stock -= 1;
  data.loans.push(loan);
  saveData(data);
  res.status(201).json({ message: 'Buku berhasil dipinjam', loan });
});

// ---------- Daftar pinjaman milik user ----------
app.get('/api/loans', (req, res) => {
  const userId = Number(req.query.userId);
  const data = loadData();
  const loans = data.loans
    .filter(l => l.userId === userId)
    .sort((a, b) => b.id - a.id)
    .map(l => ({ ...l, book: data.books.find(b => b.id === l.bookId) }));
  res.json(loans);
});

// ---------- Kembalikan buku ----------
app.post('/api/loans/:id/return', (req, res) => {
  const data = loadData();
  const loan = data.loans.find(l => l.id === Number(req.params.id));
  if (!loan || loan.status === 'Dikembalikan') {
    return res.status(400).json({ message: 'Pinjaman tidak valid atau sudah dikembalikan' });
  }
  loan.status = 'Dikembalikan';
  loan.returnDate = new Date().toISOString().slice(0, 10);
  const book = data.books.find(b => b.id === loan.bookId);
  if (book) book.stock += 1;
  saveData(data);
  res.json({ message: 'Buku berhasil dikembalikan', loan });
});

if (require.main === module) {
  app.listen(config.PORT, '0.0.0.0', () => {
    console.log(`[${config.NODE_ENV}] Back-end berjalan di http://localhost:${config.PORT}`);
  });
}

module.exports = app;
