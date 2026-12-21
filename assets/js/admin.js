/* ---------- Dashboard admin ---------- */
const adminShell = document.getElementById("admin");
const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
function sudahLogin() {
  try { return sessionStorage.getItem("sba_admin") === "1"; } catch (e) { return false; }
}
function bukaAdmin() {
  adminShell.hidden = false;
  document.body.classList.add("admin-mode");
  const login = sudahLogin();
  loginView.hidden = login;
  dashboardView.hidden = !login;
  if (login) renderAdmin();
  window.scrollTo(0, 0);
}
function tutupAdmin() {
  adminShell.hidden = true;
  document.body.classList.remove("admin-mode");
  if (location.hash === "#admin") history.replaceState(null, "", location.pathname + location.search);
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-admin-open]").forEach(function (el) {
  el.addEventListener("click", function (e) { e.preventDefault(); bukaAdmin(); });
});
document.querySelectorAll("[data-admin-close]").forEach(function (el) {
  el.addEventListener("click", tutupAdmin);
});
if (location.hash === "#admin") bukaAdmin();

document.getElementById("formLogin").addEventListener("submit", function (e) {
  e.preventDefault();
  const user = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  const status = document.getElementById("loginStatus");
  if (user === AKUN_DUMMY.username && pass === AKUN_DUMMY.password) {
    try { sessionStorage.setItem("sba_admin", "1"); } catch (err) { /* abaikan */ }
    status.textContent = "";
    bukaAdmin();
    toast("Masuk sebagai admin demo");
  } else {
    status.textContent = "Username atau password salah. Pakai akun dummy di kotak kuning di atas.";
  }
});
document.getElementById("btnLogout").addEventListener("click", function () {
  try { sessionStorage.removeItem("sba_admin"); } catch (e) { /* abaikan */ }
  bukaAdmin();
  toast("Sudah keluar dari dashboard");
});

/* Tab dashboard */
const JUDUL_TAB = {
  ringkasan: ["Ringkasan", "Keadaan leads dan galeri website hari ini."],
  leads: ["Leads masuk", "Permintaan konsultasi dari website dan catatan manual."],
  proyek: ["Galeri proyek", "Tambah, ubah, atau sembunyikan proyek di galeri website."],
  pengaturan: ["Pengaturan", "Info kontak perusahaan dan data demo."]
};
document.querySelectorAll("[data-tab]").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    document.querySelectorAll("[data-tab]").forEach(function (t) { t.removeAttribute("aria-current"); });
    tombol.setAttribute("aria-current", "page");
    const tab = tombol.dataset.tab;
    document.querySelectorAll("[data-panel]").forEach(function (panel) {
      panel.hidden = panel.dataset.panel !== tab;
    });
    document.getElementById("adminTitle").textContent = JUDUL_TAB[tab][0];
    document.getElementById("adminSub").textContent = JUDUL_TAB[tab][1];
    window.scrollTo(0, 0);
  });
});

