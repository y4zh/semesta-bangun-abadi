(function () {
  var cfg = window.SBA_CONFIG;
  var listeners = [];

  function generateId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function createDefaultState() {
    return {
      version: cfg.schemaVersion,
      settings: {
        whatsapp: "",
        email: "",
        address: "",
        hours: ""
      },
      projects: [
        {
          id: "prj-contoh-1",
          title: "Rumah tinggal dua lantai",
          category: "Sipil",
          description: "Pekerjaan struktur bawah, struktur beton bertulang dua lantai, dinding bata, rangka atap, dan penyelesaian lantai sesuai gambar arsitektur.",
          scope: "Fondasi, kolom dan balok beton, pasangan dinding, atap, serta finishing.",
          image: "assets/img/sipil.webp",
          imagePosition: "center center",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-01T09:00:00.000Z"
        },
        {
          id: "prj-contoh-2",
          title: "Gudang dan area produksi",
          category: "Sipil",
          description: "Konstruksi bangunan bentang lebar untuk penyimpanan barang dan aktivitas produksi dengan lantai beton rata serta akses keluar masuk armada.",
          scope: "Pekerjaan tanah, pondasi setempat, struktur baja, lantai beton, dan dinding.",
          image: "assets/img/hero.webp",
          imagePosition: "center center",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-02T09:00:00.000Z"
        },
        {
          id: "prj-contoh-3",
          title: "Panel distribusi listrik",
          category: "M&E",
          description: "Perakitan panel MDP dan SDP, penataan jalur kabel pada tray, penyeimbangan beban fasa, serta pengujian tahanan isolasi.",
          scope: "Panel distribusi, kabel feeder, proteksi arus lebih, dan grounding.",
          image: "assets/img/me.webp",
          imagePosition: "left center",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-03T09:00:00.000Z"
        },
        {
          id: "prj-contoh-4",
          title: "Perpipaan dan tata udara",
          category: "M&E",
          description: "Pemasangan jalur air bersih dan air buangan, pompa transfer, ducting AC, serta exhaust ventilation untuk ruangan komersial dan kantor.",
          scope: "Jalur pipa air, unit pompa, ducting udara, isolasi, dan uji fungsi.",
          image: "assets/img/me.webp",
          imagePosition: "right center",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-04T09:00:00.000Z"
        },
        {
          id: "prj-contoh-5",
          title: "Renovasi ruko",
          category: "Renovasi",
          description: "Peremajaan fasad bangunan dua lantai, perbaikan atap dan talang, pengecatan ulang eksterior, serta penataan ruang usaha di lantai dasar.",
          scope: "Perancah kerja, penggantian genteng, perbaikan plester, cat fasad, dan partisi.",
          image: "assets/img/renovasi.webp",
          imagePosition: "left center",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-05T09:00:00.000Z"
        },
        {
          id: "prj-contoh-6",
          title: "Perawatan gedung perkantoran",
          category: "Renovasi",
          description: "Pemeliharaan berkala kebocoran atap, perbaikan plafon dan keramik rusak, pengecekan panel penerangan, serta pengecatan area umum.",
          scope: "Inspeksi berkala, waterproofing dak, perbaikan plafon, listrik, dan sanitasi.",
          image: "assets/img/renovasi.webp",
          imagePosition: "right top",
          visible: true,
          isSample: true,
          updatedAt: "2026-12-06T09:00:00.000Z"
        }
      ],
      leads: [
        {
          id: "lead-contoh-1",
          name: "Contoh: Bpk. Hendra Pratama",
          phone: "6280000000101",
          service: "Konstruksi Sipil",
          location: "Bekasi, Jawa Barat",
          needs: "Rencana bangun rumah tinggal dua lantai di lahan 120 m2, sudah punya denah awal.",
          status: "Baru",
          source: "Data contoh",
          isSample: true,
          createdAt: "2026-12-19T03:15:00.000Z"
        },
        {
          id: "lead-contoh-2",
          name: "Contoh: Ibu Ratna Sari",
          phone: "6280000000102",
          service: "Renovasi & Pemeliharaan",
          location: "Surabaya, Jawa Timur",
          needs: "Renovasi fasad ruko dua lantai, perbaikan atap bocor, dan pengecatan ulang luar dalam.",
          status: "Dihubungi",
          source: "Data contoh",
          isSample: true,
          createdAt: "2026-12-17T06:40:00.000Z"
        },
        {
          id: "lead-contoh-3",
          name: "Contoh: PT Karya Logistik (Simulasi)",
          phone: "6280000000103",
          service: "Mechanical & Electrical",
          location: "Tangerang, Banten",
          needs: "Penataan ulang panel distribusi gudang dan penambahan jalur exhaust fan area bongkar muat.",
          status: "Survei",
          source: "Data contoh",
          isSample: true,
          createdAt: "2026-12-14T08:20:00.000Z"
        },
        {
          id: "lead-contoh-4",
          name: "Contoh: Bagian Umum (Simulasi Instansi)",
          phone: "6280000000104",
          service: "Renovasi & Pemeliharaan",
          location: "Semarang, Jawa Tengah",
          needs: "Permintaan RAB pemeliharaan dak beton, plafon koridor, dan perbaikan instalasi air.",
          status: "Penawaran",
          source: "Data contoh",
          isSample: true,
          createdAt: "2026-12-10T04:10:00.000Z"
        },
        {
          id: "lead-contoh-5",
          name: "Contoh: Bpk. Wahyu Hidayat",
          phone: "6280000000105",
          service: "Konstruksi Sipil",
          location: "Bandung, Jawa Barat",
          needs: "Pekerjaan pagar keliling, saluran drainase, dan perkerasan area parkir.",
          status: "Selesai",
          source: "Data contoh",
          isSample: true,
          createdAt: "2026-12-03T07:05:00.000Z"
        }
      ]
    };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeText(value, maxLen) {
    var str = String(value == null ? "" : value).trim();
    if (typeof maxLen === "number" && str.length > maxLen) {
      return str.slice(0, maxLen);
    }
    return str;
  }

  function sanitizeImageUrl(url) {
    var raw = String(url || "").trim();
    if (!raw) {
      return "assets/img/hero.webp";
    }
    if (/^assets\/img\/[a-zA-Z0-9._-]+$/.test(raw)) {
      return raw;
    }
    try {
      var parsed = new URL(raw);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (err) {
      return "assets/img/hero.webp";
    }
    return "assets/img/hero.webp";
  }

  function normalizePhone(input) {
    var digits = String(input || "").replace(/\D/g, "");
    if (!digits) {
      return "";
    }
    if (digits.startsWith("0")) {
      return "62" + digits.slice(1);
    }
    if (digits.startsWith("8")) {
      return "62" + digits;
    }
    return digits;
  }

  function isValidCompanyWa(input) {
    var digits = String(input || "").replace(/\D/g, "");
    return /^628\d{7,13}$/.test(digits);
  }

  function isValidLeadPhone(input) {
    var normalized = normalizePhone(input);
    return /^62\d{8,14}$/.test(normalized);
  }

  function isValidEmail(input) {
    var val = String(input || "").trim();
    if (!val) {
      return true;
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function formatPhoneDisplay(input) {
    var digits = String(input || "").replace(/\D/g, "");
    if (!digits) {
      return "";
    }
    if (digits.startsWith("62")) {
      var rest = digits.slice(2);
      var chunks = rest.match(/.{1,4}/g) || [rest];
      return "+62 " + chunks.join("-");
    }
    return digits;
  }

  function buildWhatsAppUrl(phone, message) {
    var normalized = normalizePhone(phone);
    if (!/^62\d{8,14}$/.test(normalized)) {
      return "";
    }
    var base = "https://wa.me/" + normalized;
    if (message) {
      return base + "?text=" + encodeURIComponent(message);
    }
    return base;
  }

  function formatDateTimeId(iso) {
    if (!iso) {
      return "-";
    }
    var date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return "-";
    }
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(date);
    } catch (err) {
      return date.toISOString().slice(0, 10);
    }
  }

  function statusClassName(status) {
    var map = {
      "Baru": "status-baru",
      "Dihubungi": "status-dihubungi",
      "Survei": "status-survei",
      "Penawaran": "status-penawaran",
      "Selesai": "status-selesai",
      "Batal": "status-batal"
    };
    return map[status] || "status-baru";
  }

  function safeImagePosition(pos) {
    var allowed = ["center center", "left center", "right center", "center top", "right top"];
    return allowed.indexOf(pos) >= 0 ? pos : "center center";
  }

  function normalizeState(raw) {
    var fallback = createDefaultState();
    if (!raw || typeof raw !== "object") {
      return fallback;
    }
    var settingsRaw = raw.settings && typeof raw.settings === "object" ? raw.settings : {};
    var waClean = String(settingsRaw.whatsapp || "").replace(/\D/g, "");
    var settings = {
      whatsapp: isValidCompanyWa(waClean) ? waClean : "",
      email: isValidEmail(settingsRaw.email) ? sanitizeText(settingsRaw.email, 120) : "",
      address: sanitizeText(settingsRaw.address, 400),
      hours: sanitizeText(settingsRaw.hours, 120)
    };

    var projects = Array.isArray(raw.projects)
      ? raw.projects.map(function (p, index) {
          var category = cfg.galleryCategories.indexOf(p && p.category) >= 0 ? p.category : "Sipil";
          return {
            id: sanitizeText(p && p.id, 80) || generateId("prj-" + index),
            title: sanitizeText(p && p.title, 120) || "Jenis pekerjaan",
            category: category,
            description: sanitizeText(p && p.description, 450),
            scope: sanitizeText(p && p.scope, 240),
            image: sanitizeImageUrl(p && p.image),
            imagePosition: safeImagePosition(p && p.imagePosition),
            visible: !(p && p.visible === false),
            isSample: Boolean(p && p.isSample),
            updatedAt: p && typeof p.updatedAt === "string" ? p.updatedAt : new Date().toISOString()
          };
        })
      : fallback.projects;

    var leads = Array.isArray(raw.leads)
      ? raw.leads.map(function (l, index) {
          var status = cfg.leadStatuses.indexOf(l && l.status) >= 0 ? l.status : "Baru";
          return {
            id: sanitizeText(l && l.id, 80) || generateId("lead-" + index),
            name: sanitizeText(l && l.name, 120) || "Tanpa nama",
            phone: normalizePhone(l && l.phone),
            service: sanitizeText(l && l.service, 80) || "Lainnya",
            location: sanitizeText(l && l.location, 160),
            needs: sanitizeText(l && l.needs, 1000),
            status: status,
            source: sanitizeText(l && l.source, 60) || "Manual",
            isSample: Boolean(l && l.isSample),
            createdAt: l && typeof l.createdAt === "string" ? l.createdAt : new Date().toISOString()
          };
        })
      : fallback.leads;

    return {
      version: cfg.schemaVersion,
      settings: settings,
      projects: projects,
      leads: leads
    };
  }

  function loadState() {
    try {
      var saved = window.localStorage.getItem(cfg.storageKey);
      if (!saved) {
        var initial = createDefaultState();
        window.localStorage.setItem(cfg.storageKey, JSON.stringify(initial));
        return initial;
      }
      return normalizeState(JSON.parse(saved));
    } catch (err) {
      return createDefaultState();
    }
  }

  function notify() {
    var current = loadState();
    listeners.forEach(function (fn) {
      try {
        fn(current);
      } catch (err) {
      }
    });
  }

  function saveState(nextState) {
    var normalized = normalizeState(nextState);
    try {
      window.localStorage.setItem(cfg.storageKey, JSON.stringify(normalized));
    } catch (err) {
      return { ok: false, error: "Penyimpanan lokal browser penuh atau tidak diizinkan." };
    }
    notify();
    return { ok: true, state: normalized };
  }

  function subscribe(fn) {
    if (typeof fn === "function") {
      listeners.push(fn);
    }
  }

  function addLead(input) {
    var state = loadState();
    var newLead = {
      id: generateId("lead"),
      name: sanitizeText(input.name, 120),
      phone: normalizePhone(input.phone),
      service: sanitizeText(input.service, 80) || "Lainnya",
      location: sanitizeText(input.location, 160),
      needs: sanitizeText(input.needs, 1000),
      status: cfg.leadStatuses.indexOf(input.status) >= 0 ? input.status : "Baru",
      source: sanitizeText(input.source, 60) || "Form website",
      isSample: false,
      createdAt: new Date().toISOString()
    };
    state.leads.unshift(newLead);
    var result = saveState(state);
    return result.ok ? { ok: true, lead: newLead } : result;
  }

  function updateLeadStatus(id, status) {
    if (cfg.leadStatuses.indexOf(status) < 0) {
      return { ok: false, error: "Status tidak dikenal." };
    }
    var state = loadState();
    var found = false;
    state.leads = state.leads.map(function (lead) {
      if (lead.id === id) {
        found = true;
        return Object.assign({}, lead, { status: status });
      }
      return lead;
    });
    if (!found) {
      return { ok: false, error: "Data leads tidak ditemukan." };
    }
    return saveState(state);
  }

  function deleteLead(id) {
    var state = loadState();
    var nextLeads = state.leads.filter(function (lead) {
      return lead.id !== id;
    });
    if (nextLeads.length === state.leads.length) {
      return { ok: false, error: "Data leads tidak ditemukan." };
    }
    state.leads = nextLeads;
    return saveState(state);
  }

  function saveProject(input) {
    var state = loadState();
    var category = cfg.galleryCategories.indexOf(input.category) >= 0 ? input.category : "Sipil";
    var cleanImg = sanitizeImageUrl(input.image);
    var projectPayload = {
      title: sanitizeText(input.title, 120),
      category: category,
      description: sanitizeText(input.description, 450),
      scope: sanitizeText(input.scope, 240),
      image: cleanImg,
      imagePosition: safeImagePosition(input.imagePosition),
      visible: input.visible !== false,
      isSample: Boolean(input.isSample),
      updatedAt: new Date().toISOString()
    };

    if (input.id) {
      var updated = false;
      state.projects = state.projects.map(function (p) {
        if (p.id === input.id) {
          updated = true;
          return Object.assign({}, p, projectPayload, { id: p.id });
        }
        return p;
      });
      if (!updated) {
        return { ok: false, error: "Proyek tidak ditemukan." };
      }
    } else {
      projectPayload.id = generateId("prj");
      projectPayload.isSample = false;
      state.projects.unshift(projectPayload);
    }
    return saveState(state);
  }

  function toggleProjectVisibility(id) {
    var state = loadState();
    var changed = false;
    state.projects = state.projects.map(function (p) {
      if (p.id === id) {
        changed = true;
        return Object.assign({}, p, {
          visible: !p.visible,
          updatedAt: new Date().toISOString()
        });
      }
      return p;
    });
    if (!changed) {
      return { ok: false, error: "Proyek tidak ditemukan." };
    }
    return saveState(state);
  }

  function deleteProject(id) {
    var state = loadState();
    var nextProjects = state.projects.filter(function (p) {
      return p.id !== id;
    });
    if (nextProjects.length === state.projects.length) {
      return { ok: false, error: "Proyek tidak ditemukan." };
    }
    state.projects = nextProjects;
    return saveState(state);
  }

  function saveSettings(input) {
    var state = loadState();
    var waRaw = String(input.whatsapp || "").replace(/\D/g, "");
    if (waRaw && !isValidCompanyWa(waRaw)) {
      return { ok: false, error: "Nomor WhatsApp harus berformat 628 diikuti 7 sampai 13 digit angka." };
    }
    var emailVal = sanitizeText(input.email, 120);
    if (emailVal && !isValidEmail(emailVal)) {
      return { ok: false, error: "Format email belum valid." };
    }
    state.settings = {
      whatsapp: waRaw,
      email: emailVal,
      address: sanitizeText(input.address, 400),
      hours: sanitizeText(input.hours, 120)
    };
    return saveState(state);
  }

  function resetDemoData() {
    return saveState(createDefaultState());
  }

  function exportPayload() {
    var state = loadState();
    return {
      app: cfg.appName,
      version: cfg.schemaVersion,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      projects: state.projects,
      leads: state.leads
    };
  }

  function validateImportPayload(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { valid: false, error: "Struktur JSON harus berupa objek utama." };
    }
    if (!Array.isArray(raw.projects) || !Array.isArray(raw.leads)) {
      return { valid: false, error: "Berkas JSON wajib memiliki array projects dan leads." };
    }
    if (raw.settings !== undefined && (typeof raw.settings !== "object" || raw.settings === null || Array.isArray(raw.settings))) {
      return { valid: false, error: "Bagian settings pada JSON tidak valid." };
    }
    if (raw.settings && raw.settings.whatsapp) {
      var waClean = String(raw.settings.whatsapp).replace(/\D/g, "");
      if (waClean && !isValidCompanyWa(waClean)) {
        return { valid: false, error: "Nomor WhatsApp pada settings JSON tidak sesuai format 628xxxxxxxxxx." };
      }
    }
    if (raw.settings && raw.settings.email && !isValidEmail(raw.settings.email)) {
      return { valid: false, error: "Format email pada settings JSON tidak valid." };
    }

    for (var i = 0; i < raw.projects.length; i += 1) {
      var proj = raw.projects[i];
      if (!proj || typeof proj !== "object" || typeof proj.title !== "string" || !proj.title.trim()) {
        return { valid: false, error: "Item proyek ke-" + (i + 1) + " harus memiliki title berupa teks." };
      }
      if (cfg.galleryCategories.indexOf(proj.category) < 0) {
        return { valid: false, error: "Kategori proyek ke-" + (i + 1) + " harus Sipil, M&E, atau Renovasi." };
      }
    }

    for (var j = 0; j < raw.leads.length; j += 1) {
      var lead = raw.leads[j];
      if (!lead || typeof lead !== "object" || typeof lead.name !== "string" || !lead.name.trim()) {
        return { valid: false, error: "Item leads ke-" + (j + 1) + " harus memiliki name berupa teks." };
      }
      if (lead.status && cfg.leadStatuses.indexOf(lead.status) < 0) {
        return { valid: false, error: "Status leads ke-" + (j + 1) + " tidak dikenal." };
      }
    }

    var normalized = normalizeState(raw);
    return {
      valid: true,
      data: normalized,
      summary: {
        projects: normalized.projects.length,
        leads: normalized.leads.length
      }
    };
  }

  function getSession() {
    try {
      var raw = window.sessionStorage.getItem(cfg.sessionKey);
      if (!raw) {
        return null;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.username) {
        return null;
      }
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function setSession(username) {
    try {
      window.sessionStorage.setItem(cfg.sessionKey, JSON.stringify({
        username: username,
        loggedInAt: new Date().toISOString()
      }));
    } catch (err) {
    }
  }

  function clearSession() {
    try {
      window.sessionStorage.removeItem(cfg.sessionKey);
    } catch (err) {
    }
  }

  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var lengthProperty = "length";
    var i;
    var j;
    var result = "";
    var words = [];
    var utf8 = unescape(encodeURIComponent(ascii));
    var asciiBitLength = utf8[lengthProperty] * 8;
    var hash = [];
    var k = [];
    var primeCounter = 0;
    var isComposite = {};

    for (var candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    utf8 += "\x80";
    while ((utf8[lengthProperty] % 64) - 56) {
      utf8 += "\x00";
    }
    for (i = 0; i < utf8[lengthProperty]; i += 1) {
      j = utf8.charCodeAt(i);
      if (j >> 8) {
        return "";
      }
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;

    for (j = 0; j < words[lengthProperty];) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash;
      hash = hash.slice(0, 8);

      for (i = 0; i < 64; i += 1) {
        var w15 = w[i - 15];
        var w2 = w[i - 2];
        var a = hash[0];
        var e = hash[4];
        var temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ (~e & hash[6]))
          + k[i]
          + (w[i] = i < 16 ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (i = 0; i < 8; i += 1) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (i = 0; i < 8; i += 1) {
      for (j = 3; j + 1; j -= 1) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && typeof window.TextEncoder === "function") {
      var data = new window.TextEncoder().encode(String(text || ""));
      return window.crypto.subtle.digest("SHA-256", data).then(function (buffer) {
        var bytes = Array.from(new Uint8Array(buffer));
        return bytes.map(function (b) {
          return b.toString(16).padStart(2, "0");
        }).join("");
      }).catch(function () {
        return sha256Fallback(String(text || ""));
      });
    }
    return Promise.resolve(sha256Fallback(String(text || "")));
  }

  window.SBAData = {
    createDefaultState: createDefaultState,
    loadState: loadState,
    saveState: saveState,
    subscribe: subscribe,
    notify: notify,
    addLead: addLead,
    updateLeadStatus: updateLeadStatus,
    deleteLead: deleteLead,
    saveProject: saveProject,
    toggleProjectVisibility: toggleProjectVisibility,
    deleteProject: deleteProject,
    saveSettings: saveSettings,
    resetDemoData: resetDemoData,
    exportPayload: exportPayload,
    validateImportPayload: validateImportPayload,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    escapeHtml: escapeHtml,
    sanitizeText: sanitizeText,
    sanitizeImageUrl: sanitizeImageUrl,
    normalizePhone: normalizePhone,
    isValidCompanyWa: isValidCompanyWa,
    isValidLeadPhone: isValidLeadPhone,
    isValidEmail: isValidEmail,
    formatPhoneDisplay: formatPhoneDisplay,
    buildWhatsAppUrl: buildWhatsAppUrl,
    formatDateTimeId: formatDateTimeId,
    statusClassName: statusClassName,
    safeImagePosition: safeImagePosition,
    sha256Hex: sha256Hex
  };
})();
