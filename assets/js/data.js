const KUNCI_DATA = "sba_demo_v1";
const STATUS_LEADS = ["Baru", "Dihubungi", "Survei", "Penawaran", "Selesai", "Batal"];
const NAMA_KATEGORI = { sipil: "Sipil", me: "M&E", renovasi: "Renovasi" };

function dataAwal() {
  return {
    pengaturan: { whatsapp: "", email: "", alamat: "", jam: "" },
    leads: [
      { id: "lead-1", nama: "Rina (contoh)", telepon: "081200000001", jenis: "Renovasi & Pemeliharaan", lokasi: "Bekasi, Jawa Barat", pesan: "Mau renovasi ruko dua lantai. Atap bocor dan fasad mau diganti.", status: "Baru", sumber: "Website", tanggal: "2026-12-21" },
      { id: "lead-2", nama: "Dimas (contoh)", telepon: "081200000002", jenis: "Jasa Konstruksi Sipil", lokasi: "Karawang, Jawa Barat", pesan: "Rencana bangun gudang 20 x 30 meter, minta arahan RAB awal.", status: "Survei", sumber: "Website", tanggal: "2026-12-20" },
      { id: "lead-3", nama: "Sari (contoh)", telepon: "081200000003", jenis: "Mechanical & Electrical", lokasi: "Jakarta Timur", pesan: "Panel distribusi listrik kantor sering turun, perlu dicek dan dirapikan.", status: "Dihubungi", sumber: "Telepon", tanggal: "2026-12-19" },
      { id: "lead-4", nama: "Bimo (contoh)", telepon: "081200000004", jenis: "Jasa Konstruksi Sipil", lokasi: "Depok, Jawa Barat", pesan: "Bangun rumah tinggal satu lantai di tanah 90 meter persegi.", status: "Penawaran", sumber: "Website", tanggal: "2026-12-18" }
    ],
    proyek: [
      { id: "pr-1", judul: "Rumah tinggal dua lantai", kategori: "sipil", keterangan: "Struktur dan finishing", tampil: true },
      { id: "pr-2", judul: "Gudang dan area produksi", kategori: "sipil", keterangan: "Bangunan industri", tampil: true },
      { id: "pr-3", judul: "Panel distribusi listrik", kategori: "me", keterangan: "Instalasi gedung", tampil: true },
      { id: "pr-4", judul: "Perpipaan dan tata udara", kategori: "me", keterangan: "Plumbing dan AC", tampil: true },
      { id: "pr-5", judul: "Renovasi ruko", kategori: "renovasi", keterangan: "Fasad dan interior", tampil: true },
      { id: "pr-6", judul: "Perawatan gedung perkantoran", kategori: "renovasi", keterangan: "Pemeliharaan berkala", tampil: true }
    ]
  };
}

function muatData() {
  try {
    const mentah = localStorage.getItem(KUNCI_DATA);
    if (!mentah) return dataAwal();
    const data = JSON.parse(mentah);
    if (!data || !Array.isArray(data.leads) || !Array.isArray(data.proyek) || !data.pengaturan) return dataAwal();
    return data;
  } catch (e) {
    return dataAwal();
  }
}
let DB = muatData();
function simpanData() {
  try { localStorage.setItem(KUNCI_DATA, JSON.stringify(DB)); } catch (e) { /* penyimpanan penuh atau diblokir */ }
}
simpanData();

function esc(teks) {
  return String(teks == null ? "" : teks)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function idBaru(awalan) {
  return awalan + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
let toastTimer = null;
function toast(pesan) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = pesan;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
}
