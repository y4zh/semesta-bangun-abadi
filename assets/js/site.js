(function () {
  var cfg = window.SBA_CONFIG;
  var store = window.SBAData;
  var activeCategory = "Semua";
  var openServiceId = cfg.services.length > 0 ? cfg.services[0].id : "";

  function attachImageFallback(img, labelText) {
    if (!img) {
      return;
    }
    var frame = img.closest(".media-frame");
    var src = img.getAttribute("src") || "";

    function showFallback() {
      if (!frame || frame.classList.contains("is-missing")) {
        return;
      }
      frame.classList.add("is-missing");
      img.setAttribute("hidden", "");
      var box = document.createElement("div");
      box.className = "image-fallback";
      var title = document.createElement("p");
      title.className = "image-fallback-title";
      title.textContent = labelText || "Ilustrasi jenis pekerjaan";
      var path = document.createElement("p");
      path.className = "image-fallback-path";
      path.textContent = "Berkas belum tersedia di " + src;
      box.appendChild(title);
      box.appendChild(path);
      frame.appendChild(box);
    }

    img.addEventListener("error", showFallback);
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  }

  function bindStaticImageFallbacks() {
    var slots = document.querySelectorAll("[data-image-slot]");
    slots.forEach(function (slot) {
      var img = slot.querySelector("img");
      var label = slot.getAttribute("data-image-label") || "Ilustrasi konstruksi";
      attachImageFallback(img, label);
    });
  }

  function renderClients() {
    var container = document.getElementById("clients-grid");
    if (!container) {
      return;
    }
    container.innerHTML = cfg.clients.map(function (item) {
      return (
        "<article class=\"client-item\">" +
        "<h3>" + store.escapeHtml(item.title) + "</h3>" +
        "<p>" + store.escapeHtml(item.description) + "</p>" +
        "</article>"
      );
    }).join("");
  }

  function renderAboutLists() {
    var missionList = document.getElementById("mission-list");
    if (missionList) {
      missionList.innerHTML = cfg.missions.map(function (item) {
        return (
          "<li class=\"mission-item\">" +
          "<svg class=\"icon mission-icon\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" +
          "<polyline points=\"20 6 9 17 4 12\"/></svg>" +
          "<div>" +
          "<p class=\"mission-title\">" + store.escapeHtml(item.title) + "</p>" +
          "<p class=\"mission-desc\">" + store.escapeHtml(item.description) + "</p>" +
          "</div></li>"
        );
      }).join("");
    }

    var valuesGrid = document.getElementById("values-grid");
    if (valuesGrid) {
      valuesGrid.innerHTML = cfg.values.map(function (item) {
        return (
          "<div class=\"value-cell\">" +
          "<dt>" + store.escapeHtml(item.title) + "</dt>" +
          "<dd>" + store.escapeHtml(item.description) + "</dd>" +
          "</div>"
        );
      }).join("");
    }
  }

  function renderServices() {
    var container = document.getElementById("services-accordion");
    if (!container) {
      return;
    }
    container.innerHTML = cfg.services.map(function (svc) {
      var isOpen = openServiceId === svc.id;
      var panelId = "service-panel-" + svc.id;
      var btnId = "service-btn-" + svc.id;
      var itemsHtml = svc.items.map(function (line) {
        return (
          "<li class=\"scope-item\">" +
          "<span class=\"scope-bullet\" aria-hidden=\"true\"></span>" +
          "<span>" + store.escapeHtml(line) + "</span>" +
          "</li>"
        );
      }).join("");

      return (
        "<div class=\"accordion-item\" data-open=\"" + String(isOpen) + "\">" +
        "<button type=\"button\" class=\"accordion-trigger\" id=\"" + btnId + "\" data-service-toggle=\"" + store.escapeHtml(svc.id) + "\" aria-expanded=\"" + String(isOpen) + "\" aria-controls=\"" + panelId + "\">" +
        "<span class=\"accordion-meta\">" +
        "<span class=\"accordion-title\">" + store.escapeHtml(svc.title) + "</span>" +
        "<span class=\"accordion-summary\">" + store.escapeHtml(svc.summary) + "</span>" +
        "</span>" +
        "<svg class=\"icon accordion-chevron\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" +
        "<polyline points=\"6 9 12 15 18 9\"/></svg>" +
        "</button>" +
        "<div class=\"accordion-panel\" id=\"" + panelId + "\" role=\"region\" aria-labelledby=\"" + btnId + "\"" + (isOpen ? "" : " hidden") + ">" +
        "<ul class=\"scope-list\">" + itemsHtml + "</ul>" +
        "</div></div>"
      );
    }).join("");

    container.querySelectorAll("[data-service-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-service-toggle");
        openServiceId = openServiceId === id ? "" : id;
        renderServices();
        var nextBtn = document.getElementById("service-btn-" + id);
        if (nextBtn) {
          nextBtn.focus();
        }
      });
    });
  }

  function renderWorkflow() {
    var container = document.getElementById("workflow-grid");
    if (!container) {
      return;
    }
    container.innerHTML = cfg.workflow.map(function (item) {
      return (
        "<li class=\"workflow-step\">" +
        "<span class=\"step-num\">Tahap " + store.escapeHtml(item.step) + "</span>" +
        "<h3>" + store.escapeHtml(item.title) + "</h3>" +
        "<p>" + store.escapeHtml(item.description) + "</p>" +
        "</li>"
      );
    }).join("");
  }

  function renderGallery(state) {
    var current = state || store.loadState();
    var visibleProjects = current.projects.filter(function (p) {
      return p.visible !== false;
    });
    var categories = ["Semua"].concat(cfg.galleryCategories);

    var counts = { Semua: visibleProjects.length };
    cfg.galleryCategories.forEach(function (cat) {
      counts[cat] = visibleProjects.filter(function (p) {
        return p.category === cat;
      }).length;
    });

    if (categories.indexOf(activeCategory) < 0) {
      activeCategory = "Semua";
    }

    var filterBar = document.getElementById("gallery-filters");
    if (filterBar) {
      filterBar.innerHTML = categories.map(function (cat) {
        var pressed = activeCategory === cat;
        return (
          "<button type=\"button\" class=\"filter-btn\" data-gallery-filter=\"" + store.escapeHtml(cat) + "\" aria-pressed=\"" + String(pressed) + "\">" +
          "<span>" + store.escapeHtml(cat) + "</span>" +
          "<span class=\"filter-count\">" + String(counts[cat] || 0) + "</span>" +
          "</button>"
        );
      }).join("");

      filterBar.querySelectorAll("[data-gallery-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeCategory = btn.getAttribute("data-gallery-filter") || "Semua";
          renderGallery();
        });
      });
    }

    var grid = document.getElementById("gallery-grid");
    if (!grid) {
      return;
    }

    var filtered = activeCategory === "Semua"
      ? visibleProjects
      : visibleProjects.filter(function (p) {
          return p.category === activeCategory;
        });

    if (filtered.length === 0) {
      grid.innerHTML = (
        "<div class=\"empty-state\">" +
        "<h3>Belum ada jenis pekerjaan yang ditampilkan</h3>" +
        "<p>Tidak ada item aktif pada kategori " + store.escapeHtml(activeCategory) + ". Ubah filter atau atur tampilan proyek melalui Dashboard Admin.</p>" +
        (activeCategory !== "Semua"
          ? "<button type=\"button\" class=\"btn btn-outline\" id=\"reset-gallery-filter\">Tampilkan semua kategori</button>"
          : "") +
        "</div>"
      );
      var resetBtn = document.getElementById("reset-gallery-filter");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          activeCategory = "Semua";
          renderGallery();
        });
      }
      return;
    }

    grid.innerHTML = filtered.map(function (proj) {
      var safeImg = store.sanitizeImageUrl(proj.image);
      var pos = store.safeImagePosition(proj.imagePosition);
      var altText = "Ilustrasi jenis pekerjaan " + proj.title + " (" + proj.category + ")";
      return (
        "<article class=\"project-card\">" +
        "<div class=\"media-frame\" data-card-image-label=\"" + store.escapeHtml(proj.title) + "\">" +
        "<img src=\"" + store.escapeHtml(safeImg) + "\" width=\"1100\" height=\"825\" style=\"object-position: " + store.escapeHtml(pos) + ";\" alt=\"" + store.escapeHtml(altText) + "\" loading=\"lazy\" decoding=\"async\">" +
        "</div>" +
        "<div class=\"project-body\">" +
        "<div class=\"project-meta-row\">" +
        "<span class=\"tag-cat\">" + store.escapeHtml(proj.category) + "</span>" +
        (proj.isSample ? "<span class=\"tag-sample\">Data contoh</span>" : "") +
        "</div>" +
        "<h3>" + store.escapeHtml(proj.title) + "</h3>" +
        "<p class=\"project-desc\">" + store.escapeHtml(proj.description) + "</p>" +
        (proj.scope
          ? "<p class=\"project-scope\"><strong>Lingkup:</strong> " + store.escapeHtml(proj.scope) + "</p>"
          : "") +
        "</div></article>"
      );
    }).join("");

    grid.querySelectorAll(".media-frame").forEach(function (frame) {
      var img = frame.querySelector("img");
      var label = frame.getAttribute("data-card-image-label") || "Ilustrasi jenis pekerjaan";
      attachImageFallback(img, label);
    });
  }

  function renderCompanyInfo(state) {
    var current = state || store.loadState();
    var s = current.settings;
    var hasWa = store.isValidCompanyWa(s.whatsapp);

    var waButtons = document.querySelectorAll("[data-wa-action]");
    var defaultMsg = "Halo C.V. Semesta Bangun Abadi, saya ingin berkonsultasi mengenai kebutuhan proyek konstruksi.";
    waButtons.forEach(function (btn) {
      if (hasWa) {
        btn.setAttribute("href", store.buildWhatsAppUrl(s.whatsapp, defaultMsg));
        btn.setAttribute("target", "_blank");
        btn.setAttribute("rel", "noopener noreferrer");
      } else {
        btn.setAttribute("href", "#kontak");
        btn.removeAttribute("target");
        btn.removeAttribute("rel");
      }
    });

    var infoList = document.getElementById("company-info-list");
    if (infoList) {
      var rows = [
        { label: "Area layanan", value: "Seluruh Indonesia", empty: false },
        { label: "Jenis klien", value: "Pemilik perorangan, pengembang dan pelaku bisnis, instansi pemerintah dan BUMN, serta subkontraktor", empty: false },
        { label: "Bidang layanan", value: "Konstruksi sipil, Mechanical & Electrical (M&E), renovasi dan pemeliharaan", empty: false },
        { label: "WhatsApp", value: hasWa ? store.formatPhoneDisplay(s.whatsapp) : "Belum diisi (atur melalui Dashboard Admin)", empty: !hasWa },
        { label: "Email", value: s.email ? s.email : "Belum diisi", empty: !s.email },
        { label: "Alamat", value: s.address ? s.address : "Belum diisi", empty: !s.address },
        { label: "Jam operasional", value: s.hours ? s.hours : "Belum diisi", empty: !s.hours }
      ];
      infoList.innerHTML = rows.map(function (r) {
        return (
          "<div class=\"info-row\">" +
          "<dt>" + store.escapeHtml(r.label) + "</dt>" +
          "<dd" + (r.empty ? " class=\"is-empty\"" : "") + ">" + store.escapeHtml(r.value) + "</dd>" +
          "</div>"
        );
      }).join("");
    }

    var noteBox = document.getElementById("contact-wa-note");
    if (noteBox) {
      if (!hasWa) {
        noteBox.hidden = false;
        noteBox.textContent = "Nomor WhatsApp perusahaan belum diisi. Permintaan lewat formulir tetap tersimpan pada dashboard admin demo browser ini tanpa diarahkan ke nomor contoh.";
      } else {
        noteBox.hidden = true;
        noteBox.textContent = "";
      }
    }

    var footerList = document.getElementById("footer-contact-list");
    if (footerList) {
      footerList.innerHTML = [
        "<li>Area layanan: Seluruh Indonesia</li>",
        "<li>WhatsApp: " + store.escapeHtml(hasWa ? store.formatPhoneDisplay(s.whatsapp) : "Belum diisi") + "</li>",
        "<li>Email: " + store.escapeHtml(s.email || "Belum diisi") + "</li>",
        "<li>Alamat: " + store.escapeHtml(s.address || "Belum diisi") + "</li>",
        "<li>Jam operasional: " + store.escapeHtml(s.hours || "Belum diisi") + "</li>"
      ].join("");
    }
  }

  function showWaInlineNotice() {
    var box = document.getElementById("wa-inline-notice");
    if (!box) {
      return;
    }
    box.hidden = false;
    box.textContent = "Nomor WhatsApp perusahaan belum diisi pada pengaturan demo. Silakan kirim kebutuhan proyek melalui formulir di bawah agar tercatat pada leads dashboard, lalu atur nomor WhatsApp di Dashboard Admin jika ingin mengaktifkan tautan langsung.";
  }

  function hideWaInlineNotice() {
    var box = document.getElementById("wa-inline-notice");
    if (box) {
      box.hidden = true;
      box.textContent = "";
    }
  }

  function setupWaTriggers() {
    document.querySelectorAll("[data-wa-action]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        var state = store.loadState();
        if (!store.isValidCompanyWa(state.settings.whatsapp)) {
          ev.preventDefault();
          closeMobileMenu();
          showWaInlineNotice();
          var target = document.getElementById("kontak");
          if (target) {
            target.scrollIntoView({ behavior: "smooth" });
          }
          var nameInput = document.getElementById("cf-name");
          if (nameInput) {
            window.setTimeout(function () {
              nameInput.focus({ preventScroll: true });
            }, 350);
          }
        }
      });
    });
  }

  function setMobileMenuState(open) {
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) {
      return;
    }
    toggle.setAttribute("aria-expanded", String(open));
    nav.hidden = !open;
  }

  function closeMobileMenu() {
    setMobileMenuState(false);
  }

  function setupHeader() {
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("mobile-nav");
    var header = document.getElementById("site-header");

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var isExpanded = toggle.getAttribute("aria-expanded") === "true";
        setMobileMenuState(!isExpanded);
      });

      nav.querySelectorAll("a[href^=\"#\"], button").forEach(function (item) {
        item.addEventListener("click", function () {
          closeMobileMenu();
        });
      });

      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          closeMobileMenu();
          toggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth >= 1024) {
          closeMobileMenu();
        }
      });
    }

    if (header) {
      window.addEventListener("scroll", function () {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
      }, { passive: true });
    }
  }

  function setFieldError(input, errId, message) {
    var errEl = document.getElementById(errId);
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (errEl) {
        errEl.textContent = message;
        errEl.hidden = false;
      }
    } else {
      input.removeAttribute("aria-invalid");
      if (errEl) {
        errEl.textContent = "";
        errEl.hidden = true;
      }
    }
  }

  function setupContactForm() {
    var form = document.getElementById("contact-form");
    var resultBox = document.getElementById("contact-result");
    if (!form || !resultBox) {
      return;
    }

    var fields = {
      name: document.getElementById("cf-name"),
      phone: document.getElementById("cf-phone"),
      service: document.getElementById("cf-service"),
      location: document.getElementById("cf-location"),
      needs: document.getElementById("cf-needs")
    };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hideWaInlineNotice();

      var nameVal = fields.name.value.trim();
      var phoneVal = fields.phone.value.trim();
      var serviceVal = fields.service.value.trim();
      var locationVal = fields.location.value.trim();
      var needsVal = fields.needs.value.trim();

      var firstInvalid = null;

      if (nameVal.length < 2) {
        setFieldError(fields.name, "cf-name-err", "Masukkan nama lengkap minimal 2 karakter.");
        firstInvalid = firstInvalid || fields.name;
      } else {
        setFieldError(fields.name, "cf-name-err", "");
      }

      if (!store.isValidLeadPhone(phoneVal)) {
        setFieldError(fields.phone, "cf-phone-err", "Masukkan nomor WhatsApp yang valid (format 08 atau 628, minimal 10 digit).");
        firstInvalid = firstInvalid || fields.phone;
      } else {
        setFieldError(fields.phone, "cf-phone-err", "");
      }

      if (!serviceVal) {
        setFieldError(fields.service, "cf-service-err", "Pilih jenis pekerjaan yang dibutuhkan.");
        firstInvalid = firstInvalid || fields.service;
      } else {
        setFieldError(fields.service, "cf-service-err", "");
      }

      if (locationVal.length < 2) {
        setFieldError(fields.location, "cf-location-err", "Masukkan kota atau kabupaten dan provinsi lokasi proyek.");
        firstInvalid = firstInvalid || fields.location;
      } else {
        setFieldError(fields.location, "cf-location-err", "");
      }

      if (needsVal.length < 8) {
        setFieldError(fields.needs, "cf-needs-err", "Tuliskan rincian kebutuhan proyek minimal 8 karakter.");
        firstInvalid = firstInvalid || fields.needs;
      } else {
        setFieldError(fields.needs, "cf-needs-err", "");
      }

      if (firstInvalid) {
        resultBox.hidden = true;
        firstInvalid.focus();
        return;
      }

      var saved = store.addLead({
        name: nameVal,
        phone: phoneVal,
        service: serviceVal,
        location: locationVal,
        needs: needsVal,
        status: "Baru",
        source: "Form website"
      });

      if (!saved.ok) {
        resultBox.className = "notice notice-danger contact-result";
        resultBox.textContent = saved.error || "Permintaan gagal disimpan di browser ini.";
        resultBox.hidden = false;
        return;
      }

      var current = store.loadState();
      var companyWa = current.settings.whatsapp;
      var message = [
        "Halo C.V. Semesta Bangun Abadi,",
        "Saya ingin berkonsultasi mengenai proyek berikut:",
        "- Nama: " + nameVal,
        "- Nomor WhatsApp: " + store.normalizePhone(phoneVal),
        "- Jenis pekerjaan: " + serviceVal,
        "- Lokasi proyek: " + locationVal,
        "- Kebutuhan: " + needsVal
      ].join("\n");

      form.reset();

      if (store.isValidCompanyWa(companyWa)) {
        var waUrl = store.buildWhatsAppUrl(companyWa, message);
        resultBox.className = "notice notice-success contact-result";
        resultBox.innerHTML = (
          "<p><strong>Permintaan tersimpan sebagai leads.</strong> Kami membuka WhatsApp dengan pesan yang sudah tersusun. Apabila tab WhatsApp tidak terbuka otomatis, gunakan tombol di bawah.</p>" +
          "<div class=\"contact-result-actions\">" +
          "<a href=\"" + store.escapeHtml(waUrl) + "\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"btn btn-wa btn-sm\">Buka WhatsApp sekarang</a>" +
          "</div>"
        );
        resultBox.hidden = false;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      } else {
        resultBox.className = "notice notice-info contact-result";
        resultBox.innerHTML = (
          "<p><strong>Permintaan Anda tetap tersimpan sebagai leads di dashboard admin demo browser ini.</strong></p>" +
          "<p>Nomor WhatsApp perusahaan belum diisi pada menu Pengaturan sehingga pesan tidak diarahkan ke nomor contoh. Silakan isi nomor WhatsApp resmi melalui Dashboard Admin untuk mengaktifkan pengalihan otomatis.</p>"
        );
        resultBox.hidden = false;
      }
    });
  }

  function init() {
    renderClients();
    renderAboutLists();
    renderServices();
    renderWorkflow();
    renderGallery();
    renderCompanyInfo();
    bindStaticImageFallbacks();
    setupHeader();
    setupWaTriggers();
    setupContactForm();

    store.subscribe(function (state) {
      renderGallery(state);
      renderCompanyInfo(state);
    });

    window.addEventListener("storage", function (ev) {
      if (ev.key === cfg.storageKey) {
        var state = store.loadState();
        renderGallery(state);
        renderCompanyInfo(state);
        if (window.SBAAdmin && typeof window.SBAAdmin.refresh === "function") {
          window.SBAAdmin.refresh();
        }
      }
    });
  }

  window.SBASite = {
    refresh: function () {
      var state = store.loadState();
      renderGallery(state);
      renderCompanyInfo(state);
    },
    closeMobileMenu: closeMobileMenu
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
