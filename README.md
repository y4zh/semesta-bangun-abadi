# Website Company Profile dan Dashboard Admin Demo: C.V. Semesta Bangun Abadi

Aplikasi web statis murni berbasis HTML5, CSS3, dan Vanilla JavaScript (ES6+) tanpa proses build untuk profil perusahaan konstruksi **C.V. Semesta Bangun Abadi**, dilengkapi Dashboard Admin Demo berbasis penyimpanan lokal browser (`localStorage` dan `sessionStorage`).

## Struktur Direktori

```text
.
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── main.css
    ├── img/
    │   ├── hero-konstruksi.webp
    │   ├── layanan-sipil.webp
    │   ├── layanan-me.webp
    │   └── layanan-renovasi.webp
    └── js/
        ├── config.js
        ├── data.js
        ├── site.js
        └── admin.js
```

## Fitur Utama
Halaman Publik (#/)
 * Header responsif dengan navigasi satu baris pada desktop dan menu buka-tutup pada perangkat mobile.
 * Bagian Hero, Segmen Klien, Tentang Kami (Visi, Misi, Nilai), Layanan dengan akordeon interaktif, Alur Kerja 6 tahap, Galeri Jenis Pekerjaan dengan filter kategori, serta Kontak dan Formulir Konsultasi.
 * Seluruh detail kontak perusahaan (WhatsApp, Email, Alamat, Jam Operasional) dikosongkan secara default dan ditarik langsung dari pengaturan Dashboard Admin.
 * Formulir konsultasi menyimpan permintaan sebagai leads baru di localStorage dan membuka pesan WhatsApp terstruktur apabila nomor WhatsApp perusahaan sudah dikonfigurasi.
Dashboard Admin Demo (#/admin)
 * Autentikasi sesi berbasis sessionStorage dengan pencocokan hash SHA-256 melalui Web Crypto API (beserta fallback SHA-256 untuk akses lokal).
 * Ringkasan: Metrik jumlah leads, grafik batang murni HTML/CSS berdasarkan status, dan daftar leads terbaru.
 * Manajemen Leads: Pencarian, filter status, perubahan status langsung, pintasan Chat WhatsApp calon klien, tambah lead manual, dan hapus dengan konfirmasi.
 * Galeri Proyek: Tambah, edit, hapus, serta tampilkan atau sembunyikan item galeri secara langsung ke halaman publik.
 * Pengaturan dan Data: Konfigurasi kontak publik (validasi WhatsApp format 628...), ekspor JSON, impor JSON tervalidasi, dan reset data demo.
Catatan Keamanan dan Batasan Demo
Dashboard Admin pada repositori ini merupakan simulasi sisi klien (client-side demo). Seluruh data hanya tersimpan pada browser masing-masing pengguna (localStorage) dan autentikasi tidak ditujukan untuk mengamankan data produksi. Untuk penggunaan operasional nyata, hubungkan autentikasi dan penyimpanan data ke server backend serta basis data terpisah.
Menjalankan Secara Lokal dan Deployment Vercel
 * Letakkan keempat aset ilustrasi .webp ke dalam folder assets/img/.
 * Buka index.html melalui server lokal (seperti Live Server di VS Code atau npx serve .).
 * Untuk deployment ke Vercel:
   * Hubungkan repositori GitHub semesta-bangun-abadi (branch main).
   * Pilih Framework Preset Other (Static), biarkan Build Command kosong, dan arahkan Output Directory ke root proyek (.).
