# C.V. Semesta Bangun Abadi

Website company profile statis (tanpa build step) beserta dashboard admin demo lokal untuk **C.V. Semesta Bangun Abadi**, kontraktor sipil, mekanikal dan elektrikal (M&E), serta renovasi dan pemeliharaan di seluruh Indonesia.

## Struktur file

```text
semesta-bangun-abadi/
  index.html
  vercel.json
  .gitignore
  README.md
  assets/
    css/
      main.css
    js/
      config.js
      data.js
      site.js
      admin.js
    img/
      hero.webp
      sipil.webp
      me.webp
      renovasi.webp
```

## Menambahkan ilustrasi WebP

Letakkan keempat ilustrasi editorial flat berformat WebP (lebar disarankan 1100px, rasio 4:3, tanpa teks di dalam gambar) ke folder `assets/img/`:

1. `assets/img/hero.webp` (gedung dua lantai sedang dibangun, crane, perancah, pekerja berhelm oranye, bata/semen, pohon tropis)
2. `assets/img/sipil.webp` (fondasi rumah, pengecoran, besi tulangan, bekisting, pemasangan bata)
3. `assets/img/me.webp` (teknisi panel distribusi listrik terbuka, pemasangan ducting AC dan pipa di plafon)
4. `assets/img/renovasi.webp` (pengecatan fasad ruko dua lantai dari perancah, penggantian genteng, motor terparkir)

Contoh konversi cepat menggunakan Python (Pillow) bila sumber gambar masih PNG/JPG:

```bash
python3 -c '
from PIL import Image
for name in ["hero", "sipil", "me", "renovasi"]:
    im = Image.open(f"{name}.jpg").convert("RGB")
    w = 1100
    h = int(im.height * (w / im.width))
    im.resize((w, h), Image.LANCZOS).save(f"assets/img/{name}.webp", "WEBP", quality=82, method=6)
'
```

## Menjalankan di lokal

Karena seluruh berkas adalah HTML, CSS, dan JavaScript vanilla tanpa build step, Anda cukup menyajikan folder proyek melalui server statis ringan:

```bash
python3 -m http.server 8080
```

Buka `http://localhost:8080` di browser.

## Fitur utama

- **Halaman publik**: header sticky dengan menu seluler (`Menu`), hero dengan tiga fakta singkat, empat jenis klien, profil tentang kami (visi, empat misi, empat nilai), akordeon tiga bidang layanan, alur kerja enam tahap, galeri enam jenis pekerjaan dengan filter kategori aktif, kontak dinamis, formulir konsultasi yang tersimpan sebagai leads, footer, dan tombol WhatsApp mengambang khusus tampilan HP.
- **Dashboard admin demo (`Login Admin`)**: ringkasan metrik dan grafik batang leads per status, pengelolaan leads (cari, filter, ubah status, chat WhatsApp, tambah manual, hapus dengan konfirmasi), pengelolaan galeri proyek (tambah, edit, tampil/sembunyikan, hapus), pengaturan kontak perusahaan, serta export/import JSON tervalidasi dan reset data demo.

## Batasan mode demo

- Seluruh data disimpan di `localStorage` browser pengguna saat ini, bukan di server atau basis data bersama.
- Sesi login admin menggunakan `sessionStorage` dan verifikasi hash SHA-256 di sisi klien. Ini bukan sistem pengamanan produksi.
- Untuk penggunaan perusahaan sungguhan, diperlukan backend, basis data, autentikasi server, dan manajemen kredensial melalui environment variable.
- Gambar pada galeri adalah ilustrasi jenis pekerjaan, bukan foto proyek nyata.
- Info kontak asli perusahaan belum diisi secara bawaan dan dapat diatur melalui menu Pengaturan di dashboard admin.

## Deploy ke GitHub dan Vercel

1. Inisialisasi repository dan commit pertama:

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit: company profile dan dashboard admin demo C.V. Semesta Bangun Abadi"
```

2. Buat repository baru bernama `semesta-bangun-abadi` di GitHub, lalu hubungkan dan push:

```bash
git remote add origin https://github.com/USERNAME_ANDA/semesta-bangun-abadi.git
git push -u origin main
```

3. Deploy di Vercel:
   - Impor repository `semesta-bangun-abadi` dari GitHub.
   - Framework Preset: **Other**.
   - Root Directory: root repository (`.`).
   - Build Command & Output Directory: biarkan kosong.
   - Environment Variables: tidak diperlukan.
   - Klik **Deploy**.
