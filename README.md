# Sistem Peminjaman Buku Perpustakaan

Tugas 11–13 – CAK3EAB3 Komputasi Awan dan Terdistribusi (Kelompok 02, Kelas BS1IF-48-PJJ-02, Telkom University).
Aplikasi web sederhana untuk meminjam dan mengembalikan buku perpustakaan dengan komunikasi HTTP (REST API + JSON).

## Struktur folder

```
perpustakaan-app/
├── server.js           # entrypoint: front-end + REST API dalam satu aplikasi (port dari .env)
├── package.json        # daftar dependency (satu-satunya manifest)
├── package-lock.json   # versi dependency yang dikunci
├── .env.example        # contoh konfigurasi development (salin jadi .env)
├── backend/
│   ├── config.js       # membaca konfigurasi dari environment variable
│   ├── server.js       # semua endpoint API
│   └── data.json       # data buku, user, dan pinjaman (pengganti database)
├── frontend/           # HTML + CSS + JavaScript biasa
│   ├── api.js          # fungsi pemanggil HTTP (fetch), alamat API dari config.js
│   ├── config.js       # konfigurasi default, hanya untuk deploy statis (Vercel Tugas 12)
│   ├── style.css
│   └── *.html          # login, register, dashboard, book, loans, anggota
└── scripts/
    ├── setup.sh        # install & jalankan aplikasi di EC2 Ubuntu
    └── server-info.sh  # cek CPU, RAM, disk, dan status aplikasi
```

## Penerapan Twelve-Factor App (Tugas 13)

| Prinsip | Penerapan di proyek ini |
| --- | --- |
| **I. Codebase** | Satu repo Git untuk front-end, back-end, dan script. Repo yang sama di-deploy ke laptop (development), EC2 (Tugas 11), dan Vercel (Tugas 12). Tidak ada salinan kode berbeda per server. |
| **II. Dependencies** | Semua library ditulis di `package.json` dan versinya dikunci di `package-lock.json`. Folder `node_modules/` tidak di-commit; cukup jalankan `npm install` (atau `npm ci` di server). |
| **III. Config** | Nilai yang berbeda per lingkungan (port, nama aplikasi, alamat API, CORS, lama pinjam, lokasi data) dibaca dari environment variable lewat `backend/config.js`. Untuk development dipakai file `.env` (tidak di-commit), contohnya ada di `.env.example`. Front-end mendapat konfigurasinya dari `/config.js` yang dibuat server, jadi alamat API tidak ditulis langsung di kode. |

## Komunikasi front-end ↔ back-end

Front-end memanggil back-end lewat **protokol HTTP** dengan `fetch()`, dan datanya dalam format JSON.

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/health` | Cek back-end hidup (untuk load balancer) |
| POST | `/api/register` | Daftar akun |
| POST | `/api/login` | Masuk |
| GET | `/api/books?q=&category=` | Daftar, cari, dan filter kategori buku |
| GET | `/api/books/:id` | Detail buku |
| POST | `/api/loans` | Pinjam buku (lama pinjam 7 hari) |
| GET | `/api/loans?userId=` | Daftar pinjaman user |
| POST | `/api/loans/:id/return` | Kembalikan buku |

## Cara menjalankan di laptop (development)

Butuh Node.js versi 18 ke atas.

```bash
npm install              # pasang dependency dari package.json
cp .env.example .env     # buat konfigurasi development
npm run dev              # buka http://localhost:3000 (restart otomatis saat kode diubah)
```

Coba ubah `LOAN_DAYS=14` atau `APP_NAME=...` di `.env`, lalu restart. Aplikasi ikut berubah tanpa mengubah kode.

## Cara menjalankan di AWS EC2 (Ubuntu 24.04 LTS)

```bash
git clone https://github.com/azmrfii/perpustakaan-app.git
cd perpustakaan-app/scripts
chmod +x setup.sh server-info.sh
./setup.sh https://github.com/azmrfii/perpustakaan-app.git
./server-info.sh
```

Security group EC2 cukup membuka port `22` (SSH) dan `3000` (aplikasi).

## Deploy di Vercel

Di Tugas 12, Vercel hanya menyajikan folder `frontend/` secara statis (Root Directory = `frontend`, Framework Preset = Other), dengan alamat https://perpustakaan-app-kel2.vercel.app/. Karena tidak ada server Node.js di sana, front-end memakai konfigurasi default dari `frontend/config.js`.

Kalau nanti back-end ikut di-deploy ke Vercel, kosongkan Root Directory supaya `server.js` yang dipakai, lalu isi environment variable (`NODE_ENV=production`, `APP_NAME`, `LOAN_DAYS`, dll.) di **Project Settings → Environment Variables**.

## Fitur

- [x] Register dan Login (split-screen sesuai hi-fi wireframe)
- [x] Dashboard: kartu statistik (highlight amber untuk jatuh tempo ≤ 2 hari), pencarian, filter kategori, dan katalog buku
- [x] Detail buku (kategori, tahun, stok, lama pinjam 7 hari) dan pinjam buku
- [x] Pinjaman Saya, status jatuh tempo, kembalikan buku, dan toast notifikasi
- [ ] Hitung denda keterlambatan (rencana minggu 12–13)
- [ ] Halaman admin/pustakawan untuk tambah buku (rencana minggu 12–13)
- [ ] Ganti `data.json` dengan database (MySQL/RDS)
