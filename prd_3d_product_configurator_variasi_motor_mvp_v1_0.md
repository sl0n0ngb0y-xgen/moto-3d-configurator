# Product Requirements Document (PRD): Web 3D Product Configurator Variasi Motor

| Metadata | Detail |
| :--- | :--- |
| **Nama Proyek** | 3D Product Configurator Bodi Plastik & Variasi Motor (MVP v1.0) |
| **Pemilik Produk** | Brand Internal (Eksklusif Produk Sendiri) |
| **Penempatan Platform** | Terintegrasi pada Web E-Commerce Custom (Domain sama, misal: `brandmu.com/configurator`) |
| **Target Rilis** | MVP Versi 1.0 (Aset & Konfigurasi dikelola Developer, tanpa CMS Admin) |
| **Tim Terlibat** | Product Owner, Staf 3D (Scan & Cleanup), Frontend/WebGL Developer, Backend Developer (Web Custom) |
| **Tanggal Dokumen** | 3 Desember 2026 |

---

## 1. Ringkasan Eksekutif & Tujuan Bisnis

Aplikasi ini adalah fitur **3D Product Configurator interaktif berbasis web** yang ditanam langsung di toko online *custom* milik brand. Pelanggan dapat memilih tipe motor, memasang dan melepas berbagai part bodi plastik maupun shockbreaker secara *real-time* dalam tampilan 360 derajat, mengganti warna part, dan langsung memasukkan seluruh part yang terpasang ke keranjang belanja dalam satu klik.

> **Tujuan Utama MVP:**
> - Meningkatkan kepercayaan (*buyer confidence*) pelanggan terhadap kecocokan bentuk dan kombinasi warna part sebelum membeli.
> - Meningkatkan *Average Order Value (AOV)* dengan mendorong pelanggan mencoba dan membeli beberapa part sekaligus (*mix & match*) via fitur *"Masukkan semua part ke keranjang"*.
> - Memvalidasi performa pengalaman 3D di perangkat *mobile* dengan efisiensi biaya pengembangan (tanpa membangun Admin CMS di tahap awal).

---

## 2. Ruang Lingkup Produk (Scope MVP)

### 2.1. Matriks Model Motor & Part yang Didukung
Seluruh produk yang ditampilkan merupakan produk eksklusif brand sendiri.

| Kategori | Model Motor (MVP) | Part yang Dapat Diganti (Mesh & Color) | Aturan Pembelian |
| :--- | :--- | :--- | :--- |
| **Trail** | Honda CRF 150L, Kawasaki KLX 150 | • Spakbor Depan<br>• Headlamp / Batok Depan<br>• Tail / Spakbor Belakang<br>• **Shroud**<br>• **Side Panel** | • Spakbor, Headlamp, Tail: **Bisa Ecer**<br>• Shroud: **Wajib Sepasang (Kiri-Kanan)**<br>• Side Panel: **Wajib Sepasang (Kiri-Kanan)** |
| **Matic** | Yamaha NMAX, Honda Vario, Honda Beat | • Batok Depan<br>• Spakbor Depan<br>• Shockbreaker | • Semua part **Bisa Ecer** (sesuai SKU tunggal/set bawaan shockbreaker) |
| **Bebek** | Model Bebek (sesuai prioritas aset scan) | • Batok Depan<br>• Spakbor Depan<br>• Shockbreaker | • Semua part **Bisa Ecer** (sesuai SKU shockbreaker) |

### 2.2. Di Luar Ruang Lingkup (Out of Scope — Fase Selanjutnya)
- **Admin CMS / Dashboard Upload:** Penambahan model motor, file `.glb`, pemetaan SKU, dan kategori pada v1.0 dikelola langsung oleh developer melalui file konfigurasi (*config file*) dan CDN.
- **Custom Decal / UV Texture Editor:** Pengguna tidak mengunggah gambar atau mengedit stiker grafis 2D secara bebas.
- **Halaman Checkout Terpisah:** Transaksi dan pembayaran tetap menggunakan halaman keranjang (*cart*) dan *checkout* bawaan web e-commerce *custom*.

---

## 3. Kebutuhan Fungsional & Alur Pengguna (User Flow)

### 3.1. Pemilihan Motor (Model Switcher)
1. Saat halaman `/configurator` dibuka, sistem memuat 1 model motor *default* (misal: CRF 150L) dengan part standar pabrikan (*stock*).
2. Pengguna dapat mengganti motor melalui menu *dropdown* atau *modal* pemilih motor (CRF 150L, KLX 150, NMAX, Vario, Beat, Bebek).
3. Ketika motor diganti, daftar kategori part di panel menu otomatis menyesuaikan matriks pada Bagian 2.1, dan pilihan keranjang sementara di-reset (dengan konfirmasi jika pengguna sudah memilih beberapa part).

