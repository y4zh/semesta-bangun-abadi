window.SBA_CONFIG = Object.freeze({
  appName: "C.V. Semesta Bangun Abadi",
  schemaVersion: 1,
  storageKey: "sba_demo_state_v1",
  sessionKey: "sba_demo_session_v1",
  adminAuth: Object.freeze({
    username: "admin.semesta",
    passwordSha256: "04e7f992347ded8580a115cc888a2ff0cc616a55518c6c0ea0fd7ba8871d587b"
  }),
  leadStatuses: Object.freeze([
    "Baru",
    "Dihubungi",
    "Survei",
    "Penawaran",
    "Selesai",
    "Batal"
  ]),
  activeStatuses: Object.freeze(["Dihubungi", "Survei", "Penawaran"]),
  galleryCategories: Object.freeze(["Sipil", "M&E", "Renovasi"]),
  illustrationPresets: Object.freeze([
    {
      label: "Ilustrasi konstruksi gedung dan baja",
      path: "assets/img/hero.webp",
      defaultPosition: "center center"
    },
    {
      label: "Ilustrasi pekerjaan sipil dan fondasi",
      path: "assets/img/sipil.webp",
      defaultPosition: "center center"
    },
    {
      label: "Ilustrasi panel listrik dan ducting M&E",
      path: "assets/img/me.webp",
      defaultPosition: "center center"
    },
    {
      label: "Ilustrasi renovasi fasad ruko dan atap",
      path: "assets/img/renovasi.webp",
      defaultPosition: "center center"
    }
  ]),
  clients: Object.freeze([
    {
      title: "Pemilik proyek perorangan",
      description: "Pembangunan rumah tinggal, ruko, atau renovasi ruang dengan rincian biaya yang mudah dipahami."
    },
    {
      title: "Pengembang dan pelaku bisnis",
      description: "Konstruksi gudang, kantor, area usaha, dan pemeliharaan fasilitas operasional sesuai jadwal."
    },
    {
      title: "Instansi pemerintah dan BUMN",
      description: "Pekerjaan konstruksi serta perbaikan gedung dengan dokumentasi spesifikasi, K3, dan administrasi rapi."
    },
    {
      title: "Subkontraktor sesama kontraktor",
      description: "Dukungan pelaksanaan paket pekerjaan sipil, M&E, maupun finishing untuk mitra utama konstruksi."
    }
  ]),
  missions: Object.freeze([
    {
      title: "Mutu sesuai gambar dan spesifikasi",
      description: "Material, dimensi struktur, dan kerapian finishing mengikuti gambar kerja serta RKS yang disepakati."
    },
    {
      title: "Keselamatan dan kesehatan kerja (K3)",
      description: "Penerapan alat pelindung diri, penataan area kerja aman, dan pengawasan rutin di lapangan."
    },
    {
      title: "Serah terima sesuai jadwal dan biaya",
      description: "Pengendalian progres harian dan pencatatan perubahan pekerjaan agar anggaran tidak melonjak tanpa izin."
    },
    {
      title: "Komunikasi terbuka dengan klien",
      description: "Laporan berkala berupa foto progres, daftar pekerjaan selesai, dan diskusi langsung saat ada kendala teknis."
    }
  ]),
  values: Object.freeze([
    {
      title: "Mutu terukur",
      description: "Setiap tahap diperiksa berdasarkan standar kerja lapangan, bukan perkiraan kasar."
    },
    {
      title: "Keselamatan kerja",
      description: "Disiplin penggunaan APD dan pengamanan area kerja untuk melindungi pekerja serta lingkungan sekitar."
    },
    {
      title: "Tepat waktu",
      description: "Rencana kerja disusun berurutan dengan target mingguan agar serah terima berjalan terarah."
    },
    {
      title: "Biaya transparan",
      description: "Item pekerjaan, volume, dan harga satuan diuraikan dalam RAB sebelum kontrak ditandatangani."
    }
  ]),
  services: Object.freeze([
    {
      id: "sipil",
      title: "Jasa Konstruksi Sipil",
      summary: "Pekerjaan struktur bawah, struktur atas, rangka baja, dinding, atap, hingga penyelesaian arsitektural.",
      items: [
        "Pengukuran lahan, pemasangan bowplank, galian, dan pemadatan tanah",
        "Fondasi batu kali, sloof, footplat, serta struktur beton bertulang",
        "Pekerjaan kolom, balok, tangga, dan pengecoran pelat lantai",
        "Fabrikasi dan pemasangan struktur rangka baja untuk gudang atau workshop",
        "Pasangan bata merah atau bata ringan, plesteran, acian, dan waterproofing",
        "Pemasangan rangka atap baja ringan atau besi serta penutup atap",
        "Pekerjaan lantai keramik, granit, epoxy, dan perkerasan halaman",
        "Saluran drainase, septic tank, pagar keliling, dan akses kendaraan"
      ]
    },
    {
      id: "me",
      title: "Mechanical & Electrical",
      summary: "Instalasi distribusi listrik, sistem perpipaan air, tata udara, serta proteksi keselamatan bangunan.",
      items: [
        "Perakitan dan pemasangan panel distribusi listrik (MDP, SDP, dan panel cabang)",
        "Penarikan kabel feeder, tray kabel, instalasi titik lampu, dan stop kontak",
        "Pemasangan sistem pentanahan (grounding) dan penangkal petir",
        "Instalasi perpipaan air bersih, air kotor, air limbah, dan air hujan",
        "Pemasangan pompa booster, pompa transfer, tangki air, dan roof drain",
        "Instalasi tata udara (AC split, cassette, exhaust fan, dan ducting)",
        "Instalasi sarana proteksi kebakaran dasar seperti jalur hydrant dan titik APAR",
        "Pengujian tahanan isolasi, uji tekanan pipa, dan uji fungsi sebelum serah terima"
      ]
    },
    {
      id: "renovasi",
      title: "Renovasi & Pemeliharaan",
      summary: "Perbaikan, perubahan tata ruang, peremajaan fasad, dan perawatan berkala gedung aktif.",
      items: [
        "Perubahan tata ruang interior, pembongkaran partisi, dan penambahan ruangan",
        "Peningkatan lantai atau perluasan bangunan menyesuaikan struktur eksisting",
        "Renovasi fasad ruko, toko, kantor, dan pemasangan kanopi",
        "Perbaikan atap bocor, penggantian genteng, talang, serta pelapisan anti bocor dak",
        "Penggantian lantai keramik, plafon gypsum, kusen, pintu, dan jendela",
        "Perbaikan retak non-struktural dan pengecatan ulang dalam maupun luar ruangan",
        "Perbaikan instalasi listrik bermasalah, penggantian panel lama, dan kebocoran pipa",
        "Perawatan rutin berkala gedung perkantoran, ruko, dan fasilitas operasional"
      ]
    }
  ]),
  workflow: Object.freeze([
    {
      step: 1,
      title: "Konsultasi",
      description: "Diskusi awal mengenai fungsi bangunan, perkiraan luas, lokasi proyek, dan target waktu pelaksanaan."
    },
    {
      step: 2,
      title: "Survei lokasi",
      description: "Pemeriksaan kondisi lahan atau bangunan eksisting, akses material, serta pengambilan ukuran lapangan."
    },
    {
      step: 3,
      title: "Penawaran dan RAB",
      description: "Penyusunan rincian item pekerjaan, volume, spesifikasi material, dan jadwal kerja untuk ditinjau bersama."
    },
    {
      step: 4,
      title: "Kontrak",
      description: "Penandatanganan kesepakatan lingkup kerja, nilai kontrak, tahapan pembayaran, dan ketentuan garansi pemeliharaan."
    },
    {
      step: 5,
      title: "Pelaksanaan",
      description: "Pekerjaan di lapangan sesuai gambar kerja, penerapan K3, pengawasan mutu, dan laporan progres berkala."
    },
    {
      step: 6,
      title: "Serah terima",
      description: "Pemeriksaan akhir bersama klien, perbaikan daftar temuan jika ada, dan penandatanganan berita acara serah terima."
    }
  ])
});