function kelasBadge(status) {
  if (status === "Baru") return "badge baru";
  if (status === "Selesai") return "badge selesai";
  if (status === "Batal") return "badge batal";
  return "badge jalan";
}
function kartuLead(lead, denganAksi) {
  const tel = (lead.telepon || "").replace(/\D/g, "");
  const nomorTel = tel.startsWith("0") ? "62" + tel.slice(1) : tel;
  let aksi = "";
  if (denganAksi) {
    const opsi = STATUS_LEADS.map(function (s) {
      return '<option' + (s === lead.status ? " selected" : "") + ">" + s + "</option>";
    }).join("");
    aksi = '<div class="lead-actions">' +
      '<label style="font-weight:700;font-size:.92rem">Status ' +
      '<select data-status-lead="' + esc(lead.id) + '" aria-label="Ubah status leads ' + esc(lead.nama) + '">' + opsi + "</select></label>" +
      (nomorTel ? '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' +
        tautanWA(nomorTel, "Halo " + lead.nama + ", kami dari C.V. Semesta Bangun Abadi soal permintaan " + lead.jenis + " di " + lead.lokasi + ".") +
        '">Chat WhatsApp</a>' : "") +
      '<button class="btn btn-danger btn-sm" type="button" data-hapus-lead="' + esc(lead.id) + '">Hapus</button>' +
      "</div>";
  }
  return '<article class="lead-card">' +
    '<div class="lead-top"><strong>' + esc(lead.nama) + '</strong>' +
    '<span class="' + kelasBadge(lead.status) + '">' + esc(lead.status) + "</span></div>" +
    '<div class="lead-meta">' + esc(lead.jenis) + " · " + esc(lead.lokasi) +
    (lead.telepon ? " · " + esc(lead.telepon) : "") +
    " · " + esc(lead.sumber || "Website") + " · " + esc(lead.tanggal || "") + "</div>" +
    '<p class="lead-msg">' + esc(lead.pesan) + "</p>" + aksi + "</article>";
}

function renderAdmin() {
  const leads = DB.leads;
  const jalan = leads.filter(function (l) {
    return ["Dihubungi", "Survei", "Penawaran"].includes(l.status);
  }).length;
  document.getElementById("statTotal").textContent = leads.length;
  document.getElementById("statBaru").textContent = leads.filter(function (l) { return l.status === "Baru"; }).length;
  document.getElementById("statJalan").textContent = jalan;
  document.getElementById("statProyek").textContent = DB.proyek.filter(function (p) { return p.tampil; }).length;

  const maks = Math.max(1, ...STATUS_LEADS.map(function (s) {
    return leads.filter(function (l) { return l.status === s; }).length;
  }));
  document.getElementById("statusBars").innerHTML = STATUS_LEADS.map(function (s) {
    const n = leads.filter(function (l) { return l.status === s; }).length;
    return '<div class="bar-row"><span>' + s + '</span>' +
      '<div class="bar-track"><div class="bar-fill' + (s === "Baru" ? " accent" : "") +
      '" style="width:' + Math.round((n / maks) * 100) + '%"></div></div>' +
      '<span class="n">' + n + "</span></div>";
  }).join("");

  const terbaru = leads.slice(0, 5);
  document.getElementById("recentLeads").innerHTML = terbaru.length
    ? terbaru.map(function (l) { return kartuLead(l, false); }).join("")
    : '<div class="empty"><strong>Belum ada leads</strong>Permintaan dari form kontak website akan muncul di sini.</div>';

  renderLeads();
  renderProyekAdmin();
  isiFormPengaturan();
}

function renderLeads() {
  const kata = document.getElementById("cariLead").value.trim().toLowerCase();
  const status = document.getElementById("filterStatus").value;
  const hasil = DB.leads.filter(function (l) {
    const cocokStatus = status === "semua" || l.status === status;
    const teks = (l.nama + " " + l.lokasi + " " + l.jenis + " " + l.pesan).toLowerCase();
    return cocokStatus && (!kata || teks.includes(kata));
  });
  document.getElementById("leadList").innerHTML = hasil.length
    ? hasil.map(function (l) { return kartuLead(l, true); }).join("")
    : '<div class="empty"><strong>Tidak ada leads yang cocok</strong>Coba kata pencarian lain, atau tambah leads manual di bawah.</div>';

  document.querySelectorAll("[data-status-lead]").forEach(function (sel) {
    sel.addEventListener("change", function () {
      const lead = DB.leads.find(function (l) { return l.id === sel.dataset.statusLead; });
      if (!lead) return;
      lead.status = sel.value;
      simpanData();
      renderAdmin();
      toast("Status " + lead.nama + " jadi " + lead.status);
    });
  });
  document.querySelectorAll("[data-hapus-lead]").forEach(function (tombol) {
    tombol.addEventListener("click", function () {
      const lead = DB.leads.find(function (l) { return l.id === tombol.dataset.hapusLead; });
      if (!lead) return;
      if (!confirm("Hapus leads dari " + lead.nama + "?")) return;
      DB.leads = DB.leads.filter(function (l) { return l.id !== lead.id; });
      simpanData();
      renderAdmin();
      toast("Leads " + lead.nama + " dihapus");
    });
  });
}
document.getElementById("cariLead").addEventListener("input", renderLeads);
document.getElementById("filterStatus").addEventListener("change", renderLeads);

