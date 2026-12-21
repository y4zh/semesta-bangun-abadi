(function (global) {
  'use strict';

  const CONFIG = global.SBA.CONFIG;
  const Data = global.SBA.Data;
  let activeTab = 'overview';
  let leadSearchQuery = '';
  let leadStatusFilter = 'Semua';
  let pendingConfirmAction = null;

  function isAuthenticated() {
    try {
      return global.sessionStorage.getItem(CONFIG.sessionKey) === 'authenticated';
    } catch (err) {
      return false;
    }
  }

  function setAuthenticated(status) {
    try {
      if (status) {
        global.sessionStorage.setItem(CONFIG.sessionKey, 'authenticated');
      } else {
        global.sessionStorage.removeItem(CONFIG.sessionKey);
      }
    } catch (err) {
      return;
    }
  }

  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  }

  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  function askConfirmation(title, message, onConfirm) {
    const titleEl = document.getElementById('confirm-dialog-title');
    const msgEl = document.getElementById('confirm-dialog-message');
    if (titleEl) {
      titleEl.textContent = title;
    }
    if (msgEl) {
      msgEl.textContent = message;
    }
    pendingConfirmAction = onConfirm;
    openDialog('confirm-dialog');
  }

  function showFeedback(el, type, text) {
    if (!el) {
      return;
    }
    el.className = 'form-feedback is-' + type;
    el.textContent = text;
    el.hidden = false;
  }

  function hideFeedback(el) {
    if (el) {
      el.hidden = true;
      el.textContent = '';
    }
  }

  function setActiveAdminTab(tabName) {
    activeTab = tabName;
    const buttons = Array.from(document.querySelectorAll('[data-admin-tab]'));
    const panels = Array.from(document.querySelectorAll('.admin-panel'));

    buttons.forEach(function (btn) {
      const isSelected = btn.getAttribute('data-admin-tab') === tabName;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== ('panel-' + tabName);
    });
  }

  function syncRouteView() {
    const publicShell = document.getElementById('public-shell');
    const adminShell = document.getElementById('admin-shell');
    if (!publicShell || !adminShell) {
      return;
    }

    const isAdminRoute = global.location.hash === '#/admin';

    if (isAdminRoute && isAuthenticated()) {
      publicShell.hidden = true;
      adminShell.hidden = false;
      renderAdminDashboard();
      global.scrollTo(0, 0);
      return;
    }

    if (isAdminRoute && !isAuthenticated()) {
      publicShell.hidden = false;
      adminShell.hidden = true;
      openDialog('login-dialog');
      return;
    }

    publicShell.hidden = false;
    adminShell.hidden = true;
  }

  function statusClassSuffix(status) {
    return String(status || 'baru').toLowerCase();
  }

  function createStatusBadge(status) {
    const badge = document.createElement('span');
    badge.className = 'status-badge status-text-' + statusClassSuffix(status);
    const dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = status;
    badge.appendChild(dot);
    badge.appendChild(text);
    return badge;
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return '-';
    }
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function renderOverview(state) {
    const totalLeads = state.leads.length;
    const newLeads = state.leads.filter(function (item) {
      return item.status === 'Baru';
    }).length;
    const activeLeads = state.leads.filter(function (item) {
      return CONFIG.activeStatuses.indexOf(item.status) !== -1;
    }).length;
    const visibleGallery = state.gallery.filter(function (item) {
      return item.visible;
    }).length;

    const elTotal = document.getElementById('metric-total-leads');
    const elNew = document.getElementById('metric-new-leads');
    const elActive = document.getElementById('metric-active-leads');
    const elGallery = document.getElementById('metric-visible-gallery');

    if (elTotal) elTotal.textContent = String(totalLeads);
    if (elNew) elNew.textContent = String(newLeads);
    if (elActive) elActive.textContent = String(activeLeads);
    if (elGallery) elGallery.textContent = String(visibleGallery);

    const chartEl = document.getElementById('status-bar-chart');
    if (chartEl) {
      chartEl.textContent = '';
      const maxCount = Math.max(
        1,
        ...CONFIG.allowedStatuses.map(function (st) {
          return state.leads.filter(function (item) {
            return item.status === st;
          }).length;
        })
      );

      CONFIG.allowedStatuses.forEach(function (st) {
        const count = state.leads.filter(function (item) {
          return item.status === st;
        }).length;
        const percent = Math.round((count / maxCount) * 100);

        const row = document.createElement('div');
        row.className = 'bar-row';

        const label = document.createElement('span');
        label.className = 'bar-label';
        label.textContent = st;

        const track = document.createElement('div');
        track.className = 'bar-track';

        const fill = document.createElement('div');
        fill.className = 'bar-fill status-' + statusClassSuffix(st);
        fill.style.width = (count > 0 ? Math.max(percent, 6) : 0) + '%';
        track.appendChild(fill);

        const countEl = document.createElement('span');
        countEl.className = 'bar-count';
        countEl.textContent = String(count);

        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(countEl);
        chartEl.appendChild(row);
      });
    }

    const recentEl = document.getElementById('recent-leads-list');
    if (recentEl) {
      recentEl.textContent = '';
      const latest = state.leads.slice(0, 5);
      if (latest.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'card-desc';
        empty.textContent = 'Belum ada leads tercatat.';
        recentEl.appendChild(empty);
        return;
      }

      latest.forEach(function (lead) {
        const item = document.createElement('div');
        item.className = 'recent-item';

        const left = document.createElement('div');
        const name = document.createElement('div');
        name.className = 'recent-name';
        name.textContent = lead.name;

        const meta = document.createElement('div');
        meta.className = 'recent-meta';
        meta.textContent = lead.service + ' | ' + lead.location + ' | ' + formatDate(lead.createdAt);

        left.appendChild(name);
        left.appendChild(meta);

        item.appendChild(left);
        item.appendChild(createStatusBadge(lead.status));
        recentEl.appendChild(item);
      });
    }
  }

  function renderLeadsTable(state) {
    const tbody = document.getElementById('leads-table-body');
    const emptyEl = document.getElementById('leads-empty-state');
    if (!tbody || !emptyEl) {
      return;
    }

    const query = leadSearchQuery.toLowerCase();
    const filtered = state.leads.filter(function (lead) {
      if (leadStatusFilter !== 'Semua' && lead.status !== leadStatusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [lead.name, lead.phone, lead.service, lead.location, lead.notes]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    tbody.textContent = '';
    emptyEl.hidden = filtered.length > 0;

    filtered.forEach(function (lead) {
      const tr = document.createElement('tr');

      const tdClient = document.createElement('td');
      const clientName = document.createElement('div');
      clientName.className = 'cell-primary';
      clientName.textContent = lead.name;
      const clientPhone = document.createElement('div');
      clientPhone.className = 'cell-secondary';
      clientPhone.textContent = lead.phone ? ('+' + lead.phone) : 'Nomor tidak tersedia';
      const clientDate = document.createElement('div');
      clientDate.className = 'cell-secondary';
      clientDate.textContent = formatDate(lead.createdAt);
      tdClient.appendChild(clientName);
      tdClient.appendChild(clientPhone);
      tdClient.appendChild(clientDate);

      const tdScope = document.createElement('td');
      const serviceEl = document.createElement('div');
      serviceEl.className = 'cell-primary';
      serviceEl.textContent = lead.service;
      const locEl = document.createElement('div');
      locEl.className = 'cell-secondary';
      locEl.textContent = lead.location;
      tdScope.appendChild(serviceEl);
      tdScope.appendChild(locEl);

      const tdNotes = document.createElement('td');
      const notesEl = document.createElement('div');
      notesEl.className = 'cell-notes';
      notesEl.textContent = lead.notes || '-';
      tdNotes.appendChild(notesEl);

      const tdStatus = document.createElement('td');
      const select = document.createElement('select');
      select.className = 'status-select';
      select.setAttribute('aria-label', 'Ubah status untuk ' + lead.name);
      CONFIG.allowedStatuses.forEach(function (st) {
        const option = document.createElement('option');
        option.value = st;
        option.textContent = st;
        if (st === lead.status) {
          option.selected = true;
        }
        select.appendChild(option);
      });
      select.addEventListener('change', function () {
        Data.updateLeadStatus(lead.id, select.value);
        Data.showToast('Status lead diperbarui menjadi ' + select.value + '.');
      });
      tdStatus.appendChild(select);

      const tdActions = document.createElement('td');
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'table-actions';

      const waUrl = Data.buildWhatsAppUrl(
        lead.phone,
        'Halo ' + lead.name + ', kami dari C.V. Semesta Bangun Abadi menindaklanjuti permintaan konsultasi ' + lead.service + ' di ' + lead.location + '.'
      );
      if (waUrl) {
        const waBtn = document.createElement('a');
        waBtn.className = 'btn btn-wa btn-sm';
        waBtn.href = waUrl;
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
        waBtn.textContent = 'Chat WhatsApp';
        actionsWrap.appendChild(waBtn);
      }

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-danger-outline btn-sm';
      deleteBtn.textContent = 'Hapus';
      deleteBtn.addEventListener('click', function () {
        askConfirmation(
          'Hapus data lead',
          'Hapus permintaan konsultasi dari "' + lead.name + '" dari daftar leads lokal?',
          function () {
            Data.deleteLead(lead.id);
            Data.showToast('Data lead berhasil dihapus.');
          }
        );
      });
      actionsWrap.appendChild(deleteBtn);

      tdActions.appendChild(actionsWrap);

      tr.appendChild(tdClient);
      tr.appendChild(tdScope);
      tr.appendChild(tdNotes);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    });
  }

  function renderAdminGallery(state) {
    const container = document.getElementById('admin-gallery-list');
    if (!container) {
      return;
    }

    container.textContent = '';

    if (state.gallery.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const p = document.createElement('p');
      p.textContent = 'Belum ada item galeri. Tambahkan item baru untuk ditampilkan di halaman publik.';
      empty.appendChild(p);
      container.appendChild(empty);
      return;
    }

    state.gallery.forEach(function (item) {
      const card = document.createElement('article');
      card.className = 'admin-gallery-card' + (item.visible ? '' : ' is-hidden-item');

      const frame = document.createElement('div');
      frame.className = 'media-frame' + (item.cropClass ? ' ' + item.cropClass : '');
      frame.setAttribute('data-fallback-label', 'Ilustrasi ' + item.category);

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = 'Ilustrasi ' + item.title;
      img.width = 1100;
      img.height = 825;
      img.loading = 'lazy';
      img.addEventListener('error', function () {
        frame.classList.add('is-fallback');
      });
      frame.appendChild(img);

      const body = document.createElement('div');
      body.className = 'admin-gallery-body';

      const meta = document.createElement('div');
      meta.className = 'gallery-meta';
      const cat = document.createElement('span');
      cat.textContent = item.category;
      const vis = document.createElement('span');
      vis.className = 'gallery-illustration-tag';
      vis.textContent = item.visible ? 'Tampil di publik' : 'Disembunyikan';
      meta.appendChild(cat);
      meta.appendChild(vis);

      const title = document.createElement('h3');
      title.textContent = item.title;

      const summary = document.createElement('p');
      summary.className = 'card-desc';
      summary.textContent = item.summary;

      const actions = document.createElement('div');
      actions.className = 'admin-gallery-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-sm';
      toggleBtn.setAttribute('aria-pressed', item.visible ? 'true' : 'false');
      toggleBtn.textContent = item.visible ? 'Sembunyikan' : 'Tampilkan';
      toggleBtn.addEventListener('click', function () {
        Data.toggleGalleryVisibility(item.id);
        Data.showToast(item.visible ? 'Item disembunyikan dari publik.' : 'Item ditampilkan di halaman publik.');
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', function () {
        openGalleryEditor(item);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-danger-outline btn-sm';
      deleteBtn.textContent = 'Hapus';
      deleteBtn.addEventListener('click', function () {
        askConfirmation(
          'Hapus item galeri',
          'Hapus "' + item.title + '" dari galeri jenis pekerjaan?',
          function () {
            Data.deleteGalleryItem(item.id);
            Data.showToast('Item galeri berhasil dihapus.');
          }
        );
      });

      actions.appendChild(toggleBtn);
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(summary);
      body.appendChild(actions);

      card.appendChild(frame);
      card.appendChild(body);
      container.appendChild(card);
    });
  }

  function renderSettingsForm(state) {
    const waInput = document.getElementById('setting-whatsapp');
    const emailInput = document.getElementById('setting-email');
    const addrInput = document.getElementById('setting-address');
    const hoursInput = document.getElementById('setting-hours');

    if (waInput) waInput.value = state.settings.whatsapp || '';
    if (emailInput) emailInput.value = state.settings.email || '';
    if (addrInput) addrInput.value = state.settings.address || '';
    if (hoursInput) hoursInput.value = state.settings.hours || '';
  }

  function renderAdminDashboard() {
    if (!isAuthenticated()) {
      return;
    }
    const state = Data.loadData();
    renderOverview(state);
    renderLeadsTable(state);
    renderAdminGallery(state);
    renderSettingsForm(state);
  }

  function openGalleryEditor(item) {
    const titleEl = document.getElementById('gallery-dialog-title');
    const idInput = document.getElementById('gallery-item-id');
    const titleInput = document.getElementById('gallery-item-title');
    const catSelect = document.getElementById('gallery-item-category');
    const imgSelect = document.getElementById('gallery-item-image');
    const summaryInput = document.getElementById('gallery-item-summary');
    const visibleCheck = document.getElementById('gallery-item-visible');
    const feedback = document.getElementById('admin-gallery-feedback');

    hideFeedback(feedback);

    if (item) {
      titleEl.textContent = 'Edit item galeri';
      idInput.value = item.id;
      titleInput.value = item.title;
      catSelect.value = item.category;
      imgSelect.value = CONFIG.allowedLocalImages.indexOf(item.image) !== -1
        ? item.image
        : CONFIG.allowedLocalImages[1];
      summaryInput.value = item.summary;
      visibleCheck.checked = Boolean(item.visible);
    } else {
      titleEl.textContent = 'Tambah item galeri';
      idInput.value = '';
      titleInput.value = '';
      catSelect.value = 'Sipil';
      imgSelect.value = 'assets/img/layanan-sipil.webp';
      summaryInput.value = '';
      visibleCheck.checked = true;
    }

    openDialog('gallery-dialog');
  }

  function setupAuthHandlers() {
    const openLoginBtn = document.getElementById('open-login-btn');
    const mobileLoginBtn = document.getElementById('mobile-login-btn');
    const loginForm = document.getElementById('login-form');
    const loginFeedback = document.getElementById('login-feedback');
    const logoutBtn = document.getElementById('admin-logout-btn');

    function handleOpenAdminEntry() {
      if (isAuthenticated()) {
        global.location.hash = '#/admin';
        return;
      }
      hideFeedback(loginFeedback);
      if (loginForm) {
        loginForm.reset();
      }
      openDialog('login-dialog');
    }

    if (openLoginBtn) {
      openLoginBtn.addEventListener('click', handleOpenAdminEntry);
    }
    if (mobileLoginBtn) {
      mobileLoginBtn.addEventListener('click', handleOpenAdminEntry);
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        const formData = new FormData(loginForm);
        const username = String(formData.get('username') || '').trim();
        const password = String(formData.get('password') || '');

        if (!username || !password) {
          showFeedback(loginFeedback, 'error', 'Nama pengguna dan kata sandi wajib diisi.');
          return;
        }

        const userHash = await global.SBA.sha256Hex(username);
        const passHash = await global.SBA.sha256Hex(password);

        if (userHash === CONFIG.auth.usernameHash && passHash === CONFIG.auth.passwordHash) {
          setAuthenticated(true);
          loginForm.reset();
          hideFeedback(loginFeedback);
          closeDialog('login-dialog');
          global.location.hash = '#/admin';
          syncRouteView();
          Data.showToast('Berhasil masuk ke Dashboard Admin Demo.');
        } else {
          showFeedback(loginFeedback, 'error', 'Nama pengguna atau kata sandi tidak sesuai.');
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        setAuthenticated(false);
        global.location.hash = '#/';
        syncRouteView();
        Data.showToast('Sesi admin telah diakhiri.');
      });
    }
  }

  function setupAdminInteractions() {
    const closeButtons = Array.from(document.querySelectorAll('[data-close-dialog]'));
    closeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-close-dialog');
        closeDialog(id);
        if (id === 'login-dialog' && global.location.hash === '#/admin' && !isAuthenticated()) {
          global.location.hash = '#/';
        }
      });
    });

    const loginDialog = document.getElementById('login-dialog');
    if (loginDialog) {
      loginDialog.addEventListener('cancel', function () {
        if (global.location.hash === '#/admin' && !isAuthenticated()) {
          global.location.hash = '#/';
        }
      });
    }

    const confirmCancel = document.getElementById('confirm-cancel-btn');
    const confirmAccept = document.getElementById('confirm-accept-btn');
    if (confirmCancel) {
      confirmCancel.addEventListener('click', function () {
        pendingConfirmAction = null;
        closeDialog('confirm-dialog');
      });
    }
    if (confirmAccept) {
      confirmAccept.addEventListener('click', function () {
        const action = pendingConfirmAction;
        pendingConfirmAction = null;
        closeDialog('confirm-dialog');
        if (typeof action === 'function') {
          action();
        }
      });
    }

    const navButtons = Array.from(document.querySelectorAll('[data-admin-tab]'));
    navButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveAdminTab(btn.getAttribute('data-admin-tab'));
      });
    });

    const gotoLeadsBtn = document.getElementById('goto-leads-btn');
    if (gotoLeadsBtn) {
      gotoLeadsBtn.addEventListener('click', function () {
        setActiveAdminTab('leads');
      });
    }

    const searchInput = document.getElementById('leads-search');
    const statusFilter = document.getElementById('leads-status-filter');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        leadSearchQuery = searchInput.value.trim();
        renderLeadsTable(Data.loadData());
      });
    }
    if (statusFilter) {
      statusFilter.addEventListener('change', function () {
        leadStatusFilter = statusFilter.value;
        renderLeadsTable(Data.loadData());
      });
    }

    const addLeadBtn = document.getElementById('open-add-lead-btn');
    const leadForm = document.getElementById('admin-lead-form');
    const leadFeedback = document.getElementById('admin-lead-feedback');
    if (addLeadBtn) {
      addLeadBtn.addEventListener('click', function () {
        hideFeedback(leadFeedback);
        if (leadForm) {
          leadForm.reset();
        }
        openDialog('lead-dialog');
      });
    }

    if (leadForm) {
      leadForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const formData = new FormData(leadForm);
        const name = String(formData.get('name') || '').trim();
        const phone = String(formData.get('phone') || '').trim();
        const service = String(formData.get('service') || '').trim();
        const status = String(formData.get('status') || 'Baru').trim();
        const location = String(formData.get('location') || '').trim();
        const notes = String(formData.get('notes') || '').trim();

        if (!name || !phone || !service || !location || !notes) {
          showFeedback(leadFeedback, 'error', 'Lengkapi seluruh data lead terlebih dahulu.');
          return;
        }
        if (!Data.isValidClientPhone(phone)) {
          showFeedback(leadFeedback, 'error', 'Nomor WhatsApp harus diawali 08 atau 628 (10 hingga 15 digit).');
          return;
        }

        const result = Data.addLead({
          name: name,
          phone: phone,
          service: service,
          status: status,
          location: location,
          notes: notes
        });

        if (!result.ok) {
          showFeedback(leadFeedback, 'error', result.error || 'Gagal menyimpan lead.');
          return;
        }

        leadForm.reset();
        closeDialog('lead-dialog');
        Data.showToast('Lead manual berhasil ditambahkan.');
      });
    }

    const addGalleryBtn = document.getElementById('open-add-gallery-btn');
    const galleryForm = document.getElementById('admin-gallery-form');
    const galleryFeedback = document.getElementById('admin-gallery-feedback');
    if (addGalleryBtn) {
      addGalleryBtn.addEventListener('click', function () {
        openGalleryEditor(null);
      });
    }

    if (galleryForm) {
      galleryForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const formData = new FormData(galleryForm);
        const id = String(formData.get('id') || '').trim();
        const title = String(formData.get('title') || '').trim();
        const category = String(formData.get('category') || '').trim();
        const image = String(formData.get('image') || '').trim();
        const summary = String(formData.get('summary') || '').trim();
        const visible = document.getElementById('gallery-item-visible').checked;

        if (!title || !summary) {
          showFeedback(galleryFeedback, 'error', 'Judul dan ringkasan lingkup pekerjaan wajib diisi.');
          return;
        }

        const result = Data.upsertGalleryItem({
          id: id,
          title: title,
          category: category,
          image: image,
          summary: summary,
          visible: visible
        });

        if (!result.ok) {
          showFeedback(galleryFeedback, 'error', result.error || 'Gagal menyimpan item galeri.');
          return;
        }

        closeDialog('gallery-dialog');
        Data.showToast(id ? 'Item galeri berhasil diperbarui.' : 'Item galeri baru berhasil ditambahkan.');
      });
    }

    const settingsForm = document.getElementById('settings-form');
    const settingsFeedback = document.getElementById('settings-feedback');
    if (settingsForm) {
      settingsForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const formData = new FormData(settingsForm);
        const whatsapp = String(formData.get('whatsapp') || '').trim().replace(/\D/g, '');
        const email = String(formData.get('email') || '').trim();
        const address = String(formData.get('address') || '').trim();
        const hours = String(formData.get('hours') || '').trim();

        if (!Data.isValidCompanyWhatsApp(whatsapp)) {
          showFeedback(settingsFeedback, 'error', 'Format nomor WhatsApp harus kosong atau diawali 628 dengan total 10 hingga 15 digit.');
          return;
        }

        if (!Data.isValidEmail(email)) {
          showFeedback(settingsFeedback, 'error', 'Format alamat email tidak valid.');
          return;
        }

        const result = Data.updateSettings({
          whatsapp: whatsapp,
          email: email,
          address: address,
          hours: hours
        });

        if (!result.ok) {
          showFeedback(settingsFeedback, 'error', result.error || 'Gagal menyimpan pengaturan.');
          return;
        }

        showFeedback(settingsFeedback, 'success', 'Pengaturan perusahaan disimpan dan langsung diterapkan ke halaman publik.');
      });
    }

    const exportBtn = document.getElementById('export-json-btn');
    const importInput = document.getElementById('import-json-input');
    const resetBtn = document.getElementById('reset-demo-btn');
    const toolsFeedback = document.getElementById('data-tools-feedback');

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        const state = Data.loadData();
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'semesta-bangun-abadi-data.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showFeedback(toolsFeedback, 'success', 'Berkas JSON berhasil diunduh.');
      });
    }

    if (importInput) {
      importInput.addEventListener('change', function () {
        const file = importInput.files && importInput.files[0];
        if (!file) {
          return;
        }
        if (file.size > 1024 * 1024) {
          showFeedback(toolsFeedback, 'error', 'Ukuran berkas melebihi batas 1 MB.');
          importInput.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = function () {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            const result = Data.saveData(parsed, true);
            if (!result.ok) {
              showFeedback(toolsFeedback, 'error', result.error || 'Validasi skema JSON gagal.');
            } else {
              showFeedback(toolsFeedback, 'success', 'Data JSON berhasil diimpor dan diterapkan.');
            }
          } catch (err) {
            showFeedback(toolsFeedback, 'error', 'Berkas JSON tidak dapat dibaca. Pastikan format JSON valid.');
          }
          importInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        askConfirmation(
          'Reset seluruh data demo',
          'Seluruh perubahan pengaturan kontak, galeri, dan leads di browser ini akan dikembalikan ke data awal demo. Lanjutkan?',
          function () {
            Data.resetData();
            showFeedback(toolsFeedback, 'success', 'Seluruh data berhasil dikembalikan ke kondisi awal demo.');
          }
        );
      });
    }
  }

  function initAdmin() {
    setupAuthHandlers();
    setupAdminInteractions();
    syncRouteView();

    global.addEventListener('hashchange', syncRouteView);
    global.addEventListener('sba:data-updated', renderAdminDashboard);
    global.addEventListener('storage', function (event) {
      if (event.key === CONFIG.storageKey) {
        renderAdminDashboard();
      }
    });
  }

  global.SBA.Admin = {
    init: initAdmin
  };

  document.addEventListener('DOMContentLoaded', initAdmin);
})(window);
