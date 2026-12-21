(function () {
  var cfg = window.SBA_CONFIG;
  var store = window.SBAData;
  var activeTab = "summary";
  var confirmCallback = null;
  var lastFocusedEl = null;
  var feedbackTimer = null;

  var tabMeta = {
    summary: {
      title: "Ringkasan",
      sub: "Seluruh angka dihitung langsung dari data yang tersimpan di browser ini."
    },
    leads: {
      title: "Leads masuk",
      sub: "Cari, saring, ubah status, hubungi lewat WhatsApp, tambah, atau hapus leads."
    },
    projects: {
      title: "Galeri proyek",
      sub: "Perubahan item langsung tercermin pada bagian galeri website publik."
    },
    settings: {
      title: "Pengaturan kontak",
      sub: "Atur nomor WhatsApp, email, alamat, dan jam operasional perusahaan."
    },
    backup: {
      title: "Data & Cadangan",
      sub: "Unduh cadangan JSON, muat ulang berkas dengan validasi, atau reset data demo."
    }
  };

  function showFeedback(message, variant) {
    var box = document.getElementById("admin-feedback");
    if (!box) {
      return;
    }
    var cls = variant === "danger" ? "notice-danger" : (variant === "info" ? "notice-info" : "notice-success");
    box.className = "notice admin-feedback " + cls;
    box.textContent = message;
    box.hidden = false;
    if (feedbackTimer) {
      window.clearTimeout(feedbackTimer);
    }
    feedbackTimer = window.setTimeout(function () {
      box.hidden = true;
    }, 5000);
  }

  function openDialog(dialogId) {
    var dialog = document.getElementById(dialogId);
    if (!dialog) {
      return;
    }
    lastFocusedEl = document.activeElement;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialogId) {
    var dialog = document.getElementById(dialogId);
    if (!dialog) {
      return;
    }
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function askConfirm(title, message, acceptLabel, onConfirm) {
    document.getElementById("confirm-dialog-title").textContent = title;
    document.getElementById("confirm-dialog-message").textContent = message;
    document.getElementById("confirm-dialog-accept").textContent = acceptLabel || "Lanjutkan";
    confirmCallback = onConfirm;
    openDialog("confirm-dialog");
  }

  function showPublicView() {
    document.getElementById("public-shell").hidden = false;
    document.getElementById("admin-root").hidden = true;
    if (window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (window.SBASite && typeof window.SBASite.refresh === "function") {
      window.SBASite.refresh();
    }
  }

  function showAdminView() {
    if (window.SBASite && typeof window.SBASite.closeMobileMenu === "function") {
      window.SBASite.closeMobileMenu();
    }
    document.getElementById("public-shell").hidden = true;
    document.getElementById("admin-root").hidden = false;
    if (window.location.hash !== "#admin") {
      history.replaceState(null, "", "#admin");
    }
    var session = store.getSession();
    var loginView = document.getElementById("admin-login-view");
    var dashView = document.getElementById("admin-dashboard-view");

    if (session) {
      loginView.hidden = true;
      dashView.hidden = false;
      document.getElementById("admin-user-label").textContent = session.username;
      setActiveTab(activeTab);
      renderAll();
      var titleEl = document.getElementById("admin-page-title");
      if (titleEl) {
        titleEl.focus();
      }
    } else {
      dashView.hidden = true;
      loginView.hidden = false;
      document.getElementById("login-error").hidden = true;
      var heading = document.getElementById("admin-login-heading");
      if (heading) {
        heading.focus();
      }
    }
    window.scrollTo(0, 0);
  }

  function setActiveTab(tabKey) {
    if (!tabMeta[tabKey]) {
      tabKey = "summary";
    }
    activeTab = tabKey;

    document.querySelectorAll("[data-admin-tab]").forEach(function (btn) {
      var selected = btn.getAttribute("data-admin-tab") === tabKey;
      btn.setAttribute("aria-selected", String(selected));
    });

    Object.keys(tabMeta).forEach(function (key) {
      var panel = document.getElementById("panel-" + key);
      if (panel) {
        panel.hidden = key !== tabKey;
      }
    });

    document.getElementById("admin-page-title").textContent = tabMeta[tabKey].title;
    document.getElementById("admin-page-sub").textContent = tabMeta[tabKey].sub;
  }

  function renderSummary(state) {
    var totalLeads = state.leads.length;
    var newLeads = state.leads.filter(function (l) {
      return l.status === "Baru";
    }).length;
    var activeLeads = state.leads.filter(function (l) {
      return cfg.activeStatuses.indexOf(l.status) >= 0;
    }).length;
    var visibleProjects = state.projects.filter(function (p) {
      return p.visible !== false;
    }).length;

    var kpis = [
      { label: "Total leads", value: totalLeads, note: "Seluruh data tersimpan lokal" },
      { label: "Leads baru", value: newLeads, note: "Menunggu respons awal" },
      { label: "Sedang berjalan", value: activeLeads, note: "Dihubungi, survei, penawaran" },
      { label: "Proyek tampil", value: visibleProjects, note: "Dari " + state.projects.length + " item galeri" }
    ];

    var kpiGrid = document.getElementById("kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = kpis.map(function (k) {
        return (
          "<div class=\"kpi-card\">" +
          "<p class=\"kpi-label\">" + store.escapeHtml(k.label) + "</p>" +
          "<p class=\"kpi-value\">" + String(k.value) + "</p>" +
          "<p class=\"kpi-note\">" + store.escapeHtml(k.note) + "</p>" +
          "</div>"
        );
      }).join("");
    }

    var counts = cfg.leadStatuses.map(function (status) {
      return {
        status: status,
        count: state.leads.filter(function (l) {
          return l.status === status;
        }).length
      };
    });
    var maxCount = counts.reduce(function (m, item) {
      return Math.max(m, item.count);
    }, 1);

    var totalLabel = document.getElementById("chart-total-label");
    if (totalLabel) {
      totalLabel.textContent = "Total: " + String(totalLeads);
    }

    var chart = document.getElementById("leads-bar-chart");
    if (chart) {
      chart.innerHTML = counts.map(function (item) {
        var pct = item.count === 0 ? 0 : Math.max(6, Math.round((item.count / maxCount) * 100));
        var isAccent = item.status === "Baru";
        return (
          "<div class=\"bar-row\">" +
          "<span class=\"bar-label\">" + store.escapeHtml(item.status) + "</span>" +
          "<div class=\"bar-track\">" +
          "<div class=\"bar-fill" + (isAccent ? " is-accent" : "") + "\" style=\"width: " + pct + "%;\"></div>" +
          "</div>" +
          "<span class=\"bar-count\">" + String(item.count) + "</span>" +
          "</div>"
        );
      }).join("");
      var desc = counts.map(function (c) {
        return c.status + " " + c.count;
      }).join(", ");
      chart.setAttribute("aria-label", "Grafik batang jumlah leads per status: " + desc);
    }

    var recentList = document.getElementById("recent-leads-list");
    if (recentList) {
      var recent = state.leads.slice().sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }).slice(0, 5);

      if (recent.length === 0) {
        recentList.innerHTML = "<p class=\"meta-text\">Belum ada leads tercatat.</p>";
      } else {
        recentList.innerHTML = recent.map(function (lead) {
          var badgeCls = store.statusClassName(lead.status);
          return (
            "<div class=\"recent-item\">" +
            "<div>" +
            "<p class=\"recent-name\">" + store.escapeHtml(lead.name) + "</p>" +
            "<p class=\"recent-sub\">" + store.escapeHtml(lead.service) + " | " + store.escapeHtml(lead.location || "-") + "</p>" +
            "</div>" +
            "<span class=\"status-badge " + badgeCls + "\">" + store.escapeHtml(lead.status) + "</span>" +
            "</div>"
          );
        }).join("");
      }
    }
  }

  function leadChatUrl(lead) {
    var msg = "Halo " + lead.name + ", kami dari C.V. Semesta Bangun Abadi menindaklanjuti permintaan " + lead.service + (lead.location ? " di " + lead.location : "") + ".";
    return store.buildWhatsAppUrl(lead.phone, msg);
  }

  function renderLeads(state) {
    var searchEl = document.getElementById("lead-search");
    var filterEl = document.getElementById("lead-status-filter");
    var countEl = document.getElementById("leads-count-text");
    var container = document.getElementById("leads-container");
    if (!container) {
      return;
    }

    var query = searchEl ? searchEl.value.trim().toLowerCase() : "";
    var statusFilter = filterEl ? filterEl.value : "Semua";

    var filtered = state.leads.filter(function (lead) {
      var matchStatus = statusFilter === "Semua" || lead.status === statusFilter;
      if (!matchStatus) {
        return false;
      }
      if (!query) {
        return true;
      }
      var hay = [lead.name, lead.phone, lead.service, lead.location, lead.needs].join(" ").toLowerCase();
      return hay.indexOf(query) >= 0;
    });

    if (countEl) {
      countEl.textContent = "Menampilkan " + filtered.length + " dari " + state.leads.length + " leads.";
    }

    if (filtered.length === 0) {
      container.innerHTML = (
        "<div class=\"empty-state\">" +
        "<h3>Tidak ada leads yang sesuai</h3>" +
        "<p>Ubah kata kunci pencarian, ubah filter status, atau tambah leads manual.</p>" +
        "</div>"
      );
      return;
    }

    function optionsHtml(selected) {
      return cfg.leadStatuses.map(function (st) {
        return "<option value=\"" + store.escapeHtml(st) + "\"" + (st === selected ? " selected" : "") + ">" + store.escapeHtml(st) + "</option>";
      }).join("");
    }

    var rowsHtml = filtered.map(function (lead) {
      var chatHref = leadChatUrl(lead);
      var statusCls = store.statusClassName(lead.status);
      return (
        "<tr>" +
        "<td>" +
        "<div class=\"lead-name-cell\">" + store.escapeHtml(lead.name) + "</div>" +
        "<div class=\"lead-meta-line\">" + store.escapeHtml(store.formatPhoneDisplay(lead.phone) || "-") + (lead.isSample ? " (nomor contoh)" : "") + "</div>" +
        "<div class=\"lead-meta-line\">" + store.escapeHtml(store.formatDateTimeId(lead.createdAt)) + " | " + store.escapeHtml(lead.source) + "</div>" +
        "</td>" +
        "<td>" +
        "<div><strong>" + store.escapeHtml(lead.service) + "</strong></div>" +
        "<div class=\"lead-meta-line\">" + store.escapeHtml(lead.location || "-") + "</div>" +
        "<div class=\"lead-meta-line\">" + store.escapeHtml(lead.needs) + "</div>" +
        "</td>" +
        "<td>" +
        "<label class=\"sr-only\" for=\"tbl-st-" + store.escapeHtml(lead.id) + "\">Ubah status " + store.escapeHtml(lead.name) + "</label>" +
        "<select id=\"tbl-st-" + store.escapeHtml(lead.id) + "\" class=\"status-select\" data-lead-status=\"" + store.escapeHtml(lead.id) + "\">" + optionsHtml(lead.status) + "</select>" +
        "<div class=\"lead-meta-line\" style=\"margin-top:6px;\"><span class=\"status-badge " + statusCls + "\">" + store.escapeHtml(lead.status) + "</span></div>" +
        "</td>" +
        "<td>" +
        "<div class=\"lead-actions-cell\">" +
        (chatHref
          ? "<a href=\"" + store.escapeHtml(chatHref) + "\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"btn btn-wa btn-sm\">Chat WA</a>"
          : "") +
        "<button type=\"button\" class=\"btn btn-danger-outline btn-sm\" data-lead-delete=\"" + store.escapeHtml(lead.id) + "\">Hapus</button>" +
        "</div></td>" +
        "</tr>"
      );
    }).join("");

    var cardsHtml = filtered.map(function (lead) {
      var chatHref = leadChatUrl(lead);
      var statusCls = store.statusClassName(lead.status);
      return (
        "<article class=\"lead-mobile-card\">" +
        "<div class=\"lead-mobile-head\">" +
        "<div>" +
        "<p class=\"lead-name-cell\">" + store.escapeHtml(lead.name) + "</p>" +
        "<p class=\"lead-meta-line\">" + store.escapeHtml(store.formatPhoneDisplay(lead.phone) || "-") + (lead.isSample ? " (nomor contoh)" : "") + "</p>" +
        "</div>" +
        "<span class=\"status-badge " + statusCls + "\">" + store.escapeHtml(lead.status) + "</span>" +
        "</div>" +
        "<div class=\"lead-mobile-details\">" +
        "<p><strong>Pekerjaan:</strong> " + store.escapeHtml(lead.service) + "</p>" +
        "<p><strong>Lokasi:</strong> " + store.escapeHtml(lead.location || "-") + "</p>" +
        "<p><strong>Kebutuhan:</strong> " + store.escapeHtml(lead.needs) + "</p>" +
        "<p class=\"lead-meta-line\">" + store.escapeHtml(store.formatDateTimeId(lead.createdAt)) + " | " + store.escapeHtml(lead.source) + "</p>" +
        "</div>" +
        "<div class=\"lead-mobile-actions\">" +
        "<label class=\"sr-only\" for=\"mob-st-" + store.escapeHtml(lead.id) + "\">Ubah status " + store.escapeHtml(lead.name) + "</label>" +
        "<select id=\"mob-st-" + store.escapeHtml(lead.id) + "\" class=\"status-select\" data-lead-status=\"" + store.escapeHtml(lead.id) + "\">" + optionsHtml(lead.status) + "</select>" +
        "<div class=\"lead-mobile-btns\">" +
        (chatHref
          ? "<a href=\"" + store.escapeHtml(chatHref) + "\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"btn btn-wa btn-sm\">Chat WA</a>"
          : "") +
        "<button type=\"button\" class=\"btn btn-danger-outline btn-sm\" data-lead-delete=\"" + store.escapeHtml(lead.id) + "\">Hapus</button>" +
        "</div></div></article>"
      );
    }).join("");

    container.innerHTML = (
      "<div class=\"leads-table-wrap\">" +
      "<table class=\"leads-table\">" +
      "<thead><tr><th scope=\"col\">Calon klien</th><th scope=\"col\">Kebutuhan proyek</th><th scope=\"col\">Status</th><th scope=\"col\">Tindakan</th></tr></thead>" +
      "<tbody>" + rowsHtml + "</tbody></table></div>" +
      "<div class=\"leads-cards-mobile\">" + cardsHtml + "</div>"
    );

    container.querySelectorAll("[data-lead-status]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var id = sel.getAttribute("data-lead-status");
        var res = store.updateLeadStatus(id, sel.value);
        if (res.ok) {
          showFeedback("Status leads diperbarui menjadi " + sel.value + ".", "success");
          renderAll();
        } else {
          showFeedback(res.error || "Gagal memperbarui status.", "danger");
        }
      });
    });

    container.querySelectorAll("[data-lead-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-lead-delete");
        var target = store.loadState().leads.find(function (l) {
          return l.id === id;
        });
        if (!target) {
          return;
        }
        askConfirm(
          "Hapus leads",
          "Yakin ingin menghapus data leads atas nama " + target.name + "?",
          "Hapus",
          function () {
            var res = store.deleteLead(id);
            if (res.ok) {
              showFeedback("Leads berhasil dihapus.", "success");
              renderAll();
            } else {
              showFeedback(res.error || "Gagal menghapus leads.", "danger");
            }
          }
        );
      });
    });
  }

  function renderAdminProjects(state) {
    var grid = document.getElementById("admin-projects-grid");
    if (!grid) {
      return;
    }
    if (state.projects.length === 0) {
      grid.innerHTML = (
        "<div class=\"empty-state\">" +
        "<h3>Belum ada item galeri</h3>" +
        "<p>Tambahkan jenis pekerjaan baru agar tampil pada halaman website publik.</p>" +
        "</div>"
      );
      return;
    }

    grid.innerHTML = state.projects.map(function (proj) {
      var safeImg = store.sanitizeImageUrl(proj.image);
      var pos = store.safeImagePosition(proj.imagePosition);
      var visible = proj.visible !== false;
      return (
        "<article class=\"admin-project-card" + (visible ? "" : " is-hidden") + "\">" +
        "<div class=\"media-frame\">" +
        "<img src=\"" + store.escapeHtml(safeImg) + "\" width=\"1100\" height=\"825\" style=\"object-position: " + store.escapeHtml(pos) + ";\" alt=\"" + store.escapeHtml("Ilustrasi " + proj.title) + "\" loading=\"lazy\">" +
        "</div>" +
        "<div class=\"admin-project-body\">" +
        "<div class=\"project-meta-row\">" +
        "<span class=\"tag-cat\">" + store.escapeHtml(proj.category) + "</span>" +
        "<span class=\"visibility-pill " + (visible ? "is-shown" : "is-hidden") + "\">" + (visible ? "Tampil" : "Disembunyikan") + "</span>" +
        "</div>" +
        "<h3>" + store.escapeHtml(proj.title) + (proj.isSample ? " <span class=\"tag-sample\">Contoh</span>" : "") + "</h3>" +
        "<p class=\"project-desc\">" + store.escapeHtml(proj.description) + "</p>" +
        "<div class=\"admin-project-actions\">" +
        "<button type=\"button\" class=\"btn btn-outline btn-sm\" data-project-toggle=\"" + store.escapeHtml(proj.id) + "\" aria-pressed=\"" + String(visible) + "\">" + (visible ? "Sembunyikan" : "Tampilkan") + "</button>" +
        "<button type=\"button\" class=\"btn btn-secondary btn-sm\" data-project-edit=\"" + store.escapeHtml(proj.id) + "\">Edit</button>" +
        "<button type=\"button\" class=\"btn btn-danger-outline btn-sm\" data-project-delete=\"" + store.escapeHtml(proj.id) + "\">Hapus</button>" +
        "</div></div></article>"
      );
    }).join("");

    grid.querySelectorAll("[data-project-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-project-toggle");
        var res = store.toggleProjectVisibility(id);
        if (res.ok) {
          showFeedback("Status tampil proyek diperbarui dan langsung tercermin di website publik.", "success");
          renderAll();
        }
      });
    });

    grid.querySelectorAll("[data-project-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-project-edit");
        var proj = store.loadState().projects.find(function (p) {
          return p.id === id;
        });
        if (proj) {
          openProjectForm(proj);
        }
      });
    });

    grid.querySelectorAll("[data-project-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-project-delete");
        var proj = store.loadState().projects.find(function (p) {
          return p.id === id;
        });
        if (!proj) {
          return;
        }
        askConfirm(
          "Hapus proyek galeri",
          "Yakin ingin menghapus item galeri " + proj.title + "? Item ini juga akan hilang dari website publik.",
          "Hapus",
          function () {
            var res = store.deleteProject(id);
            if (res.ok) {
              showFeedback("Item galeri berhasil dihapus.", "success");
              renderAll();
            }
          }
        );
      });
    });
  }

  function renderSettings(state) {
    var s = state.settings;
    var waInput = document.getElementById("set-wa");
    var emailInput = document.getElementById("set-email");
    var addrInput = document.getElementById("set-address");
    var hoursInput = document.getElementById("set-hours");

    if (waInput && document.activeElement !== waInput) {
      waInput.value = s.whatsapp || "";
    }
    if (emailInput && document.activeElement !== emailInput) {
      emailInput.value = s.email || "";
    }
    if (addrInput && document.activeElement !== addrInput) {
      addrInput.value = s.address || "";
    }
    if (hoursInput && document.activeElement !== hoursInput) {
      hoursInput.value = s.hours || "";
    }

    var hasWa = store.isValidCompanyWa(s.whatsapp);
    var statusText = document.getElementById("wa-config-status");
    if (statusText) {
      statusText.textContent = hasWa
        ? "Tombol Konsultasi WhatsApp publik aktif dan mengarah ke " + store.formatPhoneDisplay(s.whatsapp) + "."
        : "Nomor WhatsApp perusahaan belum diisi. Tombol publik akan mengarahkan pengunjung ke formulir kontak dan menyimpan permintaan secara lokal.";
    }

    var preview = document.getElementById("settings-preview-list");
    if (preview) {
      var rows = [
        { k: "WhatsApp", v: hasWa ? store.formatPhoneDisplay(s.whatsapp) : "Belum diisi" },
        { k: "Email", v: s.email || "Belum diisi" },
        { k: "Alamat", v: s.address || "Belum diisi" },
        { k: "Jam operasional", v: s.hours || "Belum diisi" }
      ];
      preview.innerHTML = rows.map(function (r) {
        return (
          "<div class=\"settings-preview-row\">" +
          "<dt>" + store.escapeHtml(r.k) + "</dt>" +
          "<dd>" + store.escapeHtml(r.v) + "</dd>" +
          "</div>"
        );
      }).join("");
    }
  }

  function renderAll() {
    var state = store.loadState();
    renderSummary(state);
    renderLeads(state);
    renderAdminProjects(state);
    renderSettings(state);
  }

  function openProjectForm(proj) {
    var titleEl = document.getElementById("project-dialog-title");
    var errEl = document.getElementById("pj-error");
    errEl.hidden = true;
    errEl.textContent = "";

    document.getElementById("pj-id").value = proj ? proj.id : "";
    document.getElementById("pj-title").value = proj ? proj.title : "";
    document.getElementById("pj-category").value = proj ? proj.category : "Sipil";
    document.getElementById("pj-image").value = proj ? proj.image : "assets/img/sipil.webp";
    document.getElementById("pj-position").value = proj ? proj.imagePosition : "center center";
    document.getElementById("pj-visible").checked = proj ? proj.visible !== false : true;
    document.getElementById("pj-desc").value = proj ? proj.description : "";
    document.getElementById("pj-scope").value = proj ? (proj.scope || "") : "";
    document.getElementById("pj-preset").value = proj ? proj.image : "";

    titleEl.textContent = proj ? "Edit proyek galeri" : "Tambah proyek galeri";
    openDialog("project-dialog");
  }

  function populateSelectControls() {
    var filterSel = document.getElementById("lead-status-filter");
    if (filterSel) {
      filterSel.innerHTML = ["Semua"].concat(cfg.leadStatuses).map(function (st) {
        return "<option value=\"" + store.escapeHtml(st) + "\">" + store.escapeHtml(st === "Semua" ? "Semua status" : st) + "</option>";
      }).join("");
    }
    var modalStatus = document.getElementById("ld-status");
    if (modalStatus) {
      modalStatus.innerHTML = cfg.leadStatuses.map(function (st) {
        return "<option value=\"" + store.escapeHtml(st) + "\">" + store.escapeHtml(st) + "</option>";
      }).join("");
    }
    var presetSel = document.getElementById("pj-preset");
    if (presetSel) {
      presetSel.innerHTML = "<option value=\"\">Pilih ilustrasi preset</option>" + cfg.illustrationPresets.map(function (p) {
        return "<option value=\"" + store.escapeHtml(p.path) + "\">" + store.escapeHtml(p.label) + "</option>";
      }).join("");
    }
  }

  function setupAuth() {
    var form = document.getElementById("admin-login-form");
    var userInput = document.getElementById("login-username");
    var passInput = document.getElementById("login-password");
    var errBox = document.getElementById("login-error");
    var toggleBtn = document.getElementById("password-toggle");

    if (toggleBtn && passInput) {
      toggleBtn.addEventListener("click", function () {
        var showing = passInput.getAttribute("type") === "text";
        passInput.setAttribute("type", showing ? "password" : "text");
        toggleBtn.setAttribute("aria-pressed", String(!showing));
        toggleBtn.textContent = showing ? "Lihat" : "Tutup";
      });
    }

    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var u = userInput.value.trim();
        var p = passInput.value;

        if (!u || !p) {
          errBox.textContent = "Username dan password wajib diisi.";
          errBox.hidden = false;
          return;
        }

        store.sha256Hex(p).then(function (digest) {
          var validUser = u === cfg.adminAuth.username;
          var validPass = digest === cfg.adminAuth.passwordSha256;

          if (!validUser || !validPass) {
            errBox.textContent = "Username atau password tidak sesuai.";
            errBox.hidden = false;
            passInput.value = "";
            passInput.focus();
            return;
          }

          errBox.hidden = true;
          passInput.value = "";
          passInput.setAttribute("type", "password");
          toggleBtn.setAttribute("aria-pressed", "false");
          toggleBtn.textContent = "Lihat";
          store.setSession(u);
          showAdminView();
        });
      });
    }

    function handleLogout() {
      store.clearSession();
      showAdminView();
    }

    var logoutBtn = document.getElementById("admin-logout-btn");
    var logoutTop = document.getElementById("admin-logout-btn-top");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", handleLogout);
    }
    if (logoutTop) {
      logoutTop.addEventListener("click", handleLogout);
    }
  }

  function setupDashboardEvents() {
    document.querySelectorAll("[data-open-admin]").forEach(function (btn) {
      btn.addEventListener("click", showAdminView);
    });

    document.querySelectorAll("[data-close-admin]").forEach(function (btn) {
      btn.addEventListener("click", showPublicView);
    });

    document.querySelectorAll("[data-admin-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActiveTab(btn.getAttribute("data-admin-tab"));
        renderAll();
      });
    });

    var jumpLeads = document.getElementById("jump-to-leads");
    if (jumpLeads) {
      jumpLeads.addEventListener("click", function () {
        setActiveTab("leads");
        renderLeads(store.loadState());
      });
    }

    var searchInput = document.getElementById("lead-search");
    var filterSel = document.getElementById("lead-status-filter");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        renderLeads(store.loadState());
      });
    }
    if (filterSel) {
      filterSel.addEventListener("change", function () {
        renderLeads(store.loadState());
      });
    }

    var addLeadBtn = document.getElementById("add-lead-btn");
    if (addLeadBtn) {
      addLeadBtn.addEventListener("click", function () {
        document.getElementById("lead-form").reset();
        document.getElementById("ld-error").hidden = true;
        openDialog("lead-dialog");
      });
    }

    var leadForm = document.getElementById("lead-form");
    if (leadForm) {
      leadForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var name = document.getElementById("ld-name").value.trim();
        var phone = document.getElementById("ld-phone").value.trim();
        var service = document.getElementById("ld-service").value;
        var status = document.getElementById("ld-status").value;
        var location = document.getElementById("ld-location").value.trim();
        var needs = document.getElementById("ld-needs").value.trim();
        var err = document.getElementById("ld-error");

        if (name.length < 2 || !store.isValidLeadPhone(phone) || location.length < 2 || needs.length < 5) {
          err.textContent = "Lengkapi nama, nomor WhatsApp valid, lokasi proyek, dan kebutuhan.";
          err.hidden = false;
          return;
        }
        err.hidden = true;
        var res = store.addLead({
          name: name,
          phone: phone,
          service: service,
          status: status,
          location: location,
          needs: needs,
          source: "Input manual"
        });
        if (res.ok) {
          closeDialog("lead-dialog");
          showFeedback("Leads baru berhasil ditambahkan.", "success");
          renderAll();
        } else {
          err.textContent = res.error || "Gagal menyimpan leads.";
          err.hidden = false;
        }
      });
    }

    var addProjectBtn = document.getElementById("add-project-btn");
    if (addProjectBtn) {
      addProjectBtn.addEventListener("click", function () {
        openProjectForm(null);
      });
    }

    var presetSel = document.getElementById("pj-preset");
    if (presetSel) {
      presetSel.addEventListener("change", function () {
        if (presetSel.value) {
          document.getElementById("pj-image").value = presetSel.value;
        }
      });
    }

    var projectForm = document.getElementById("project-form");
    if (projectForm) {
      projectForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var id = document.getElementById("pj-id").value.trim();
        var title = document.getElementById("pj-title").value.trim();
        var category = document.getElementById("pj-category").value;
        var image = document.getElementById("pj-image").value.trim();
        var imagePosition = document.getElementById("pj-position").value;
        var visible = document.getElementById("pj-visible").checked;
        var description = document.getElementById("pj-desc").value.trim();
        var scope = document.getElementById("pj-scope").value.trim();
        var err = document.getElementById("pj-error");

        if (title.length < 2 || description.length < 10) {
          err.textContent = "Judul minimal 2 karakter dan deskripsi minimal 10 karakter.";
          err.hidden = false;
          return;
        }
        err.hidden = true;
        var existing = id ? store.loadState().projects.find(function (p) { return p.id === id; }) : null;
        var res = store.saveProject({
          id: id || undefined,
          title: title,
          category: category,
          image: image,
          imagePosition: imagePosition,
          visible: visible,
          description: description,
          scope: scope,
          isSample: existing ? existing.isSample : false
        });
        if (res.ok) {
          closeDialog("project-dialog");
          showFeedback(id ? "Proyek galeri diperbarui." : "Proyek galeri ditambahkan.", "success");
          renderAll();
        } else {
          err.textContent = res.error || "Gagal menyimpan proyek.";
          err.hidden = false;
        }
      });
    }

    var settingsForm = document.getElementById("settings-form");
    if (settingsForm) {
      settingsForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var waRaw = document.getElementById("set-wa").value.trim();
        var emailVal = document.getElementById("set-email").value.trim();
        var addressVal = document.getElementById("set-address").value.trim();
        var hoursVal = document.getElementById("set-hours").value.trim();
        var waErr = document.getElementById("set-wa-err");
        var emailErr = document.getElementById("set-email-err");
        var cleanWa = waRaw.replace(/\D/g, "");

        if (waRaw && !store.isValidCompanyWa(cleanWa)) {
          waErr.textContent = "Gunakan format angka internasional 628 diikuti 7 sampai 13 digit (contoh 6281234567890).";
          waErr.hidden = false;
          document.getElementById("set-wa").focus();
          return;
        }
        waErr.hidden = true;

        if (emailVal && !store.isValidEmail(emailVal)) {
          emailErr.textContent = "Format email belum valid.";
          emailErr.hidden = false;
          document.getElementById("set-email").focus();
          return;
        }
        emailErr.hidden = true;

        var res = store.saveSettings({
          whatsapp: cleanWa,
          email: emailVal,
          address: addressVal,
          hours: hoursVal
        });
        if (res.ok) {
          showFeedback("Pengaturan kontak disimpan dan langsung diterapkan pada website publik.", "success");
          renderAll();
        } else {
          showFeedback(res.error || "Gagal menyimpan pengaturan.", "danger");
        }
      });
    }

    var clearBtn = document.getElementById("clear-settings-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        askConfirm(
          "Kosongkan kontak perusahaan",
          "Nomor WhatsApp, email, alamat, dan jam operasional akan dikosongkan kembali pada website publik.",
          "Kosongkan",
          function () {
            store.saveSettings({ whatsapp: "", email: "", address: "", hours: "" });
            document.getElementById("set-wa").value = "";
            document.getElementById("set-email").value = "";
            document.getElementById("set-address").value = "";
            document.getElementById("set-hours").value = "";
            showFeedback("Data kontak dikosongkan.", "info");
            renderAll();
          }
        );
      });
    }

    var exportBtn = document.getElementById("export-json-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var payload = JSON.stringify(store.exportPayload(), null, 2);
        var blob = new Blob([payload], { type: "application/json;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        var dateStr = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = "semesta-bangun-abadi-data-" + dateStr + ".json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showFeedback("Berkas cadangan JSON berhasil diunduh.", "success");
      });
    }

    var importInput = document.getElementById("import-json-input");
    var importMsg = document.getElementById("import-status-msg");
    if (importInput) {
      importInput.addEventListener("change", function () {
        var file = importInput.files && importInput.files[0];
        if (!file) {
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || ""));
            var check = store.validateImportPayload(parsed);
            if (!check.valid) {
              importMsg.className = "field-error";
              importMsg.textContent = "Import ditolak: " + check.error;
              importMsg.hidden = false;
              importInput.value = "";
              return;
            }
            var res = store.saveState(check.data);
            if (res.ok) {
              importMsg.className = "meta-text";
              importMsg.textContent = "Berhasil mengimpor " + check.summary.projects + " proyek dan " + check.summary.leads + " leads.";
              importMsg.hidden = false;
              showFeedback("Data JSON berhasil divalidasi dan diimpor.", "success");
              renderAll();
            } else {
              importMsg.className = "field-error";
              importMsg.textContent = res.error || "Gagal menyimpan hasil import.";
              importMsg.hidden = false;
            }
          } catch (err) {
            importMsg.className = "field-error";
            importMsg.textContent = "Format berkas bukan JSON yang valid.";
            importMsg.hidden = false;
          }
          importInput.value = "";
        };
        reader.readAsText(file, "utf-8");
      });
    }

    var resetBtn = document.getElementById("reset-demo-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        askConfirm(
          "Reset data demo",
          "Seluruh perubahan leads, galeri proyek, dan pengaturan kontak pada browser ini akan diganti dengan data contoh awal.",
          "Reset data",
          function () {
            store.resetDemoData();
            showFeedback("Seluruh data demo dikembalikan ke kondisi awal.", "info");
            renderAll();
          }
        );
      });
    }

    document.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeDialog(btn.getAttribute("data-close-dialog"));
      });
    });

    var acceptBtn = document.getElementById("confirm-dialog-accept");
    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        var fn = confirmCallback;
        confirmCallback = null;
        closeDialog("confirm-dialog");
        if (typeof fn === "function") {
          fn();
        }
      });
    }

    ["lead-dialog", "project-dialog", "confirm-dialog"].forEach(function (id) {
      var dlg = document.getElementById(id);
      if (dlg) {
        dlg.addEventListener("click", function (ev) {
          if (ev.target === dlg) {
            closeDialog(id);
          }
        });
      }
    });

    window.addEventListener("hashchange", function () {
      if (window.location.hash === "#admin") {
        showAdminView();
      } else {
        showPublicView();
      }
    });
  }

  function init() {
    populateSelectControls();
    setupAuth();
    setupDashboardEvents();
    if (window.location.hash === "#admin") {
      showAdminView();
    }
  }

  window.SBAAdmin = {
    refresh: function () {
      if (store.getSession()) {
        renderAll();
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
