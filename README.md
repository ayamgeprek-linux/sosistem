# 📦 Stock Opname System

Sistem manajemen stok opname berbasis web dengan **Laravel + React + MongoDB**.  
Dirancang untuk memudahkan proses stock opname di toko/retail dengan fitur **scan barcode**, **multi-user**, dan **laporan real-time**.

---

## 🚀 Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🔐 **Multi-User** | Login dengan peran: **Owner** & **Crew** |
| 📷 **Scan Barcode** | Scan barcode produk langsung dari kamera HP |
| 📝 **Manual Input** | Cari produk manual jika barcode tidak tersedia |
| 📊 **Dashboard Owner** | Statistik progress opname per crew |
| 📈 **Laporan** | Export laporan ke PDF / Excel |
| 📂 **Upload Excel** | Import data barang massal via file Excel |
| 🎨 **Modern UI** | Glassmorphism + Responsive design |

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Backend** | Laravel 12 (PHP 8.2) |
| **Frontend** | React 18 + Inertia |
| **Database** | MongoDB |
| **Styling** | Tailwind CSS |
| **Build Tool** | Vite |
| **Scanner** | Html5Qrcode |

---

## 📁 Struktur Database (MongoDB)

| Collection | Deskripsi |
|------------|-----------|
| `users` | Data user (owner & crew) |
| `products` | Data barang (barcode, nama, size, stok) |
| `opname_sessions` | Sesi opname per crew per hari |
| `opname_items` | Detail scan per produk |

---

## 🔧 Instalasi

### Prasyarat

- PHP >= 8.2
- Composer
- Node.js >= 18
- MongoDB
- XAMPP / Laragon (opsional)

### Langkah Instalasi

```bash
# Clone repository
git clone https://github.com/ayamgeprek-linux/sosistem.git
cd sosistem

# Install PHP dependencies
composer install

# Install NPM dependencies
npm install

# Copy environment file
cp .env.example .env

# Generate app key
php artisan key:generate

# Konfigurasi .env untuk MongoDB
# DB_CONNECTION=mongodb
# MONGODB_URI=mongodb://127.0.0.1:27017
# MONGODB_DATABASE=stock_opname

# Build frontend
npm run build

# Jalankan seeder (buat user demo)
php artisan db:seed --class=UserSeeder

# Jalankan server
php artisan serve
