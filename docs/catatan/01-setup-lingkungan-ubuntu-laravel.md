# Catatan Tahap 1: Setup Lingkungan Ubuntu & Inisialisasi Proyek FixTrack

Dokumen ini mencatat langkah lengkap mulai dari 0 di **Ubuntu (WSL)** untuk menyiapkan proyek **Laravel + Inertia.js + React + Tailwind CSS + PostgreSQL**.

---

## 1. Instalasi Tools Dasar & PHP (Beserta Ekstensi Laravel & PostgreSQL)
```bash
sudo apt update
sudo apt install -y git curl unzip php php-cli php-pgsql php-mbstring php-xml php-curl php-zip php-bcmath
```
**Penjelasan paket:**
- `php-pgsql` — Driver `pdo_pgsql` dan `pgsql` agar PHP/Laravel bisa berkomunikasi dengan PostgreSQL.
- `php-mbstring`, `php-xml`, `php-curl`, `php-zip`, `php-bcmath` — Ekstensi standar yang dibutuhkan Laravel & Composer.

Cek versi PHP & modul PostgreSQL:
```bash
php -v
php -m | grep -i pgsql
```

---

## 2. Instalasi Composer
Menggunakan installer resmi agar mendapat Composer versi terbaru:
```bash
curl -fL https://getcomposer.org/installer -o /tmp/composer-setup.php
sudo php /tmp/composer-setup.php --install-dir=/usr/local/bin --filename=composer
rm -f /tmp/composer-setup.php
composer --version
```

---

## 3. Instalasi Node.js (LTS) & npm
Menggunakan NodeSource agar versi Node cocok dengan Vite & React modern:
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v
```

---

## 4. Instalasi PostgreSQL & Pembuatan Database `fixtrack`
Di WSL, gunakan `service postgresql start` agar berjalan baik meski systemd tidak aktif:
```bash
sudo apt install -y postgresql postgresql-contrib
sudo service postgresql start
```

Buat user dan database khusus proyek:
```bash
sudo -u postgres psql -c "CREATE USER fixtrack WITH PASSWORD 'fixtrack_pass';"
sudo -u postgres psql -c "CREATE DATABASE fixtrack OWNER fixtrack;"
```

Verifikasi koneksi ke database:
```bash
PGPASSWORD=fixtrack_pass psql -h 127.0.0.1 -U fixtrack -d fixtrack -c "SELECT version();"
```

---

## 5. Inisialisasi Laravel React Starter Kit ke Folder Git Repo
Install global Laravel CLI:
```bash
composer global require laravel/installer
export PATH="$HOME/.config/composer/vendor/bin:$PATH"
```

Karena folder kerja sudah merupakan repo hasil `git clone`, buat proyek sementara di `/tmp` lalu salin ke root repo tanpa menimpa `.git` dan file yang sudah ada:
```bash
laravel new /tmp/fixtrack-init
```

**Opsi yang dipilih saat wizard `laravel new`:**
- **Starter kit:** `React` *(otomatis menyertakan Inertia.js, React, TypeScript, Tailwind CSS, dan komponen UI)*
- **Authentication:** `Laravel's built-in authentication` (Fortify)
- **Authentication features:**
  - Aktif (`■`): `Registration`, `Password confirmation`
  - Dimatikan: `Email verification`, `Two-factor authentication`, `Passkeys` *(agar tidak terblokir kebutuhan SMTP/2FA saat demo)*
- **Testing framework:** `Pest`
- **Database:** `PostgreSQL`
- **Run default migrations?** `No` *(diatur setelah `.env` disesuaikan)*

Salin ke folder repo Git saat ini:
```bash
rm -rf /tmp/fixtrack-init/.git
cp -an /tmp/fixtrack-init/. .
rm -rf /tmp/fixtrack-init
```

Pastikan `/node_modules`, `/vendor`, dan `.env` tercantum di `.gitignore` (cek dengan `git status`).

---

## 6. Konfigurasi `.env` & Verifikasi Awal
Edit bagian `DB_*` di `.env` (pastikan tidak ada tanda `#` dan `DB_CONNECTION` bukan `sqlite`):
```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=fixtrack
DB_USERNAME=fixtrack
DB_PASSWORD=fixtrack_pass
```

Jalankan migrasi bawaan Laravel & server development:
```bash
php artisan config:clear
php artisan migrate
composer run dev
```
Buka `http://127.0.0.1:8000` di browser untuk memastikan aplikasi tampil.
