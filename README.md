# Semesta Bangun Abadi

Website company profile dan dashboard admin demo untuk C.V. Semesta Bangun Abadi, kontraktor sipil, mekanikal dan elektrikal, serta renovasi.

## Struktur

```text
index.html               Halaman website dan dashboard
assets/
  css/
    main.css             Semua tampilan website dan dashboard
  js/
    config.js            Nomor WhatsApp awal dan akun dummy
    data.js              Data contoh, penyimpanan lokal, fungsi bantu
    site.js              Kontak, galeri, menu, form konsultasi
    admin.js             Login dan dashboard admin
```

## Fitur

- Company profile: klien, tentang kami, layanan, alur kerja, galeri, kontak
- Galeri proyek dengan saringan Sipil, M&E, Renovasi
- Form konsultasi yang masuk ke dashboard sebagai leads
- Dashboard admin: ringkasan, leads masuk, galeri proyek, pengaturan
- Export, import, dan reset data demo

## Akun admin demo

Klik Login Admin di menu atas. Kredensial demo dibagikan terpisah oleh pemilik website, tidak ditulis di repo ini.

## Catatan penting

Data dashboard tersimpan di `localStorage` browser yang dipakai, bukan di server. Akun dummy ini untuk explore, bukan pengaman beneran. Untuk pemakaian perusahaan, dashboard perlu backend, database, dan login server supaya leads dari pengunjung website masuk ke satu tempat dan bisa dibuka dari perangkat mana pun.

Nomor WhatsApp perusahaan diganti lewat dashboard menu Pengaturan, format `6281234567890`.

## Jalan lokal

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Deploy

Repo ini static site tanpa build step. Import ke Vercel dengan framework preset Other, root directory repo ini, lalu Deploy.