document.getElementById("formLeadManual").addEventListener("submit", function (e) {
  e.preventDefault();
  const nama = document.getElementById("lmNama").value.trim();
  const jenis = document.getElementById("lmJenis").value;
  const lokasi = document.getElementById("lmLokasi").value.trim();
  const pesan = document.getElementById("lmPesan").value.trim();
  if (!nama || !jenis || !lokasi || !pesan) { toast("Isi dulu semua kolom leads manual"); return; }
  DB.leads.unshift({
    id: idBaru("lead"), nama: nama,
    telepon: document.getElementById("lmTelepon").value.trim(),
    jenis: jenis, lokasi: lokasi, pesan: pesan,
    status: "Baru", sumber: "Manual", tanggal: new Date().toISOString().slice(0, 10)
  });
  simpanData();
  e.target.reset();
  renderAdmin();
  toast("Leads " + nama + " tersimpan");
});

/* Proyek galeri di dashboard */
function renderProyekAdmin() {
  const wadah = document.getElementById("proyekList");
  if (!DB.proyek.length) {
    wadah.innerHTML = '<div class="empty"><strong>Galeri kosong</strong>Tambah proyek pertama lewat form di atas.</div>';
    return;
  }
  wadah.innerHTML = DB.proyek.map(function (pr) {
    return '<div class="proyek-row"><div><strong>' + esc(pr.judul) + "</strong><span>" +
      esc(NAMA_KATEGORI[pr.kategori] || pr.kategori) + ", " + esc(pr.keterangan) +
      (pr.tampil ? " · tampil di website" : " · disembunyikan") + "</span></div>" +
      '<div style="display:flex;gap:9px;flex-wrap:wrap">' +
      '<button class="btn btn-line btn-sm" type="button" data-edit-proyek="' + esc(pr.id) + '">Edit</button>' +
      '<button class="btn btn-danger btn-sm" type="button" data-hapus-proyek="' + esc(pr.id) + '">Hapus</button>' +
      "</div></div>";
  }).join("");
  wadah.querySelectorAll("[data-edit-proyek]").forEach(function (tombol) {
    tombol.addEventListener("click", function () {
      const pr = DB.proyek.find(function (p) { return p.id === tombol.dataset.editProyek; });
      if (!pr) return;
      document.getElementById("prId").value = pr.id;
      document.getElementById("prJudul").value = pr.judul;
      document.getElementById("prKategori").value = pr.kategori;
      document.getElementById("prKet").value = pr.keterangan;
      document.getElementById("prTampil").checked = !!pr.tampil;
      document.getElementById("proyekFormTitle").textContent = "Edit proyek";
      document.getElementById("prSimpan").textContent = "Simpan perubahan";
      document.getElementById("prBatal").hidden = false;
      document.getElementById("prJudul").focus();
    });
  });
  wadah.querySelectorAll("[data-hapus-proyek]").forEach(function (tombol) {
    tombol.addEventListener("click", function () {
      const pr = DB.proyek.find(function (p) { return p.id === tombol.dataset.hapusProyek; });
      if (!pr) return;
      if (!confirm("Hapus proyek " + pr.judul + " dari galeri?")) return;
      DB.proyek = DB.proyek.filter(function (p) { return p.id !== pr.id; });
      simpanData();
      renderGaleri();
      renderAdmin();
      toast("Proyek dihapus dari galeri");
    });
  });
}
function resetFormProyek() {
  document.getElementById("formProyek").reset();
  document.getElementById("prId").value = "";
  document.getElementById("prTampil").checked = true;
  document.getElementById("proyekFormTitle").textContent = "Tambah proyek ke galeri";
  document.getElementById("prSimpan").textContent = "Simpan proyek";
  document.getElementById("prBatal").hidden = true;
}
document.getElementById("prBatal").addEventListener("click", resetFormProyek);
document.getElementById("formProyek").addEventListener("submit", function (e) {
  e.preventDefault();
  const id = document.getElementById("prId").value;
  const isi = {
    judul: document.getElementById("prJudul").value.trim(),
    kategori: document.getElementById("prKategori").value,
    keterangan: document.getElementById("prKet").value.trim(),
    tampil: document.getElementById("prTampil").checked
  };
  if (!isi.judul || !isi.keterangan) { toast("Isi judul dan keterangan proyek dulu"); return; }
  if (id) {
    const pr = DB.proyek.find(function (p) { return p.id === id; });
    if (pr) Object.assign(pr, isi);
    toast("Proyek diperbarui, galeri website ikut berubah");
  } else {
    DB.proyek.unshift(Object.assign({ id: idBaru("pr") }, isi));
    toast("Proyek ditambah ke galeri website");
  }
  simpanData();
  resetFormProyek();
  renderGaleri();
  renderAdmin();
});

