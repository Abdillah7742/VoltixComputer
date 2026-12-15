# VoltixComputer - Technology Store

> **Power Your Digital World.**

Website e-commerce statis modern dan responsif untuk toko teknologi **VoltixComputer** (laptop, PC, dan komponen hardware). Dibangun dengan **HTML5, Bootstrap 5.3.3 CDN, Bootstrap Icons CDN, dan JavaScript** tanpa backend/database.

## Live Demo
- GitHub Pages: https://abdillah7742.github.io/VoltixComputer/
- Lokal (Laragon): `http://voltixcomputer.test`

## Fitur Utama
- **Responsif Penuh (Bootstrap 5 CDN)**: Navbar collapse, offcanvas keranjang belanja, offcanvas filter produk di mobile, tabs spesifikasi, dan toast notifikasi.
- **26 Produk & 10 Kategori**: Laptop, Processor, Graphics Card, Motherboard, RAM, Storage, Power Supply, PC Accessories, Monitor, dan Networking.
- **Interaksi Frontend**: Pencarian produk, filter kategori & rentang harga, sorting, pagination, dan keranjang belanja berbasis `localStorage`.
- **Aset Lokal SVG**: Semua ilustrasi produk dan kategori berupa SVG ringan tanpa ketergantungan gambar eksternal.

## Struktur Folder
```
VoltixComputer/
├── index.html          # Beranda
├── products.html       # Katalog produk (filter, search, sort, pagination)
├── categories.html     # Daftar semua kategori
├── about.html          # Tentang VoltixComputer
├── contact.html        # Kontak & form pesan
├── 404.html            # Halaman tidak ditemukan
├── product/            # 26 halaman detail produk (p001.html - p026.html)
├── css/style.css       # Tema warna merah VoltixComputer di atas Bootstrap 5
├── js/
│   ├── products-data.js
│   └── app.js
└── images/             # Logo, hero, banner, kategori, dan produk (SVG)
```