### 3.2. Interaksi 3D Viewport
- **Kontrol Kamera 360°:** Pengguna dapat memutar motor secara horizontal 360° (*OrbitControls*) dan melakukan *zoom in/out*.
- **Batasan Kamera (*Camera Clamping*):** Sudut vertikal (*polar angle*) dibatasi agar kamera tidak menembus lantai (bawah motor), serta jarak *zoom* minimum dan maksimum dibatasi agar kamera tidak masuk ke dalam *mesh* mesin atau menjauh terlalu jauh.
- **Camera Focus Preset (Auto-Focus):** Saat pengguna memilih kategori part tertentu (misal: "Shockbreaker" atau "Batok Depan"), kamera bergeser mulus (*smooth transition*) ke sudut pandang terbaik untuk melihat part tersebut.
- **Utilitas Viewport:** Tombol **Reset Kamera**, tombol **Reset ke Standar** (lepas semua part variasi), dan tombol **Simpan Gambar (Screenshot)** untuk mengunduh hasil tampilan motor saat ini dalam format `.png`.

### 3.3. Pemilihan Part, Warna, & Aturan Pasangan (*Pair Logic*)
- **Mesh Swapping:** Memilih part variasi akan menyembunyikan *mesh* part standar bawaan motor di slot tersebut dan menampilkan *mesh* part variasi yang dipilih. Pengguna juga dapat mengklik "Bawaan / Standar" untuk melepas part variasi.
- **Color / Finish Swapping:** Setiap part variasi menampilkan *color swatches* (pilihan warna & *finishing* seperti *Glossy* atau *Matte*) sesuai data varian SKU. Mengklik warna akan langsung memperbarui warna material pada objek 3D secara *real-time*.
- **Aturan Wajib Sepasang (Shroud & Side Panel):**
  - Memilih satu desain/warna **Shroud** otomatis memasang dan mengganti warna sisi **Kiri dan Kanan secara bersamaan**, serta dihitung sebagai **1 SKU (1 Set Kiri-Kanan)** di ringkasan harga.
  - Aturan yang sama berlaku untuk **Side Panel** (otomatis Kiri-Kanan = 1 SKU).

### 3.4. Ringkasan Harga & Perilaku Stok Habis (Opsi A)
- **Panel Ringkasan (*Live Summary*):** Menampilkan jumlah part variasi yang sedang terpasang, rincian nama part + varian warna + harga satuan, dan **Total Estimasi Harga** secara *real-time* (sinkron dengan harga di database toko *custom*).
- **Penanganan Varian Stok Habis (Out-of-Stock Preview Mode):**
  - Varian warna/part dengan `stock === 0` **tetap dapat diklik dan dipasang** pada motor 3D agar pelanggan tetap bisa melihat referensi tampilannya.
  - Pada tombol *swatch* warna dan daftar ringkasan, sistem menampilkan indikator visual jelas berupa label/badge **"Stok Habis"**.
  - Harga item yang stoknya habis tidak diikutsertakan dalam *subtotal* yang siap dibayar (atau ditampilkan tercoret dengan keterangan *"Tidak ikut masuk keranjang"*).

### 3.5. Integrasi Keranjang ("Masukkan Semua Part ke Keranjang")
Saat pengguna menekan tombol CTA **"Masukkan semua part ke keranjang"**:
1. Sistem melakukan validasi daftar SKU part variasi yang sedang aktif di motor (tidak termasuk part standar pabrikan).
2. **Skenario Semua Tersedia:** Seluruh SKU dikirim via API *bulk add-to-cart* ke backend web *custom*, lalu menampilkan notifikasi sukses dengan opsi **"Lihat Keranjang"** atau **"Lanjut Modifikasi"**.
3. **Skenario Sebagian Stok Habis:** Sistem secara otomatis menyaring dan hanya memasukkan SKU yang memiliki stok (`stock > 0`) ke keranjang, lalu memunculkan *modal/toast* notifikasi transparan.
4. **Skenario Semua Part Terpilih Stok Habis:** Tombol tetap memberikan umpan balik/peringatan bahwa tidak ada part yang tersedia untuk dimasukkan ke keranjang.

> **Contoh Copy Notifikasi (Sebagian Stok Habis):**
> *"X part berhasil dimasukkan ke keranjang. Y part berikut otomatis dilewati karena stok sedang habis: [Daftar Nama Part & Warna]."*

---

## 4. Arsitektur Teknis & Integrasi Web Custom

