/* ---------- Kontak dan WhatsApp ---------- */
function nomorWA() {
  const dariPengaturan = (DB.pengaturan.whatsapp || "").replace(/\D/g, "");
  if (/^62\d{8,14}$/.test(dariPengaturan)) return dariPengaturan;
  if (/^62\d{8,14}$/.test(NOMOR_WHATSAPP_AWAL)) return NOMOR_WHATSAPP_AWAL;
  return "";
}
function tautanWA(nomor, pesan) {
  return "https://wa.me/" + nomor + "?text=" + encodeURIComponent(pesan);
}
function segarkanKontak() {
  const nomor = nomorWA();
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    if (nomor) {
      el.href = tautanWA(nomor, PESAN_AWAL);
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.href = "#kontak";
      el.removeAttribute("target");
    }
  });
  const p = DB.pengaturan;
  document.getElementById("infoWA").textContent = nomor ? "+" + nomor : "Belum diisi";
  document.getElementById("infoEmail").textContent = p.email || "Belum diisi";
  document.getElementById("infoAlamat").textContent = p.alamat || "Belum diisi";
  document.getElementById("infoJam").textContent = p.jam || "Belum diisi";
}

/* ---------- Galeri website ---------- */
const ART = {
  sipil: "assets/img/galeri-sipil.webp",
  me: "assets/img/galeri-me.webp",
  renovasi: "assets/img/galeri-renovasi.webp"
};
let saringanGaleri = "semua";
function renderGaleri() {
  const grid = document.getElementById("galeriGrid");
  const tampil = DB.proyek.filter(function (pr) { return pr.tampil; });
  const hasil = tampil.filter(function (pr) {
    return saringanGaleri === "semua" || pr.kategori === saringanGaleri;
  });
  if (!hasil.length) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>Belum ada proyek di kategori ini</strong>Tambahkan lewat dashboard admin, menu Galeri proyek.</div>';
    return;
  }
  grid.innerHTML = hasil.map(function (pr) {
    return '<figure class="galeri-card" data-kategori="' + esc(pr.kategori) + '">' +
      '<div class="art"><img src="' + (ART[pr.kategori] || ART.sipil) + '" alt="Ilustrasi ' + esc(pr.judul) + '" loading="lazy" width="1100" height="825"></div>' +
      "<figcaption><strong>" + esc(pr.judul) + "</strong><span>" +
      esc(NAMA_KATEGORI[pr.kategori] || pr.kategori) + ", " + esc(pr.keterangan) +
      "</span></figcaption></figure>";
  }).join("");
}
document.querySelectorAll("[data-filter]").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    document.querySelectorAll("[data-filter]").forEach(function (t) { t.setAttribute("aria-pressed", "false"); });
    tombol.setAttribute("aria-pressed", "true");
    saringanGaleri = tombol.dataset.filter;
    renderGaleri();
  });
});

/* ---------- Menu HP ---------- */
const menuBtn = document.getElementById("menuBtn");
const menuUtama = document.getElementById("menuUtama");
menuBtn.addEventListener("click", function () {
  const terbuka = menuUtama.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(terbuka));
});
menuUtama.querySelectorAll("a").forEach(function (a) {
  a.addEventListener("click", function () {
    menuUtama.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

/* ---------- Form kontak website ---------- */
const formKontak = document.getElementById("formKontak");
const formStatus = document.getElementById("formStatus");
formKontak.addEventListener("submit", function (e) {
  e.preventDefault();
  const nama = document.getElementById("nama").value.trim();
  const telepon = document.getElementById("telepon").value.trim();
  const jenis = document.getElementById("jenis").value;
  const lokasi = document.getElementById("lokasi").value.trim();
  const pesan = document.getElementById("pesan").value.trim();
  if (!nama || !jenis || !lokasi || !pesan) {
    formStatus.textContent = "Isi dulu nama, jenis pekerjaan, lokasi, dan kebutuhannya ya.";
    return;
  }
  DB.leads.unshift({
    id: idBaru("lead"), nama: nama, telepon: telepon, jenis: jenis,
    lokasi: lokasi, pesan: pesan, status: "Baru", sumber: "Website",
    tanggal: new Date().toISOString().slice(0, 10)
  });
  simpanData();
  renderAdmin();
  const nomor = nomorWA();
  if (!nomor) {
    formStatus.textContent = "Permintaan Anda tersimpan. Nomor WhatsApp perusahaan belum diisi, jadi WhatsApp belum bisa dibuka dari sini.";
    formKontak.reset();
    return;
  }
  formStatus.textContent = "Permintaan tersimpan, WhatsApp dibuka di tab baru.";
  const teks = "Halo C.V. Semesta Bangun Abadi, saya " + nama + ".\n" +
    "Jenis pekerjaan: " + jenis + "\nLokasi proyek: " + lokasi + "\nKebutuhan: " + pesan;
  window.open(tautanWA(nomor, teks), "_blank", "noopener");
  formKontak.reset();
});
