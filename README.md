# 3D Product Configurator Variasi Motor (MVP v1.0)

Aplikasi Web 3D Product Configurator interaktif berbasis **Next.js (App Router + TypeScript)**, **Three.js / React Three Fiber / Drei**, **Zustand**, dan **Tailwind CSS**, dibangun sesuai spesifikasi [prd_3d_product_configurator_variasi_motor_mvp_v1_0.md](./prd_3d_product_configurator_variasi_motor_mvp_v1_0.md).

## Fitur MVP yang Sudah Tersedia
- **Multi-Motor (Trail, Matic, Bebek):** Honda CRF 150L (default), Kawasaki KLX 150, Yamaha NMAX 155, Honda Vario 160, Honda BeAT, dan Honda Supra X 125.
- **3D Viewport Interaktif:** Kamera 360° (*OrbitControls* + *camera clamping*), *auto-focus* mulus saat ganti slot part, tombol **Reset Kamera**, **Reset ke Standar**, dan **Simpan Gambar (.png)**.
- **Pipeline Aset `.glb` + Draco + Fallback 3D Otomatis:**
  - Decoder Draco lokal sudah tersedia di `public/draco/`.
  - Otomatis memuat `.glb` dari `public/models/` atau CDN (`NEXT_PUBLIC_ASSETS_CDN_URL`) dan menerapkan warna/finishing pada material `MAT_PAINTABLE`, `MAT_SPRING`, dan `MAT_TUBE` (membiarkan `MAT_STATIC` tetap utuh), dengan pembersihan memori WebGL (`.dispose()`).
  - Selama file `.glb` belum tersedia, otomatis menampilkan model 3D prosedural interaktif agar seluruh fitur dapat langsung diuji.
- **Pair Logic:** Slot **Shroud** dan **Side Panel** (Trail) otomatis terpasang & berubah warna di sisi Kiri + Kanan bersamaan sebagai 1 SKU set.
- **Out-of-Stock Preview Mode (Opsi A):** Varian dengan `stock === 0` tetap bisa dipasang & dilihat di 3D dengan label **"Stok Habis"**, harga dicoret dari subtotal, dan otomatis dilewati saat klik *"Masukkan semua part ke keranjang"*.
- **Kontrak API E-Commerce Custom (Built-in Mock):**
  - `GET`/`POST /api/configurator/skus-status`
  - `POST /api/cart/bulk-add`
  - Halaman simulasi keranjang di `/cart`

## Menjalankan Proyek
```bash
npm install
npm run dev
```
Buka `http://localhost:3000/configurator`.

## Integrasi Aset & Backend Produksi
Salin `.env.example` menjadi `.env.local` lalu sesuaikan:
- `NEXT_PUBLIC_ASSETS_CDN_URL` — URL CDN (Cloudflare R2 / S3+CloudFront) untuk file `.glb` (atau letakkan langsung di `public/models/`).
- `NEXT_PUBLIC_STORE_API_BASE_URL` — Base URL API backend toko custom Anda (kosongkan untuk memakai mock API bawaan Next.js).

Lihat panduan SOP ekspor Blender di [`public/models/README.md`](./public/models/README.md) dan konfigurasi katalog di [`src/data/catalog-config.json`](./src/data/catalog-config.json).
