#!/bin/bash
# setup.sh
# Menyiapkan EC2 Ubuntu baru: install Node.js, git, ambil kode dari GitHub,
# lalu menjalankan aplikasi (front-end + back-end) di port 3000.
# Cara pakai:  chmod +x setup.sh  lalu  ./setup.sh [url-repo-github]

set -e

REPO_URL="${1:-https://github.com/azmrfii/perpustakaan-app.git}"
APP_DIR="$HOME/perpustakaan-app"

echo ">> Update paket dan install Node.js, npm, git, curl"
sudo apt update -y
sudo apt install -y nodejs npm git curl

echo ">> Ambil / perbarui kode dari GitHub ($REPO_URL)"
if [ -d "$APP_DIR/.git" ]; then
  cd "$APP_DIR"
  git pull --ff-only || true
else
  cd "$HOME"
  git clone "$REPO_URL" perpustakaan-app
fi

echo ">> Install dependency sesuai package-lock.json (Twelve-Factor: Dependencies)"
cd "$APP_DIR"
npm ci --omit=dev

echo ">> Siapkan konfigurasi (Twelve-Factor: Config)"
if [ ! -f .env ]; then
  cp .env.example .env
  sed -i -E "s|^NODE_ENV=.*|NODE_ENV=production|; s|^APP_NAME=.*|APP_NAME=Perpustakaan|" .env
fi

echo ">> Hentikan proses lama jika ada"
pkill -f "node server.js" 2>/dev/null || true

echo ">> Jalankan aplikasi (front-end + back-end) di background (log: ~/app.log)"
nohup npm start > "$HOME/app.log" 2>&1 &

PUBLIC_IP=$(curl -s https://checkip.amazonaws.com)
echo ""
echo "Selesai! Buka di browser: http://$PUBLIC_IP:3000"
