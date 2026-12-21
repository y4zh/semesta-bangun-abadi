(function (global) {
  'use strict';

  const CONFIG = global.SBA.CONFIG;

  function createSeedData() {
    return {
      schemaVersion: CONFIG.schemaVersion,
      settings: {
        whatsapp: '',
        email: '',
        address: '',
        hours: ''
      },
      gallery: [
        {
          id: 'gal-1',
          title: 'Rumah tinggal 2 lantai',
          category: 'Sipil',
          summary: 'Pembangunan struktur beton bertulang, pasangan dinding, rangka atap, hingga penyelesaian akhir rumah tinggal.',
          image: 'assets/img/layanan-sipil.webp',
          cropClass: '',
          visible: true,
          isSample: true
        },
        {
          id: 'gal-2',
          title: 'Gudang dan area produksi',
          category: 'Sipil',
          summary: 'Konstruksi pondasi beban berat, struktur portal baja, pengecoran lantai kerja, dan saluran drainase kawasan.',
          image: 'assets/img/layanan-sipil.webp',
          cropClass: 'crop-top-right',
          visible: true,
          isSample: true
        },
        {
          id: 'gal-3',
          title: 'Panel distribusi listrik',
          category: 'M&E',
          summary: 'Perakitan panel MDP/SDP, penataan jalur kabel daya, grounding, serta pengujian keseimbangan beban listrik.',
          image: 'assets/img/layanan-me.webp',
          cropClass: '',
          visible: true,
          isSample: true
        },
        {
          id: 'gal-4',
          title: 'Perpipaan dan tata udara',
          category: 'M&E',
          summary: 'Pemasangan ducting AC sentral, exhaust ventilasi, serta instalasi jaringan pipa air bersih dan pembuangan.',
          image: 'assets/img/layanan-me.webp',
          cropClass: 'crop-top-left',
          visible: true,
          isSample: true
        },
        {
          id: 'gal-5',
          title: 'Renovasi ruko',
          category: 'Renovasi',
          summary: 'Pembaruan fasad bangunan usaha, penggantian genteng, pengecatan eksterior dengan perancah, dan ubah tata ruang.',
          image: 'assets/img/layanan-renovasi.webp',
          cropClass: '',
          visible: true,
          isSample: true
        },
        {
          id: 'gal-6',
          title: 'Perawatan gedung perkantoran',
          category: 'Renovasi',
          summary: 'Pemeliharaan berkala kebocoran atap, waterproofing dak, perbaikan plafon, pengecatan, dan utilitas ruang kerja.',
          image: 'assets/img/layanan-renovasi.webp',
          cropClass: 'crop-right',
          visible: true,
          isSample: true
        }
      ],
      leads: [
        {
          id: 'lead-demo-1',
          name: 'Contoh: Hendra Wijaya',
          phone: '628110000001',
          service: 'Konstruksi Sipil',
          location: 'Bekasi, Jawa Barat',
          notes: 'Data contoh simulasi demo untuk rencana pembangunan gudang penyimpanan material 1 lantai.',
          status: 'Baru',
          createdAt: '2026-12-18T09:15:00.000Z',
          isSample: true
        },
        {
          id: 'lead-demo-2',
          name: 'Contoh: Ratna Kusuma',
          phone: '628110000002',
          service: 'Mechanical & Electrical (M&E)',
          location: 'Semarang, Jawa Tengah',
          notes: 'Data contoh simulasi demo untuk peremajaan panel distribusi listrik dan ducting ruang rapat.',
          status: 'Survei',
          createdAt: '2026-12-19T14:30:00.000Z',
          isSample: true
        },
        {
          id: 'lead-demo-3',
          name: 'Contoh: Dimas Prakoso',
          phone: '628110000003',
          service: 'Renovasi & Pemeliharaan',
          location: 'Surabaya, Jawa Timur',
          notes: 'Data contoh simulasi demo untuk perbaikan atap bocor dan pengecatan fasad ruko 2 lantai.',
          status: 'Penawaran',
          createdAt: '2026-12-20T11:00:00.000Z',
          isSample: true
        }
      ]
    };
  }

  function cleanText(value, maxLength) {
    return String(value || '').trim().slice(0, maxLength);
  }

  function normalizePhoneTo62(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) {
      return '';
    }
    if (digits.startsWith('08')) {
      return '62' + digits.slice(1);
    }
    if (digits.startsWith('8')) {
      return '62' + digits;
    }
    return digits;
  }

  function isValidCompanyWhatsApp(value) {
    if (!value) {
      return true;
    }
    return /^628[0-9]{7,12}$/.test(value);
  }

  function isValidClientPhone(value) {
    const normalized = normalizePhoneTo62(value);
    return /^628[0-9]{7,12}$/.test(normalized);
  }

  function isValidEmail(value) {
    if (!value) {
      return true;
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function isSafeImagePath(value) {
    const str = String(value || '').trim();
    if (CONFIG.allowedLocalImages.indexOf(str) !== -1) {
      return true;
    }
    return /^https:\/\/[^\s"'<>]+$/i.test(str);
  }

  function validateAndSanitizePayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'Struktur berkas JSON harus berupa objek utama.' };
    }

    if (!raw.settings || typeof raw.settings !== 'object' || Array.isArray(raw.settings)) {
      return { ok: false, error: 'Properti settings tidak ditemukan atau tidak valid.' };
    }

    if (!Array.isArray(raw.gallery)) {
      return { ok: false, error: 'Properti gallery harus berupa daftar array.' };
    }

    if (!Array.isArray(raw.leads)) {
      return { ok: false, error: 'Properti leads harus berupa daftar array.' };
    }

    if (raw.gallery.length > 100 || raw.leads.length > 500) {
      return { ok: false, error: 'Jumlah data melebihi batas aman penyimpanan lokal.' };
    }

    const whatsapp = cleanText(raw.settings.whatsapp, 16).replace(/\D/g, '');
    if (!isValidCompanyWhatsApp(whatsapp)) {
      return { ok: false, error: 'Format WhatsApp di settings harus kosong atau diawali 628 (10 hingga 15 digit).' };
    }

    const email = cleanText(raw.settings.email, 120);
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Format email di settings tidak valid.' };
    }

    const settings = {
      whatsapp: whatsapp,
      email: email,
      address: cleanText(raw.settings.address, 300),
      hours: cleanText(raw.settings.hours, 120)
    };

    const allowedCrops = ['', 'crop-top-right', 'crop-top-left', 'crop-right'];
    const gallery = [];

    for (let i = 0; i < raw.gallery.length; i += 1) {
      const item = raw.gallery[i];
      if (!item || typeof item !== 'object') {
        return { ok: false, error: 'Salah satu item galeri tidak valid.' };
      }
      const title = cleanText(item.title, 100);
      const category = cleanText(item.category, 30);
      const summary = cleanText(item.summary, 320);
      const image = cleanText(item.image, 300);
      const cropClass = allowedCrops.indexOf(item.cropClass) !== -1 ? item.cropClass : '';

      if (!title || !summary) {
        return { ok: false, error: 'Judul dan ringkasan item galeri wajib diisi.' };
      }
      if (CONFIG.allowedCategories.indexOf(category) === -1) {
        return { ok: false, error: 'Kategori galeri tidak dikenali: ' + category };
      }
      if (!isSafeImagePath(image)) {
        return { ok: false, error: 'Path gambar galeri tidak diizinkan.' };
      }

      gallery.push({
        id: cleanText(item.id, 60) || ('gal-' + Date.now() + '-' + i),
        title: title,
        category: category,
        summary: summary,
        image: image,
        cropClass: cropClass,
        visible: Boolean(item.visible),
        isSample: Boolean(item.isSample)
      });
    }

    const leads = [];

    for (let i = 0; i < raw.leads.length; i += 1) {
      const item = raw.leads[i];
      if (!item || typeof item !== 'object') {
        return { ok: false, error: 'Salah satu item leads tidak valid.' };
      }
      const name = cleanText(item.name, 100);
      const phone = normalizePhoneTo62(cleanText(item.phone, 20));
      const service = cleanText(item.service, 80);
      const location = cleanText(item.location, 120);
      const notes = cleanText(item.notes, 1000);
      const status = CONFIG.allowedStatuses.indexOf(item.status) !== -1 ? item.status : 'Baru';

      if (!name || !service || !location) {
        return { ok: false, error: 'Nama, jenis pekerjaan, dan lokasi pada data leads wajib diisi.' };
      }

      const parsedDate = Date.parse(item.createdAt);
      const createdAt = Number.isNaN(parsedDate) ? new Date().toISOString() : new Date(parsedDate).toISOString();

      leads.push({
        id: cleanText(item.id, 60) || ('lead-' + Date.now() + '-' + i),
        name: name,
        phone: phone,
        service: service,
        location: location,
        notes: notes,
        status: status,
        createdAt: createdAt,
        isSample: Boolean(item.isSample)
      });
    }

    return {
      ok: true,
      data: {
        schemaVersion: CONFIG.schemaVersion,
        settings: settings,
        gallery: gallery,
        leads: leads
      }
    };
  }

  let memoryCache = createSeedData();

  function loadData() {
    try {
      const stored = global.localStorage.getItem(CONFIG.storageKey);
      if (!stored) {
        const seed = createSeedData();
        saveData(seed, false);
        return seed;
      }
      const parsed = JSON.parse(stored);
      const validated = validateAndSanitizePayload(parsed);
      if (!validated.ok) {
        const seed = createSeedData();
        saveData(seed, false);
        return seed;
      }
      memoryCache = validated.data;
      return validated.data;
    } catch (err) {
      return memoryCache;
    }
  }

  function saveData(data, emitEvent) {
    const validated = validateAndSanitizePayload(data);
    if (!validated.ok) {
      return validated;
    }
    memoryCache = validated.data;
    try {
      global.localStorage.setItem(CONFIG.storageKey, JSON.stringify(validated.data));
    } catch (err) {
      return { ok: false, error: 'Gagal menyimpan ke localStorage browser.' };
    }
    if (emitEvent !== false) {
      global.dispatchEvent(new CustomEvent('sba:data-updated'));
    }
    return { ok: true, data: validated.data };
  }

  function resetData() {
    const seed = createSeedData();
    return saveData(seed, true);
  }

  function addLead(input) {
    const current = loadData();
    const lead = {
      id: 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: cleanText(input.name, 100),
      phone: normalizePhoneTo62(input.phone),
      service: cleanText(input.service, 80),
      location: cleanText(input.location, 120),
      notes: cleanText(input.notes, 1000),
      status: CONFIG.allowedStatuses.indexOf(input.status) !== -1 ? input.status : 'Baru',
      createdAt: new Date().toISOString(),
      isSample: false
    };
    current.leads.unshift(lead);
    const result = saveData(current, true);
    if (!result.ok) {
      return result;
    }
    return { ok: true, lead: lead, data: result.data };
  }

  function updateLeadStatus(id, status) {
    if (CONFIG.allowedStatuses.indexOf(status) === -1) {
      return { ok: false, error: 'Status tidak valid.' };
    }
    const current = loadData();
    const target = current.leads.find(function (item) {
      return item.id === id;
    });
    if (!target) {
      return { ok: false, error: 'Lead tidak ditemukan.' };
    }
    target.status = status;
    return saveData(current, true);
  }

  function deleteLead(id) {
    const current = loadData();
    current.leads = current.leads.filter(function (item) {
      return item.id !== id;
    });
    return saveData(current, true);
  }

  function upsertGalleryItem(input) {
    const current = loadData();
    const payload = {
      id: cleanText(input.id, 60) || ('gal-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
      title: cleanText(input.title, 100),
      category: cleanText(input.category, 30),
      summary: cleanText(input.summary, 320),
      image: cleanText(input.image, 300),
      cropClass: '',
      visible: Boolean(input.visible),
      isSample: false
    };

    const existingIndex = current.gallery.findIndex(function (item) {
      return item.id === payload.id;
    });

    if (existingIndex !== -1) {
      payload.cropClass = current.gallery[existingIndex].cropClass || '';
      current.gallery[existingIndex] = payload;
    } else {
      current.gallery.unshift(payload);
    }

    return saveData(current, true);
  }

  function toggleGalleryVisibility(id) {
    const current = loadData();
    const target = current.gallery.find(function (item) {
      return item.id === id;
    });
    if (!target) {
      return { ok: false, error: 'Item galeri tidak ditemukan.' };
    }
    target.visible = !target.visible;
    return saveData(current, true);
  }

  function deleteGalleryItem(id) {
    const current = loadData();
    current.gallery = current.gallery.filter(function (item) {
      return item.id !== id;
    });
    return saveData(current, true);
  }

  function updateSettings(input) {
    const current = loadData();
    current.settings = {
      whatsapp: cleanText(input.whatsapp, 16).replace(/\D/g, ''),
      email: cleanText(input.email, 120),
      address: cleanText(input.address, 300),
      hours: cleanText(input.hours, 120)
    };
    return saveData(current, true);
  }

  function buildWhatsAppUrl(phoneNumber, message) {
    const cleanNumber = normalizePhoneTo62(phoneNumber);
    if (!/^628[0-9]{7,12}$/.test(cleanNumber)) {
      return '';
    }
    const base = 'https://wa.me/' + cleanNumber;
    if (!message) {
      return base;
    }
    return base + '?text=' + encodeURIComponent(message);
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) {
      return;
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.appendChild(toast);
    global.setTimeout(function () {
      toast.remove();
    }, 3600);
  }

  global.SBA.Data = {
    loadData: loadData,
    saveData: saveData,
    resetData: resetData,
    validateAndSanitizePayload: validateAndSanitizePayload,
    addLead: addLead,
    updateLeadStatus: updateLeadStatus,
    deleteLead: deleteLead,
    upsertGalleryItem: upsertGalleryItem,
    toggleGalleryVisibility: toggleGalleryVisibility,
    deleteGalleryItem: deleteGalleryItem,
    updateSettings: updateSettings,
    normalizePhoneTo62: normalizePhoneTo62,
    isValidCompanyWhatsApp: isValidCompanyWhatsApp,
    isValidClientPhone: isValidClientPhone,
    isValidEmail: isValidEmail,
    buildWhatsAppUrl: buildWhatsAppUrl,
    showToast: showToast
  };
})(window);
