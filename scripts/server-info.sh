#!/bin/bash
# server-info.sh
# Script sederhana untuk mengecek kondisi server EC2 (Linux)
# dan memastikan back-end aplikasi perpustakaan masih berjalan.
# Cara pakai:  chmod +x server-info.sh  lalu  ./server-info.sh

echo "========================================"
echo "   CEK KONDISI SERVER PERPUSTAKAAN"
echo "========================================"
echo "Waktu cek   : $(date '+%d-%m-%Y %H:%M:%S')"
echo "Hostname    : $(hostname)"
echo "OS          : $(grep PRETTY_NAME /etc/os-release | cut -d '"' -f 2)"
echo "Uptime      : $(uptime -p)"
echo ""

echo "--- CPU ---"
echo "Jumlah vCPU : $(nproc)"
echo "Beban (1 menit terakhir): $(cut -d ' ' -f 1 /proc/loadavg)"
echo ""

echo "--- Memori (RAM) ---"
free -h | awk 'NR==2 {print "Terpakai " $3 " dari " $2 " (sisa " $7 ")"}'
echo ""

echo "--- Penyimpanan (disk /) ---"
DISK_USED=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
df -h / | awk 'NR==2 {print "Terpakai " $3 " dari " $2 " (" $5 ")"}'
if [ "$DISK_USED" -ge 80 ]; then
  echo "PERINGATAN: disk sudah terpakai ${DISK_USED}%, segera bersihkan!"
fi
echo ""

echo "--- Status aplikasi back-end ---"
if curl -s --max-time 3 http://localhost:3000/api/health | grep -q "ok"; then
  echo "Back-end: BERJALAN (port 3000)"
else
  echo "Back-end: TIDAK MERESPONS. Jalankan: cd ~/perpustakaan-app && npm start"
fi
echo "========================================"