### 4.1. Rekomendasi Tech Stack (Frontend & 3D)
- **Framework:** React / Next.js dengan TypeScript (atau disesuaikan dengan *frontend stack* web *custom* saat ini; dapat juga di-embed sebagai *micro-frontend / isolated route* di `/configurator`).
- **3D Engine:** Three.js + React Three Fiber (`@react-three/fiber`) + `@react-three/drei`.
- **State Management:** Zustand (ringan dan optimal untuk sinkronisasi antara UI 2D dan Canvas 3D tanpa *re-render* berlebihan).
- **Styling:** Tailwind CSS dengan pendekatan *mobile-first responsive design*.
- **Hosting Aset 3D:** Object Storage + CDN (Cloudflare R2 atau AWS S3 + CloudFront) dengan header CORS dan *browser caching* aktif.

### 4.2. Kontrak API dengan Backend Web Custom
Karena berjalan di domain yang sama, halaman `/configurator` berbagi *session/auth cookie* atau *cart token* dengan toko utama. Tim backend web *custom* perlu menyediakan 2 endpoint API berikut:

#### 1. Sinkronisasi Harga & Stok Real-Time — `GET` / `POST /api/configurator/skus-status`
Mengambil harga terbaru dan jumlah stok untuk daftar SKU yang terdefinisi di konfigurator (dipanggil saat motor dipilih atau halaman dimuat).

**Contoh Response JSON:**
```json
{
  "skus": {
    "CRF-SHRD-BLK-SET": { "price": 250000, "stock": 12, "is_active": true },
    "CRF-FEND-RED":     { "price": 120000, "stock": 0,  "is_active": true },
    "CRF-HEAD-WHT":     { "price": 185000, "stock": 5,  "is_active": true }
  }
}
```

#### 2. Tambah Massal ke Keranjang — `POST /api/cart/bulk-add`
Menambahkan seluruh part yang tersedia dalam satu *request* atomik ke keranjang pengguna (mendukung baik *guest cart* maupun *logged-in user*).

**Contoh Request Payload:**
```json
{
  "items": [
    { "sku": "CRF-SHRD-BLK-SET", "qty": 1 },
    { "sku": "CRF-HEAD-WHT", "qty": 1 }
  ]
}
```

**Contoh Response JSON:**
```json
{
  "status": "partial_success",
  "added_skus": ["CRF-SHRD-BLK-SET", "CRF-HEAD-WHT"],
  "skipped_out_of_stock": [
    { "sku": "CRF-FEND-RED", "name": "Spakbor Depan CRF - Merah" }
  ],
  "cart_total_items": 2,
  "cart_url": "/cart"
}
```

### 4.3. Struktur Konfigurasi Data MVP (Dikelola Developer)
Untuk v1.0, seluruh pemetaan motor, slot part, link CDN `.glb`, kode warna HEX/PBR, dan SKU disimpan dalam file konfigurasi JSON terstruktur (misal `catalog-config.json`) agar mudah diperbarui developer dan mudah dimigrasi ke database/CMS pada fase v2.0.

---

## 5. SOP Serah Terima Aset 3D (Staf 3D Scanner ke Developer)

Agar hasil *3D scan* mentah (`.stl`) yang diolah staf internal langsung bekerja mulus tanpa pergeseran posisi di web, setiap file wajib mematuhi standar teknis berikut sebelum diserahkan ke developer:

| Parameter | Standar Wajib |
| :--- | :--- |
| **Format Ekspor** | `.glb` (glTF 2.0 Binary) dengan **Draco Compression** aktif. |
| **Skala Dunia (*Scale*)** | Real-world metric: `1 unit Blender = 1 meter`, dan seluruh *Transform (Location, Rotation, Scale)* wajib sudah di-`Apply` (`Ctrl+A`). |
| **Titik Pusat (*Origin & Alignment*)** | Setiap motor memiliki 1 *master scene* Blender. Titik `(0, 0, 0)` diletakkan di permukaan lantai tepat di tengah sumbu bawah motor. **Semua part variasi harus diekspor dari posisi terpasangnya terhadap origin motor tersebut** sehingga developer cukup me-load part di `(0, 0, 0)` dan part langsung menempel presisi. |
| **Target Poligon (*Triangle Budget*)** | • **Base Motor** (rangka, mesin, ban, stang, jok): Maks. **80.000 – 120.000 triangles**.<br>• **Part Variasi Individual** (spakbor, batok, shockbreaker): Maks. **15.000 – 30.000 triangles**.<br>• **Part Sepasang** (Shroud L+R, Side Panel L+R): Diekspor sebagai **1 file `.glb` gabungan kiri-kanan**, maks. **35.000 triangles**. |
| **Ukuran File Maksimal** | • Base Motor: Maks. **5–8 MB** (setelah Draco).<br>• Part Variasi: Maks. **1–2.5 MB** per file. |
| **Kebersihan Mesh (*Cleanup*)** | Lubang bekas *scan* sudah ditambal (*Fill Holes*), *surface noise* sudah diperhalus (*Smooth*), *Normals* menghadap ke luar (*Recalculate Outside*), dan *Auto Smooth* aktif agar pantulan plastik tidak patah-patah (*faceted*). |
| **Penamaan Material (Color Swapping)** | Bagian bodi yang warnanya bisa diganti lewat kode wajib menggunakan nama material baku: **`MAT_PAINTABLE`** (plastik warna utama) dan **`MAT_SPRING`** / **`MAT_TUBE`** (khusus per & tabung shockbreaker). Bagian non-warna (baut, karet, bracket hitam permanen) diberi nama **`MAT_STATIC`**. |
| **Konvensi Nama File** | `[kode_motor]_[slot]_[nama_model].glb`<br>Contoh:<br>• `crf150l_base.glb` (tanpa bodi yang bisa diganti)<br>• `crf150l_shroud_stock.glb` (bawaan standar)<br>• `crf150l_shroud_v1.glb` (variasi brand)<br>• `nmax_shock_tabung_v1.glb` |