/* Pengaturan */
function isiFormPengaturan() {
  document.getElementById("setWA").value = DB.pengaturan.whatsapp || "";
  document.getElementById("setEmail").value = DB.pengaturan.email || "";
  document.getElementById("setAlamat").value = DB.pengaturan.alamat || "";
  document.getElementById("setJam").value = DB.pengaturan.jam || "";
}
document.getElementById("formPengaturan").addEventListener("submit", function (e) {
  e.preventDefault();
  const wa = document.getElementById("setWA").value.replace(/\D/g, "");
  if (wa && !/^62\d{8,14}$/.test(wa)) {
    toast("Nomor WhatsApp harus diawali 62, contoh 6281234567890");
    return;
  }
  DB.pengaturan = {
    whatsapp: wa,
    email: document.getElementById("setEmail").value.trim(),
    alamat: document.getElementById("setAlamat").value.trim(),
    jam: document.getElementById("setJam").value.trim()
  };
  simpanData();
  segarkanKontak();
  toast("Pengaturan tersimpan, info kontak website ikut berubah");
});

/* Export, import, reset */
document.getElementById("btnExport").addEventListener("click", function () {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "data-semesta-bangun-abadi.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Data demo diexport");
});
document.getElementById("fileImport").addEventListener("change", function (e) {
  const berkas = e.target.files[0];
  const status = document.getElementById("dataStatus");
  if (!berkas) return;
  berkas.text().then(function (teks) {
    try {
      const data = JSON.parse(teks);
      if (!data || !Array.isArray(data.leads) || !Array.isArray(data.proyek) || !data.pengaturan) {
        throw new Error("format salah");
      }
      DB = data;
      simpanData();
      segarkanKontak();
      renderGaleri();
      renderAdmin();
      status.textContent = "";
      toast("Data berhasil diimport");
    } catch (err) {
      status.textContent = "File itu bukan data export dari dashboard ini. Coba file JSON hasil export.";
    }
    e.target.value = "";
  });
});
document.getElementById("btnReset").addEventListener("click", function () {
  if (!confirm("Reset semua data demo ke contoh awal? Leads dan proyek yang kamu ubah akan hilang.")) return;
  DB = dataAwal();
  simpanData();
  segarkanKontak();
  renderGaleri();
  renderAdmin();
  toast("Data demo sudah direset");
});

/* Jalan pertama */
segarkanKontak();
renderGaleri();
renderAdmin();
