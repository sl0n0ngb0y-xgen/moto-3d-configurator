# Folder Aset 3D (`.glb`) — SOP Serah Terima

Letakkan file `.glb` (glTF 2.0 Binary + Draco Compression) hasil olahan Blender ke folder ini (atau unggah ke CDN lalu set `NEXT_PUBLIC_ASSETS_CDN_URL` di `.env.local`).

## Konvensi Nama File
Format: `[kode_motor]_[slot]_[nama_model].glb`

Contoh untuk Honda CRF 150L:
- `crf150l_base.glb` (rangka, mesin, ban, stang, jok — tanpa bodi yang bisa diganti)
- `crf150l_front_fender_stock.glb` / `crf150l_front_fender_v1.glb` / `crf150l_front_fender_v2.glb`
- `crf150l_headlamp_stock.glb` / `crf150l_headlamp_v1.glb` / `crf150l_headlamp_v2.glb`
- `crf150l_shroud_stock.glb` / `crf150l_shroud_v1.glb` (gabungan kiri + kanan dalam 1 file)
- `crf150l_side_panel_stock.glb` / `crf150l_side_panel_v1.glb` (gabungan kiri + kanan dalam 1 file)
- `crf150l_tail_fender_stock.glb` / `crf150l_tail_fender_v1.glb`

## Standar Wajib Blender
1. **Skala:** `1 unit Blender = 1 meter`, semua transform sudah di-`Apply` (`Ctrl+A`).
2. **Origin:** `(0, 0, 0)` di permukaan lantai tepat di tengah sumbu bawah motor. Semua part diekspor dari posisi terpasangnya terhadap origin tersebut.
3. **Nama Material:**
   - `MAT_PAINTABLE` — plastik bodi utama yang warnanya bisa diganti lewat kode.
   - `MAT_SPRING` — per shockbreaker.
   - `MAT_TUBE` — tabung shockbreaker.
   - `MAT_STATIC` — baut, karet, bracket permanen (tidak ikut berubah warna).
4. **Budget Poligon:** Base 80k–120k tris (5–8 MB), part satuan 15k–30k tris (1–2.5 MB), part sepasang maks 35k tris.

> Selama file `.glb` belum tersedia di folder ini / CDN, aplikasi otomatis menampilkan model 3D prosedural sebagai *placeholder* interaktif agar seluruh fitur tetap dapat diuji.
