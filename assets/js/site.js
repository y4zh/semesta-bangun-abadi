(function (global) {
  'use strict';

  const Data = global.SBA.Data;
  let activeGalleryFilter = 'Semua';

  function bindImageFallback(imgElement) {
    if (!imgElement) {
      return;
    }
    const frame = imgElement.closest('.media-frame');
    if (!frame) {
      return;
    }
    imgElement.addEventListener('error', function () {
      frame.classList.add('is-fallback');
    });
    if (imgElement.complete && imgElement.naturalWidth === 0) {
      frame.classList.add('is-fallback');
    }
  }

  function setupMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav');
    if (!menuBtn || !mobileNav) {
      return;
    }

    function setMenuOpen(open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileNav.hidden = !open;
    }

    menuBtn.addEventListener('click', function () {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a') || event.target.closest('button')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  function setupAccordion() {
    const container = document.getElementById('services-accordion');
    if (!container) {
      return;
    }

    const triggers = Array.from(container.querySelectorAll('.accordion-trigger'));
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const targetId = trigger.getAttribute('aria-controls');
        const panel = targetId ? document.getElementById(targetId) : null;
        if (!panel) {
          return;
        }
        trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        panel.hidden = expanded;
      });
    });
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) {
      return;
    }

    const state = Data.loadData();
    const visibleItems = state.gallery.filter(function (item) {
      if (!item.visible) {
        return false;
      }
      if (activeGalleryFilter === 'Semua') {
        return true;
      }
      return item.category === activeGalleryFilter;
    });

    grid.textContent = '';

    if (visibleItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const p = document.createElement('p');
      p.textContent = 'Belum ada item pekerjaan yang ditampilkan pada kategori ini.';
      empty.appendChild(p);
      grid.appendChild(empty);
      return;
    }

    visibleItems.forEach(function (item) {
      const card = document.createElement('article');
      card.className = 'gallery-card';

      const frame = document.createElement('div');
      frame.className = 'media-frame' + (item.cropClass ? ' ' + item.cropClass : '');
      frame.setAttribute('data-fallback-label', 'Ilustrasi ' + item.category + ': ' + item.title);

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = 'Ilustrasi jenis pekerjaan ' + item.title + ' kategori ' + item.category;
      img.width = 1100;
      img.height = 825;
      img.loading = 'lazy';
      frame.appendChild(img);
      bindImageFallback(img);

      const body = document.createElement('div');
      body.className = 'gallery-card-body';

      const meta = document.createElement('div');
      meta.className = 'gallery-meta';

      const categorySpan = document.createElement('span');
      categorySpan.textContent = item.category;

      const labelSpan = document.createElement('span');
      labelSpan.className = 'gallery-illustration-tag';
      labelSpan.textContent = 'Ilustrasi pekerjaan';

      meta.appendChild(categorySpan);
      meta.appendChild(labelSpan);

      const title = document.createElement('h3');
      title.textContent = item.title;

      const summary = document.createElement('p');
      summary.textContent = item.summary;

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(summary);

      card.appendChild(frame);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function setupGalleryFilters() {
    const group = document.getElementById('gallery-filters');
    if (!group) {
      return;
    }

    const buttons = Array.from(group.querySelectorAll('.filter-btn'));
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGalleryFilter = btn.getAttribute('data-filter') || 'Semua';
        buttons.forEach(function (other) {
          const isCurrent = other === btn;
          other.classList.toggle('is-active', isCurrent);
          other.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        });
        renderGallery();
      });
    });
  }

  function renderContactSettings() {
    const state = Data.loadData();
    const settings = state.settings;
    const emptyText = 'Belum diatur di Dashboard Admin';

    const waEl = document.getElementById('public-whatsapp');
    const emailEl = document.getElementById('public-email');
    const addrEl = document.getElementById('public-address');
    const hoursEl = document.getElementById('public-hours');

    if (waEl) {
      waEl.textContent = settings.whatsapp ? ('+' + settings.whatsapp) : emptyText;
      waEl.classList.toggle('is-empty', !settings.whatsapp);
    }

    if (emailEl) {
      emailEl.textContent = settings.email || emptyText;
      emailEl.classList.toggle('is-empty', !settings.email);
    }

    if (addrEl) {
      addrEl.textContent = settings.address || emptyText;
      addrEl.classList.toggle('is-empty', !settings.address);
    }

    if (hoursEl) {
      hoursEl.textContent = settings.hours || emptyText;
      hoursEl.classList.toggle('is-empty', !settings.hours);
    }

    const waUrl = Data.buildWhatsAppUrl(
      settings.whatsapp,
      'Halo C.V. Semesta Bangun Abadi, saya ingin berkonsultasi mengenai rencana pekerjaan konstruksi.'
    );

    const ctaButtons = Array.from(document.querySelectorAll('[data-wa-cta]'));
    ctaButtons.forEach(function (link) {
      if (waUrl) {
        link.setAttribute('href', waUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.setAttribute('data-wa-ready', 'true');
      } else {
        link.setAttribute('href', '#kontak');
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.setAttribute('data-wa-ready', 'false');
      }
    });
  }

  function setupWhatsAppCtaNotice() {
    const ctaButtons = Array.from(document.querySelectorAll('[data-wa-cta]'));
    ctaButtons.forEach(function (link) {
      link.addEventListener('click', function () {
        if (link.getAttribute('data-wa-ready') === 'false') {
          Data.showToast('Nomor WhatsApp perusahaan belum diatur. Silakan isi formulir konsultasi di bawah.');
        }
      });
    });
  }

  function showFormFeedback(el, type, text) {
    if (!el) {
      return;
    }
    el.className = 'form-feedback is-' + type;
    el.textContent = text;
    el.hidden = false;
  }

  function setupConsultationForm() {
    const form = document.getElementById('consultation-form');
    const feedback = document.getElementById('consultation-feedback');
    if (!form) {
      return;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      const service = String(formData.get('service') || '').trim();
      const location = String(formData.get('location') || '').trim();
      const notes = String(formData.get('notes') || '').trim();

      if (!name || !phone || !service || !location || !notes) {
        showFormFeedback(feedback, 'error', 'Lengkapi seluruh kolom formulir konsultasi terlebih dahulu.');
        return;
      }

      if (!Data.isValidClientPhone(phone)) {
        showFormFeedback(feedback, 'error', 'Format nomor WhatsApp tidak valid. Gunakan awalan 08 atau 628 (10 hingga 15 digit).');
        return;
      }

      const saved = Data.addLead({
        name: name,
        phone: phone,
        service: service,
        location: location,
        notes: notes,
        status: 'Baru'
      });

      if (!saved.ok) {
        showFormFeedback(feedback, 'error', saved.error || 'Gagal menyimpan permintaan konsultasi.');
        return;
      }

      const companyWa = saved.data.settings.whatsapp;
      const messageLines = [
        'Halo C.V. Semesta Bangun Abadi, saya ingin mengajukan konsultasi proyek:',
        'Nama: ' + saved.lead.name,
        'No. WhatsApp: ' + saved.lead.phone,
        'Jenis Pekerjaan: ' + saved.lead.service,
        'Lokasi Proyek: ' + saved.lead.location,
        'Rincian Kebutuhan: ' + saved.lead.notes
      ];

      form.reset();

      if (companyWa) {
        const waLink = Data.buildWhatsAppUrl(companyWa, messageLines.join('\n'));
        showFormFeedback(
          feedback,
          'success',
          'Permintaan konsultasi tersimpan dan diarahkan ke WhatsApp perusahaan.'
        );
        if (waLink) {
          global.open(waLink, '_blank', 'noopener,noreferrer');
        }
      } else {
        showFormFeedback(
          feedback,
          'warning',
          'Data konsultasi Anda telah tersimpan di daftar leads lokal. Nomor WhatsApp perusahaan belum dikonfigurasi pada Dashboard Admin sehingga pesan belum dapat diarahkan ke WhatsApp.'
        );
      }
    });
  }

  function renderPublicSite() {
    renderGallery();
    renderContactSettings();
  }

  function initPublicSite() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const heroImg = document.querySelector('.hero-visual img');
    bindImageFallback(heroImg);

    setupMobileMenu();
    setupAccordion();
    setupGalleryFilters();
    setupWhatsAppCtaNotice();
    setupConsultationForm();
    renderPublicSite();

    global.addEventListener('sba:data-updated', renderPublicSite);
    global.addEventListener('storage', function (event) {
      if (event.key === global.SBA.CONFIG.storageKey) {
        renderPublicSite();
      }
    });
  }

  global.SBA.PublicSite = {
    init: initPublicSite,
    render: renderPublicSite
  };

  document.addEventListener('DOMContentLoaded', initPublicSite);
})(window);