---

## 6. Persyaratan Non-Fungsional (Performa & UX Mobile)

- **Desain Mobile-First:** Mayoritas pembeli variasi motor mengakses lewat smartphone. Tata letak *mobile* menempatkan *3D Canvas* di 55–60% bagian atas layar, dan panel pilihan part/warna berupa *drawer* atau *tab* horizontal yang mudah dijangkau satu ibu jari di 40–45% bagian bawah.
- **Target Performa:**
  - Waktu muat awal (*Initial Model Load*) di bawah **4 detik** pada koneksi 4G standar (tampilkan *progress bar* persentase loading yang jelas).
  - *Frame rate* stabil minimal **30–60 FPS** pada perangkat Android kelas menengah (RAM 4–6 GB).
- **Pencahayaan Realistis & Ringan:** Menggunakan **HDRI Environment Map** (resolusi 1K/2K format `.hdr` atau `.exr` terkompresi) dan *Contact Shadows* untuk menghasilkan kilap plastik (*glossy/matte*) dan kilap logam shockbreaker tanpa membebani GPU dengan banyak lampu dinamis.
- **Manajemen Memori WebGL:** Setiap kali pengguna berganti model motor atau melepas part yang tidak terpakai, sistem wajib memanggil `.dispose()` pada *geometry*, *material*, dan *texture* lama (atau menerapkan *LRU cache* terbatas) agar tab browser HP tidak *crash* karena kehabisan RAM.

---

## 7. Rencana Milestone & Kriteria Penerimaan (Acceptance Criteria)

Skema pembagian kerja ini dapat langsung digunakan sebagai acuan termin pembayaran kepada *freelance developer*:

| Milestone | Estimasi | Deliverable Utama | Kriteria Penerimaan (Acceptance Criteria) |
| :--- | :--- | :--- | :--- |
| **M1: Proof of Concept & Pipeline Aset** | Minggu 1 | Setup proyek, 1 *base model* motor (misal CRF 150L) + 2 part variasi jalan di *3D Viewer*. | Staf 3D dan developer sepakat pada SOP `.glb`; part menempel presisi tanpa melayang; *lighting* plastik terlihat realistis; *frame rate* lancar saat dibuka di HP uji coba. |
| **M2: Core Configurator & Multi-Motor** | Minggu 2–3 | Seluruh motor MVP (CRF, KLX, NMAX, Vario, Beat, Bebek), fitur *mesh & color swapping*, *pair logic* (shroud & side panel), *camera focus*, dan *screenshot*. | Semua part berpindah instan; ganti warna bekerja pada material `MAT_PAINTABLE`; Shroud & Side Panel selalu terpasang berpasangan kiri-kanan; perpindahan antar motor tidak menyebabkan *memory leak* atau *crash*. |
| **M3: Integrasi E-Commerce & Stok (Opsi A)** | Minggu 4 | Integrasi API harga/stok real-time, panel ringkasan harga, *bulk add-to-cart*, dan logika *skip* stok habis. | Harga & stok sesuai database toko; varian stok habis tetap bisa dicoba di 3D dengan label "Stok Habis"; klik *"Masukkan semua part ke keranjang"* hanya memasukkan item tersedia dan menampilkan notifikasi item yang dilewati. |
| **M4: QA, Optimasi Mobile, & Go-Live** | Minggu 5 | Uji beban di berbagai perangkat (iOS Safari & Android Chrome), optimasi CDN, *deployment* ke `/configurator`. | Skor stabilitas lolos tes di minimal 3 perangkat HP berbeda; transaksi *end-to-end* dari configurator hingga masuk keranjang toko berjalan 100% tanpa *error*. |