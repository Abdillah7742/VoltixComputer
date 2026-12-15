# VoltixComputer - Technology Store

> **Power Your Digital World.**

Modern, minimalist, premium e-commerce website untuk toko teknologi (laptop, PC, komponen hardware). Dibangun dengan **Laravel** sebagai lingkungan pengembangan dan dapat di-export menjadi **statis HTML/CSS/JS** untuk di-hosting di **GitHub Pages** (gratis).

---

## Daftar Isi

1. [Ringkasan](#ringkasan)
2. [Fitur Utama](#fitur-utama)
3. [Struktur Folder](#struktur-folder)
4. [Persyaratan Sistem](#persyaratan-sistem)
5. [Cara Menjalankan Secara Lokal (Laravel)](#cara-menjalankan-secara-lokal-laravel)
6. [Cara Menjalankan Versi Statis](#cara-menjalankan-versi-statis)
7. [Cara Menambah Produk Baru](#cara-menambah-produk-baru)
8. [Cara Melakukan Build Statis](#cara-melakukan-build-statis)
9. [Deployment ke GitHub Pages](#deployment-ke-github-pages)
10. [Deployment Otomatis dengan GitHub Actions](#deployment-otomatis-dengan-github-actions)
11. [Customisasi](#customisasi)
12. [FAQ](#faq)

---

## Ringkasan

VoltixComputer adalah toko teknologi statis yang dibangun dengan prinsip:

- **Tanpa database** (tidak ada MySQL, PostgreSQL, SQLite, atau database lainnya).
- **Tanpa autentikasi** (tidak ada login, register, atau dashboard admin).
- **Tanpa API eksternal** (semua data bersifat statis, disimpan dalam PHP array / JSON).
- **GitHub Pages-ready** (output build adalah HTML/CSS/JS murni).

Data produk disimpan dalam `config/products.php` (PHP array) untuk Laravel, dan `scripts/data.json` (JSON) untuk static generator. Kedua file ini berisi data yang identik.

---

## Fitur Utama

### Halaman
- **Homepage** - Hero, Featured Categories, Featured Products, Promo Banner, Best Sellers, Why Choose Us, Newsletter.
- **Products** - Katalog dengan filter (kategori, rentang harga), search, sorting, pagination (frontend).
- **Product Detail** - Galeri, info produk, spesifikasi, tabs (Deskripsi/Spesifikasi/Pengiriman), produk terkait.
- **Categories** - Grid semua kategori dengan deskripsi dan jumlah produk.
- **About Us** - Cerita VoltixComputer, statistik, nilai-nilai, target pelanggan.
- **Contact** - Informasi kontak, form kontak (frontend only, tanpa backend).
- **404** - Halaman tidak ditemukan.

### Interaksi
- Shopping cart (LocalStorage) - tambah, hapus, ubah jumlah, hitung subtotal.
- Search produk real-time.
- Filter kategori (multi-select).
- Filter rentang harga (slider + input).
- Sorting (termurah, termahal, terbaru).
- Pagination frontend (9 produk per halaman).
- Mobile menu (responsive).
- Smooth scrolling.
- Hover animation & transisi halus.
- Newsletter form (validasi sederhana).
- Contact form (validasi sederhana).

### Desain
- Color palette: Primary `#DC2626` (Merah), Secondary `#991B1B`, Background putih, Background Secondary `#F8FAFC`.
- Typography: Inter (Google Fonts) dengan fallback system fonts.
- Ikon: Inline SVG (Lucide-style) - tidak ada dependensi eksternal.
- Responsive: Desktop, tablet, smartphone.
- Whitespace cukup, card sudut membulat, shadow lembut.

### Produk
Total **26 produk** dalam **10 kategori**:
- Laptop (4): ASUS ROG Strix G16, Lenovo Legion 5, Acer Nitro V15, ASUS Vivobook 14.
- Processor (4): Intel Core i5, Intel Core i7, AMD Ryzen 5, AMD Ryzen 7.
- Graphics Card (4): NVIDIA RTX 4060, RTX 4070, AMD RX 7600, RX 7800 XT.
- Motherboard (3): ASUS TUF B650, MSI MAG B760, Gigabyte B550 AORUS.
- RAM (2): Corsair Vengeance DDR5, Kingston Fury Beast DDR5.
- Storage (3): Samsung 990 PRO, WD Black SN850X, Kingston NV2.
- Power Supply (1): Corsair RM850e 850W.
- Accessories (3): Logitech G502 X Plus, Keychron Q1 Pro, HyperX Cloud III.
- Monitor (1): LG UltraGear 27GP850.
- Networking (1): ASUS RT-AX82U.

Gambar produk menggunakan SVG ilustrasi yang di-generate lokal (tidak ada broken image, tidak ada dependensi URL eksternal).

---

## Struktur Folder

```
voltixcomputer/
├── README.md                       ← Dokumen ini
├── package.json                    ← Npx script untuk build
├── .github/
│   └── workflows/
│       └── deploy.yml               ← GitHub Actions: build & deploy otomatis
├── dist/                           ← OUTPUT BUILD (siap deploy ke GitHub Pages)
│   ├── index.html
│   ├── products.html
│   ├── about.html
│   ├── contact.html
│   ├── categories.html
│   ├── 404.html
│   ├── data.json                   ← Salinan data produk (referensi)
│   ├── product/                    ← 26 halaman detail produk
│   │   ├── p001.html
│   │   ├── p002.html
│   │   └── ... (p001-p026)
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── products-data.js        ← Data produk sebagai JS object
│   │   ├── cart.js                  ← Logika keranjang (LocalStorage)
│   │   ├── main.js                  ← Interaksi utama
│   │   ├── products-page.js        ← Filter/sort/pagination
│   │   ├── product-detail.js       ← Halaman detail produk
│   │   └── pages.js                ← Home & categories rendering
│   └── images/
│       ├── logo.svg
│       ├── hero.svg
│       ├── promo-banner.svg
│       ├── cat-*.svg                ← 10 gambar kategori
│       └── products/
│           ├── *.svg                ← 26 gambar produk
│           └── placeholder.svg      ← Fallback image
├── scripts/                        ← Script build & generator
│   ├── build_static.py             ← Static site generator (utama)
│   ├── gen_images.py                ← Generator SVG images
│   └── data.json                    ← Sumber data produk
└── laravel/                        ← Laravel source (lingkungan pengembangan)
    ├── composer.json
    ├── artisan                     (placeholder, generate via composer)
    ├── routes/
    │   └── web.php
    ├── config/
    │   └── products.php             ← Data produk (PHP array)
    ├── app/
    │   └── Http/Controllers/
    │       └── PageController.php
    ├── resources/
    │   └── views/
    │       ├── layouts/
    │       │   └── app.blade.php
    │       ├── components/
    │       │   ├── announcement-bar.blade.php
    │       │   ├── navbar.blade.php
    │       │   ├── cart-drawer.blade.php
    │       │   ├── footer.blade.php
    │       │   ├── product-card.blade.php
    │       │   └── category-card.blade.php
    │       ├── pages/
    │       │   ├── home.blade.php
    │       │   ├── products.blade.php
    │       │   ├── categories.blade.php
    │       │   ├── about.blade.php
    │       │   ├── contact.blade.php
    │       │   ├── 404.blade.php
    │       │   └── product-not-found.blade.php
    │       └── products/
    │           └── detail.blade.php
    ├── scripts/
    │   ├── build_static.py         ← Salinan generator untuk Laravel
    │   └── data.json
    └── public/
        ├── css/style.css
        ├── js/*.js
        └── images/
```

---

## Persyaratan Sistem

### Untuk Menjalankan Laravel (Opsi 1)
- PHP 8.2+
- Composer 2.5+
- Node.js 18+ (opsional, untuk npm scripts)

### Untuk Build Statis (Opsi 2 - Direkomendasikan)
- Python 3.10+
- Browser modern (untuk preview)

### Untuk Deploy
- Akun GitHub
- Repository Git

---

## Cara Menjalankan Secara Lokal (Laravel)

VoltixComputer menggunakan Laravel sebagai lingkungan pengembangan. Tidak ada database yang diperlukan.

### 1. Install Laravel dependencies

```bash
cd voltixcomputer/laravel
composer install
```

> Jika Anda belum punya file `artisan` dan struktur dasar Laravel, generate dengan:
> ```bash
> composer create-project laravel/laravel temp-laravel
> cp -r temp-laravel/artisan .
> cp -r temp-laravel/bootstrap .
> cp -r temp-laravel/config/app.php config/
> cp -r temp-laravel/public/index.php public/
> cp -r temp-laravel/resources/views/welcome.blade.php resources/views/  # contoh
> rm -rf temp-laravel
> ```
> Lalu copy folder `routes/`, `config/products.php`, `app/Http/Controllers/PageController.php`, dan `resources/views/` dari repo ini.

### 2. Setup environment

```bash
cp .env.example .env
php artisan key:generate
```

### 3. Jalankan server

```bash
php artisan serve
```

Buka `http://localhost:8000` di browser.

### 4. Catatan

- Tidak ada migration database (tidak diperlukan).
- Tidak ada seed (data sudah ada di `config/products.php`).
- Semua aset (CSS, JS, gambar) ada di `public/`.

---

## Cara Menjalankan Versi Statis

Versi statis adalah output build yang dapat langsung di-deploy ke GitHub Pages atau hosting statis lainnya. Tidak memerlukan PHP atau Laravel.

### 1. Build (regenerasi)

```bash
cd voltixcomputer
python3 scripts/build_static.py
```

Output: `dist/` folder berisi semua halaman HTML, CSS, JS, dan gambar.

### 2. Jalankan local server

```bash
cd dist
python3 -m http.server 8080
```

Buka `http://localhost:8080` di browser.

### Atau gunakan Live Server (VS Code)

Install ekstensi **Live Server**, klik kanan pada `dist/index.html`, pilih **Open with Live Server**.

---

## Cara Menambah Produk Baru

### Opsi A: Edit `config/products.php` (Laravel)

Buka `laravel/config/products.php` dan tambahkan array produk baru ke array `products`:

```php
[
    'id'            => 'p027',
    'name'          => 'Nama Produk Baru',
    'category'      => 'laptop',
    'categoryName'   => 'Laptop',
    'price'         => 15999000,
    'discountPrice' => 14999000,  // atau null jika tidak ada diskon
    'badge'         => 'New Arrival',  // 'New Arrival', 'Best Seller', atau null
    'status'        => 'in-stock',
    'description'   => 'Deskripsi produk...',
    'specs'         => [
        'Processor' => '...',
        'RAM'       => '...',
        // ...
    ],
    'images'        => ['laptop-baru'],  // nama file SVG tanpa ekstensi
],
```

### Opsi B: Edit `scripts/data.json` (untuk build statis)

Edit file `scripts/data.json`, tambahkan objek ke array `products`:

```json
{
    "id": "p027",
    "name": "Nama Produk Baru",
    "category": "laptop",
    "categoryName": "Laptop",
    "price": 15999000,
    "discountPrice": 14999000,
    "badge": "New Arrival",
    "status": "in-stock",
    "description": "Deskripsi produk...",
    "specs": { "Processor": "...", "RAM": "..." },
    "images": ["laptop-baru"]
}
```

### Buat gambar produk

Tambahkan file SVG gambar produk baru di `dist/images/products/<nama>.svg`. Anda bisa:

1. **Manual**: Copy SVG template dari produk lain dan modifikasi.
2. **Generate**: Edit `scripts/gen_images.py`, tambahkan fungsi generator untuk gambar baru, lalu jalankan:
   ```bash
   python3 scripts/gen_images.py
   ```

### Rebuild

Setelah menambah produk, jalankan ulang build:

```bash
python3 scripts/build_static.py
```

Halaman detail produk baru akan otomatis di-generate di `dist/product/p027.html`.

---

## Cara Melakukan Build Statis

Build statis menghasilkan folder `dist/` yang berisi semua halaman HTML, CSS, JS, dan gambar siap deploy.

### Langkah

```bash
# 1. Pastikan Anda berada di root project
cd voltixcomputer

# 2. (Opsional) Regenerate gambar produk
python3 scripts/gen_images.py

# 3. Build semua halaman HTML
python3 scripts/build_static.py
```

### Output

```
dist/
├── index.html
├── products.html
├── categories.html
├── about.html
├── contact.html
├── 404.html
├── product/
│   ├── p001.html
│   ├── p002.html
│   └── ... (26 file)
├── css/style.css
├── js/*.js
└── images/
```

### Verifikasi build

```bash
# Cek file utama
ls dist/index.html
ls dist/products.html
ls dist/css/style.css

# Hitung halaman produk
ls dist/product/*.html | wc -l   # Harus: 26
```

### Test build secara lokal

```bash
cd dist
python3 -m http.server 8080
# Buka http://localhost:8080
```

---

## Deployment ke GitHub Pages

### Prasyarat

- Repo di GitHub (publik atau privat, publik untuk GitHub Pages gratis).
- Folder `dist/` sudah di-build (lihat langkah di atas).

### Langkah Manual

#### Metode 1: Upload folder `dist/` langsung (sub-folder branch `gh-pages`)

```bash
# 1. Build
python3 scripts/build_static.py

# 2. Buat branch gh-pages dari dist/
cd dist
git init
git remote add origin https://github.com/USERNAME/REPO.git
git checkout -b gh-pages
git add .
git commit -m "Deploy to GitHub Pages"
git push -f origin gh-pages
cd ..
```

#### Metode 2: Aktifkan GitHub Pages dari branch utama

1. Push seluruh repo ke GitHub.
2. Buka **Settings → Pages** di repo Anda.
3. **Source**: Deploy from a branch.
4. **Branch**: `main` / Folder: `/dist`.
5. Klik **Save**.
6. Tunggu beberapa menit, situs akan tersedia di `https://USERNAME.github.io/REPO/`.

### Path relatif (penting!)

Build statis menggunakan path relatif (`../css/style.css` untuk halaman di subfolder `product/`), sehingga:

- ✅ Bekerja di `https://username.github.io/REPO/`
- ✅ Bekerja di `https://username.github.io/` (jika repo = `username.github.io`)
- ✅ Bekerja di `http://localhost:8080/`

**Tidak perlu konfigurasi base URL tambahan.** JavaScript sudah menangani path relatif via variabel `window.VoltixComputer_BASE`.

---

## Deployment Otomatis dengan GitHub Actions

Repo ini sudah termasuk workflow GitHub Actions di `.github/workflows/deploy.yml` yang akan:

1. Build ulang situs statis dari `scripts/data.json` setiap kali ada push ke branch `main`.
2. Verifikasi build (cek file-file penting).
3. Deploy folder `dist/` ke GitHub Pages.

### Setup

1. **Push repo ke GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: VoltixComputer Technology Store"
   git branch -M main
   git remote add origin https://github.com/USERNAME/voltixcomputer.git
   git push -u origin main
   ```

2. **Aktifkan GitHub Pages**:
   - Buka repo di GitHub → **Settings** → **Pages**.
   - **Build and deployment** → **Source**: **GitHub Actions**.
   - Tidak perlu pilih branch (workflow akan otomatis deploy).

3. **Trigger workflow**:
   - Workflow akan jalan otomatis setiap push ke `main`.
   - Atau buka tab **Actions** → pilih workflow **Build and Deploy to GitHub Pages** → klik **Run workflow**.

4. **Cek status**:
   - Tab **Actions** → lihat status workflow.
   - Jika sukses, URL situs akan muncul di action log: `https://USERNAME.github.io/voltixcomputer/`.

### Catatan workflow

- Menggunakan Python 3.12 untuk build (sudah pre-installed di `ubuntu-latest`).
- Menggunakan `actions/configure-pages`, `actions/upload-pages-artifact`, dan `actions/deploy-pages` (action resmi GitHub).
- Workflow hanya membutuhkan folder `scripts/` dan `.github/workflows/` untuk berjalan. Folder `dist/` dan `laravel/` tidak diperlukan untuk deploy (akan di-generate otomatis).

---

## Customisasi

### Warna

Edit CSS variables di awal `dist/css/style.css` (dan `laravel/public/css/style.css`):

```css
:root {
    --color-primary: #DC2626;
    --color-primary-dark: #991B1B;
    --color-primary-light: #FEE2E2;
    --color-bg: #FFFFFF;
    --color-bg-secondary: #F8FAFC;
    --color-text: #171717;
    --color-border: #E5E7EB;
    /* ... */
}
```

### Font

Edit `<link>` Google Fonts di `scripts/build_static.py` (fungsi `page_template`) dan `laravel/resources/views/layouts/app.blade.php`.

### Logo

Replace file `dist/images/logo.svg` dan `laravel/public/images/logo.svg` dengan logo Anda sendiri (SVG, 180×48 px direkomendasikan).

### Informasi kontak

Edit di tempat berikut:
- `scripts/build_static.py` (fungsi `footer()`) → untuk build statis.
- `laravel/resources/views/components/footer.blade.php` → untuk Laravel.
- `laravel/resources/views/pages/contact.blade.php` → untuk halaman Contact.

### Gambar produk

Semua gambar produk adalah SVG yang di-generate oleh `scripts/gen_images.py`. Untuk mengganti dengan foto asli:

1. Simpan gambar (PNG/JPG/SVG) di `dist/images/products/` dan `laravel/public/images/products/`.
2. Update `images` array di `scripts/data.json` dan `laravel/config/products.php` agar sesuai dengan nama file.
3. Rebuild: `python3 scripts/build_static.py`.

Fallback image: jika gambar gagal dimuat, akan otomatis menggunakan `images/products/placeholder.svg`.

---

## FAQ

### Q: Apakah saya perlu PHP untuk menjalankan website?
**Tidak.** Versi statis (`dist/`) hanya butuh browser. PHP hanya diperlukan jika Anda ingin menjalankan versi Laravel secara lokal untuk development.

### Q: Apakah ada database?
**Tidak ada.** Semua data produk disimpan dalam PHP array (`config/products.php`) atau JSON (`scripts/data.json`). Tidak ada MySQL, PostgreSQL, atau database lain.

### Q: Bagaimana cara menambah produk baru?
Lihat bagian [Cara Menambah Produk Baru](#cara-menambah-produk-baru).

### Q: Apakah shopping cart menyimpan data setelah refresh?
**Ya.** Cart menggunakan LocalStorage browser, sehingga data tetap ada setelah refresh. Tetapi data tidak dibagi antar device (LocalStorage bersifat per-browser).

### Q: Bisakah saya menggunakan domain sendiri?
**Ya.** Setelah deploy ke GitHub Pages, Anda bisa menambahkan custom domain di **Settings → Pages → Custom domain**. Path relatif akan tetap bekerja.

### Q: Apakah form contact dan newsletter benar-benar mengirim email?
**Tidak.** Form ini hanya frontend (validasi + pesan sukses). Untuk mengaktifkan pengiriman nyata, hubungkan ke layanan seperti Formspree, EmailJS, atau Netlify Forms.

### Q: Mengapa gambar produk berupa SVG ilustrasi, bukan foto asli?
Untuk memastikan tidak ada broken image dan tidak ada dependensi pada URL eksternal. Anda bisa menggantinya dengan foto asli (lihat [Customisasi](#customisasi)).

### Q: Bisakah saya hosting selain GitHub Pages?
**Ya.** Output `dist/` adalah HTML/CSS/JS murni. Bisa di-hosting di Netlify, Vercel, Cloudflare Pages, atau hosting statis lainnya.

### Q: Berapa ukuran total build?
Sekitar 1-2 MB (termasuk semua SVG). Sangat ringan, load cepat.

### Q: Apakah website responsif?
**Ya.** Desain responsive untuk desktop (1280px+), tablet (768-1024px), dan smartphone (320-768px).

---

## Lisensi

MIT License - bebas digunakan, dimodifikasi, dan didistribusikan.

## Kredit

**VoltixComputer Technology Store** - Power Your Digital World.

Dibangun dengan Laravel + Static Site Generator untuk GitHub Pages.
