/* VoltixComputer - Client-Side E-Commerce Simulation (GitHub Pages Ready)
   Features: Rich Popups, Multi-Step Checkout & Payment, Package Tracking Map, Order History, Inbox & Live Chat CS
*/
(function () {
  'use strict';

  var ORDERS_KEY = 'voltixcomputer_orders';
  var MSG_KEY = 'voltixcomputer_messages';
  var CHAT_KEY = 'voltixcomputer_chat';
  var PROFILE_KEY = 'voltixcomputer_profile';

  var COURIERS = [
    { id: 'jne', name: 'JNE Reguler', eta: '2–4 hari kerja', price: 25000, freeOver: 500000, prefix: 'JNE' },
    { id: 'jnt', name: 'J&T Express', eta: '2–3 hari kerja', price: 28000, freeOver: 500000, prefix: 'JT' },
    { id: 'sicepat', name: 'SiCepat BEST', eta: '1–2 hari kerja', price: 45000, freeOver: 0, prefix: 'SCP' },
    { id: 'instant', name: 'Instant Courier (GoSend/Grab)', eta: 'Tiba hari ini', price: 65000, freeOver: 0, prefix: 'INS' }
  ];

  var PAYMENTS = [
    { id: 'qris', name: 'QRIS (Semua E-Wallet & Mobile Banking)', icon: 'bi-qr-code-scan', note: 'Scan QR instan, verifikasi otomatis' },
    { id: 'va_bca', name: 'BCA Virtual Account', icon: 'bi-bank', note: 'No. VA: 8077 0812 3456 7890' },
    { id: 'va_mandiri', name: 'Mandiri Virtual Account', icon: 'bi-bank2', note: 'No. VA: 8890 0812 3456 7890' },
    { id: 'ewallet', name: 'E-Wallet (GoPay / OVO / DANA)', icon: 'bi-wallet2', note: 'Bayar langsung dari aplikasi e-wallet' },
    { id: 'cod', name: 'COD (Bayar di Tempat)', icon: 'bi-cash-coin', note: 'Bayar tunai saat kurir tiba di alamat' }
  ];

  var TRACK_STAGES = [
    { title: 'Pesanan Dibuat', loc: 'Sistem VoltixComputer', desc: 'Pesanan berhasil dibuat dan masuk antrean.' },
    { title: 'Pembayaran Terverifikasi', loc: 'VoltixComputer Billing', desc: 'Pembayaran telah dikonfirmasi secara otomatis.' },
    { title: 'Sedang Dikemas', loc: 'Gudang Mangga Dua, Jakarta Pusat', desc: 'Unit dicek QC, segel resmi & bubble wrap tebal.' },
    { title: 'Diserahkan ke Kurir', loc: 'Gateway Hub Jakarta Utara', desc: 'Paket telah di-pickup kurir dan masuk sortir utama.' },
    { title: 'Dalam Perjalanan Antar Kota', loc: 'Transit Hub Regional', desc: 'Paket sedang dalam perjalanan menuju kota tujuan.' },
    { title: 'Kurir Menuju Alamat Anda', loc: 'Drop Point Kota Tujuan', desc: 'Kurir sedang mengantar paket ke alamat penerima.' },
    { title: 'Paket Diterima', loc: 'Alamat Penerima', desc: 'Paket telah diterima dengan baik. Terima kasih!' }
  ];

  function readJson(k, fallback) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v !== null ? v : fallback; } catch (e) { return fallback; }
  }
  function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function nowStr() {
    var d = new Date();
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' +
      d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
  }

  /* ==================== 1. RICH POPUP NOTIFICATIONS ==================== */
  function ensureToastStack() {
    var stack = document.getElementById('vcToastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'vcToastStack';
      stack.className = 'vc-toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showPopup(opts) {
    if (typeof opts === 'string') opts = { title: 'VoltixComputer', message: opts, type: 'info' };
    var type = opts.type || 'info';
    var icons = {
      success: 'bi-check-circle-fill',
      cart: 'bi-bag-check-fill',
      warning: 'bi-exclamation-triangle-fill',
      info: 'bi-bell-fill'
    };
    var dur = opts.duration || 3200;
    var MAX_TOASTS = 2;
    var stack = ensureToastStack();
    var titleText = opts.title || 'Notifikasi';
    var msgText = opts.message || '';
    var key = type + '|' + titleText + '|' + msgText;

    // Anti-spam 1: deduplicate identical active popup (reset timer & bump counter)
    var existing = stack.querySelector('.vc-rich-toast[data-key="' + key.replace(/"/g, '\\"') + '"]:not(.closing)');
    if (existing) {
      var hits = (parseInt(existing.getAttribute('data-hits') || '1', 10) || 1) + 1;
      existing.setAttribute('data-hits', String(hits));
      var badge = existing.querySelector('.vc-toast-hits');
      if (badge) { badge.textContent = '×' + hits; badge.classList.remove('d-none'); }
      var bar = existing.querySelector('.vc-rich-toast-bar');
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      if (existing._closeTimer) clearTimeout(existing._closeTimer);
      existing._closeTimer = setTimeout(existing._closeFn, dur);
      return;
    }

    // Anti-spam 2: limit max visible popups so they never stack infinitely
    var activeToasts = Array.from(stack.querySelectorAll('.vc-rich-toast:not(.closing)'));
    while (activeToasts.length >= MAX_TOASTS) {
      var oldest = activeToasts.shift();
      if (oldest && typeof oldest._closeFn === 'function') oldest._closeFn();
    }

    var el = document.createElement('div');
    el.className = 'vc-rich-toast type-' + type;
    el.setAttribute('data-key', key);
    el.setAttribute('data-hits', '1');
    el.style.setProperty('--dur', (dur / 1000) + 's');
    el.innerHTML =
      '<div class="vc-rich-toast-ico"><i class="bi ' + (icons[type] || icons.info) + '"></i></div>' +
      '<div class="vc-rich-toast-body">' +
        '<div class="vc-rich-toast-title d-flex align-items-center gap-1"><span>' + esc(titleText) + '</span><span class="badge rounded-pill bg-secondary-subtle text-secondary vc-toast-hits d-none" style="font-size:10px;">×1</span></div>' +
        '<div class="vc-rich-toast-msg">' + esc(msgText) + '</div>' +
        (opts.actionLabel ? '<button type="button" class="btn btn-sm btn-outline-danger mt-2 py-0 px-2 vc-toast-act" style="font-size:11.5px;">' + esc(opts.actionLabel) + '</button>' : '') +
      '</div>' +
      '<button type="button" class="btn-close btn-close-sm ms-1" style="font-size:10px;" aria-label="Tutup"></button>' +
      '<div class="vc-rich-toast-bar"></div>';

    stack.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });

    function close() {
      if (el.classList.contains('closing')) return;
      el.classList.add('closing');
      if (el._closeTimer) clearTimeout(el._closeTimer);
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }
    el._closeFn = close;
    el._closeTimer = setTimeout(close, dur);
    el.querySelector('.btn-close').addEventListener('click', close);
    var act = el.querySelector('.vc-toast-act');
    if (act && typeof opts.onAction === 'function') {
      act.addEventListener('click', function () { close(); opts.onAction(); });
    }
  }

  window.VoltixPopup = { show: showPopup };

  /* ==================== 2. SEED DEMO DATA ==================== */
  function getOrders() {
    var list = readJson(ORDERS_KEY, null);
    if (!list || !list.length) {
      list = [{
        id: 'VC-2026-8841',
        resi: 'JNE00884192ID',
        date: '14 Des 2026, 10:15 WIB',
        customer: { name: 'Pelanggan Demo', phone: '0812-3456-7890', city: 'Bandung, Jawa Barat', address: 'Jl. Dago No. 45, Coblong, Bandung' },
        courier: COURIERS[0],
        payment: PAYMENTS[0],
        items: [{ id: 'p001', name: 'ASUS ROG Strix G16', qty: 1, price: 26599000 }],
        subtotal: 26599000,
        shipping: 0,
        discount: 0,
        total: 26599000,
        stage: 4,
        history: [
          { stage: 0, time: '14 Des 2026, 10:15 WIB', loc: 'Sistem VoltixComputer' },
          { stage: 1, time: '14 Des 2026, 10:17 WIB', loc: 'VoltixComputer Billing' },
          { stage: 2, time: '14 Des 2026, 13:40 WIB', loc: 'Gudang Mangga Dua, Jakarta Pusat' },
          { stage: 3, time: '14 Des 2026, 18:22 WIB', loc: 'Gateway Hub Jakarta Utara' },
          { stage: 4, time: '15 Des 2026, 07:05 WIB', loc: 'Transit Hub Purwakarta → Bandung' }
        ]
      }];
      writeJson(ORDERS_KEY, list);
    }
    return list;
  }

  function getMessages() {
    var list = readJson(MSG_KEY, null);
    if (!list) {
      list = [
        { id: 'm1', unread: true, type: 'promo', title: 'Selamat Datang di VoltixComputer!', body: 'Gunakan kode voucher VOLTIX10 (diskon 10%) atau HEMAT50 saat simulasi checkout.', time: 'Hari ini' },
        { id: 'm2', unread: true, type: 'order', title: 'Paket VC-2026-8841 Dalam Perjalanan', body: 'Paket Anda (Resi JNE00884192ID) sedang transit menuju Bandung. Klik Lacak Pesanan untuk melihat lokasi terbaru.', time: 'Hari ini', orderId: 'VC-2026-8841' }
      ];
      writeJson(MSG_KEY, list);
    }
    return list;
  }

  function addMessage(msg) {
    var list = getMessages();
    list.unshift({
      id: 'm' + Date.now(),
      unread: true,
      type: msg.type || 'info',
      title: msg.title,
      body: msg.body,
      time: nowStr(),
      orderId: msg.orderId || null
    });
    writeJson(MSG_KEY, list);
    updateMsgBadge();
  }

  function updateMsgBadge() {
    var unread = getMessages().filter(function (m) { return m.unread; }).length;
    document.querySelectorAll('.msg-count').forEach(function (el) {
      el.textContent = unread;
      el.classList.toggle('d-none', unread === 0);
    });
  }

  /* ==================== 3. INJECT MODALS ==================== */
  function injectModals() {
    if (document.getElementById('vcCheckoutModal')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML =
      /* CHECKOUT MODAL */
      '<div class="modal fade vc-modal" id="vcCheckoutModal" tabindex="-1" aria-hidden="true">' +
        '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
          '<div class="modal-content">' +
            '<div class="modal-header">' +
              '<div><h5 class="modal-title fw-bold mb-0"><i class="bi bi-bag-check me-2 text-danger"></i>Simulasi Checkout &amp; Pembayaran</h5><small class="text-white-50">Mode simulasi — tidak ada transaksi uang asli</small></div>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '</div>' +
            '<div class="modal-body p-4" id="vcCheckoutBody"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* TRACKING & ORDERS MODAL */
      '<div class="modal fade vc-modal" id="vcTrackModal" tabindex="-1" aria-hidden="true">' +
        '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
          '<div class="modal-content">' +
            '<div class="modal-header">' +
              '<div><h5 class="modal-title fw-bold mb-0"><i class="bi bi-truck me-2 text-danger"></i>Pesanan Saya &amp; Lacak Lokasi Paket</h5><small class="text-white-50">Pantau posisi paket secara real-time (Simulasi)</small></div>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '</div>' +
            '<div class="modal-body p-4" id="vcTrackBody"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* INBOX & LIVE CHAT MODAL */
      '<div class="modal fade vc-modal" id="vcInboxModal" tabindex="-1" aria-hidden="true">' +
        '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
          '<div class="modal-content">' +
            '<div class="modal-header">' +
              '<div><h5 class="modal-title fw-bold mb-0"><i class="bi bi-chat-dots me-2 text-danger"></i>Pesan &amp; Live Chat CS</h5><small class="text-white-50">Notifikasi pesanan, pesan masuk &amp; bantuan CS 24/7</small></div>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '</div>' +
            '<div class="modal-body p-4" id="vcInboxBody"></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
  }

  /* ==================== 4. CHECKOUT FLOW ==================== */
  var coState = { step: 1, courierId: 'jne', paymentId: 'qris', voucher: '', discount: 0 };

  function getCartItems() {
    var raw = readJson('voltixcomputer_cart', []);
    return raw.map(function (i) {
      var p = RC.getProductById(i.id);
      return p ? { id: p.id, name: p.name, qty: i.qty, price: RC.getCurrentPrice(p), img: RC.imageUrl(p.images[0]) } : null;
    }).filter(Boolean);
  }

  function calcCheckout(items) {
    var subtotal = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var courier = COURIERS.find(function (c) { return c.id === coState.courierId; }) || COURIERS[0];
    var shipping = (courier.freeOver && subtotal >= courier.freeOver) ? 0 : courier.price;
    var discount = 0;
    var code = (coState.voucher || '').trim().toUpperCase();
    if (code === 'VOLTIX10') discount = Math.min(Math.round(subtotal * 0.1), 500000);
    else if (code === 'HEMAT50') discount = Math.min(50000, subtotal);
    var total = Math.max(0, subtotal + shipping - discount);
    return { subtotal: subtotal, courier: courier, shipping: shipping, discount: discount, total: total, code: code };
  }

  function renderCheckout() {
    var body = document.getElementById('vcCheckoutBody');
    if (!body) return;
    var items = getCartItems();
    if (!items.length && coState.step < 3) {
      body.innerHTML =
        '<div class="text-center py-5">' +
          '<i class="bi bi-bag-x display-3 text-secondary opacity-50"></i>' +
          '<h5 class="fw-bold mt-3">Keranjang Masih Kosong</h5>' +
          '<p class="text-secondary small">Tambahkan produk terlebih dahulu untuk mencoba simulasi checkout.</p>' +
          '<button class="btn btn-primary" data-bs-dismiss="modal">Lihat Produk</button>' +
        '</div>';
      return;
    }

    var calc = calcCheckout(items);
    var prof = readJson(PROFILE_KEY, { name: '', phone: '', city: 'Jakarta Selatan', address: '' });

    var stepper =
      '<div class="vc-steps">' +
        '<div class="vc-step ' + (coState.step === 1 ? 'active' : 'done') + '"><span class="vc-step-num"><span>1</span></span><span>Alamat &amp; Kurir</span></div>' +
        '<div class="vc-step ' + (coState.step === 2 ? 'active' : (coState.step > 2 ? 'done' : '')) + '"><span class="vc-step-num"><span>2</span></span><span>Pembayaran</span></div>' +
        '<div class="vc-step ' + (coState.step === 3 ? 'done' : '') + '"><span class="vc-step-num"><span>3</span></span><span>Selesai</span></div>' +
      '</div>';

    if (coState.step === 1) {
      var courierHtml = COURIERS.map(function (c) {
        var free = c.freeOver && calc.subtotal >= c.freeOver;
        var sel = c.id === coState.courierId ? 'selected' : '';
        return '<div class="vc-option-card ' + sel + ' mb-2 d-flex justify-content-between align-items-center" data-pick-courier="' + c.id + '">' +
          '<div><div class="fw-semibold small">' + c.name + '</div><small class="text-secondary">' + c.eta + '</small></div>' +
          '<div class="fw-bold small ' + (free ? 'text-success' : '') + '">' + (free ? 'GRATIS' : RC.formatRupiah(c.price)) + '</div>' +
        '</div>';
      }).join('');

      var itemsHtml = items.map(function (i) {
        return '<div class="d-flex justify-content-between align-items-center small py-1 border-bottom">' +
          '<span class="text-truncate me-2">' + esc(i.name) + ' <strong>x' + i.qty + '</strong></span>' +
          '<span class="fw-semibold flex-shrink-0">' + RC.formatRupiah(i.price * i.qty) + '</span>' +
        '</div>';
      }).join('');

      body.innerHTML = stepper +
        '<div class="row g-4">' +
          '<div class="col-md-7">' +
            '<h6 class="fw-bold mb-3">Data Penerima</h6>' +
            '<div class="row g-2 mb-3">' +
              '<div class="col-sm-6"><label class="form-label small fw-semibold">Nama Lengkap *</label><input id="coName" class="form-control form-control-sm" value="' + esc(prof.name) + '" placeholder="Contoh: Budi Santoso"></div>' +
              '<div class="col-sm-6"><label class="form-label small fw-semibold">No. WhatsApp *</label><input id="coPhone" class="form-control form-control-sm" value="' + esc(prof.phone) + '" placeholder="0812-xxxx-xxxx"></div>' +
              '<div class="col-12"><label class="form-label small fw-semibold">Kota / Kabupaten *</label><input id="coCity" class="form-control form-control-sm" value="' + esc(prof.city) + '" placeholder="Contoh: Surabaya, Jawa Timur"></div>' +
              '<div class="col-12"><label class="form-label small fw-semibold">Alamat Lengkap *</label><textarea id="coAddr" rows="2" class="form-control form-control-sm" placeholder="Nama jalan, nomor rumah, RT/RW, patokan">' + esc(prof.address) + '</textarea></div>' +
            '</div>' +
            '<h6 class="fw-bold mb-2">Pilih Kurir Pengiriman</h6>' + courierHtml +
          '</div>' +
          '<div class="col-md-5">' +
            '<div class="bg-light rounded-4 p-3 border">' +
              '<h6 class="fw-bold mb-2">Ringkasan Pesanan (' + items.length + ')</h6>' +
              '<div class="mb-3" style="max-height:140px;overflow:auto;">' + itemsHtml + '</div>' +
              '<label class="form-label small fw-semibold mb-1">Kode Voucher Promo</label>' +
              '<div class="input-group input-group-sm mb-2">' +
                '<input id="coVoucher" class="form-control text-uppercase" value="' + esc(coState.voucher) + '" placeholder="VOLTIX10 / HEMAT50">' +
                '<button class="btn btn-outline-primary" type="button" id="coApplyVoucher">Pakai</button>' +
              '</div>' +
              '<div class="d-flex gap-1 mb-3">' +
                '<button type="button" class="badge border-0 bg-danger-subtle text-danger" data-use-voucher="VOLTIX10">VOLTIX10 (10%)</button>' +
                '<button type="button" class="badge border-0 bg-danger-subtle text-danger" data-use-voucher="HEMAT50">HEMAT50 (-50rb)</button>' +
              '</div>' +
              '<div class="d-flex justify-content-between small mb-1"><span>Subtotal</span><span>' + RC.formatRupiah(calc.subtotal) + '</span></div>' +
              '<div class="d-flex justify-content-between small mb-1"><span>Ongkir (' + calc.courier.name + ')</span><span class="' + (calc.shipping === 0 ? 'text-success fw-semibold' : '') + '">' + (calc.shipping === 0 ? 'GRATIS' : RC.formatRupiah(calc.shipping)) + '</span></div>' +
              (calc.discount > 0 ? '<div class="d-flex justify-content-between small mb-1 text-success"><span>Diskon (' + calc.code + ')</span><span>-' + RC.formatRupiah(calc.discount) + '</span></div>' : '') +
              '<hr class="my-2">' +
              '<div class="d-flex justify-content-between fw-bold fs-6 mb-3"><span>Total Bayar</span><span class="text-danger">' + RC.formatRupiah(calc.total) + '</span></div>' +
              '<button class="btn btn-primary w-100 fw-semibold" id="coNextPay">Lanjut ke Pembayaran <i class="bi bi-arrow-right ms-1"></i></button>' +
            '</div>' +
          '</div>' +
        '</div>';

      body.querySelectorAll('[data-pick-courier]').forEach(function (el) {
        el.addEventListener('click', function () {
          saveProfileFromInputs();
          coState.courierId = el.getAttribute('data-pick-courier');
          renderCheckout();
        });
      });
      body.querySelectorAll('[data-use-voucher]').forEach(function (el) {
        el.addEventListener('click', function () {
          saveProfileFromInputs();
          coState.voucher = el.getAttribute('data-use-voucher');
          showPopup({ title: 'Voucher Diterapkan', message: 'Kode ' + coState.voucher + ' berhasil dipasang!', type: 'success' });
          renderCheckout();
        });
      });
      var applyBtn = document.getElementById('coApplyVoucher');
      if (applyBtn) applyBtn.addEventListener('click', function () {
        saveProfileFromInputs();
        var v = (document.getElementById('coVoucher').value || '').trim().toUpperCase();
        if (v === 'VOLTIX10' || v === 'HEMAT50') {
          coState.voucher = v;
          showPopup({ title: 'Voucher Aktif', message: 'Potongan harga diterapkan untuk ' + v, type: 'success' });
        } else {
          coState.voucher = '';
          showPopup({ title: 'Voucher Tidak Valid', message: 'Coba kode VOLTIX10 atau HEMAT50.', type: 'warning' });
        }
        renderCheckout();
      });
      document.getElementById('coNextPay').addEventListener('click', function () {
        var p = saveProfileFromInputs();
        if (!p.name || !p.phone || !p.city || !p.address) {
          showPopup({ title: 'Data Belum Lengkap', message: 'Mohon isi nama, WhatsApp, kota, dan alamat pengiriman.', type: 'warning' });
          return;
        }
        coState.step = 2;
        renderCheckout();
      });
    } else if (coState.step === 2) {
      var payHtml = PAYMENTS.map(function (pm) {
        var sel = pm.id === coState.paymentId ? 'selected' : '';
        return '<div class="vc-option-card ' + sel + ' mb-2 d-flex align-items-center gap-3" data-pick-pay="' + pm.id + '">' +
          '<i class="bi ' + pm.icon + ' fs-4 text-danger"></i>' +
          '<div><div class="fw-semibold small">' + pm.name + '</div><small class="text-secondary">' + pm.note + '</small></div>' +
        '</div>';
      }).join('');

      var payDetail = '';
      if (coState.paymentId === 'qris') {
        payDetail =
          '<div class="text-center bg-white border rounded-3 p-3 mb-3">' +
            '<div class="small fw-bold mb-2">Scan QRIS VoltixComputer (Simulasi)</div>' +
            '<svg width="130" height="130" viewBox="0 0 130 130" class="border rounded p-1 bg-white">' +
              '<rect width="130" height="130" fill="#fff"/>' +
              '<rect x="8" y="8" width="32" height="32" fill="#0F172A"/><rect x="14" y="14" width="20" height="20" fill="#fff"/><rect x="19" y="19" width="10" height="10" fill="#DC2626"/>' +
              '<rect x="90" y="8" width="32" height="32" fill="#0F172A"/><rect x="96" y="14" width="20" height="20" fill="#fff"/><rect x="101" y="19" width="10" height="10" fill="#0F172A"/>' +
              '<rect x="8" y="90" width="32" height="32" fill="#0F172A"/><rect x="14" y="96" width="20" height="20" fill="#fff"/><rect x="19" y="101" width="10" height="10" fill="#0F172A"/>' +
              '<path d="M50 12h8v8h-8zm16 0h12v8H66zm-16 16h12v12H50zm20 4h10v8H70zM12 52h12v8H12zm20 0h12v12H32zm20 4h16v8H52zm24-4h12v12H76zm20 0h22v8H96zM52 72h12v12H52zm20 4h16v8H72zm24-4h12v12H96zm-44 20h12v22H52zm20 8h20v14H72zm28-4h18v18h-18z" fill="#0F172A"/>' +
            '</svg>' +
            '<div class="small text-secondary mt-2">Total: <strong class="text-danger">' + RC.formatRupiah(calc.total) + '</strong></div>' +
          '</div>';
      } else if (coState.paymentId.indexOf('va_') === 0) {
        var vaNum = coState.paymentId === 'va_bca' ? '8077 0812 3456 7890' : '8890 0812 3456 7890';
        payDetail =
          '<div class="bg-white border rounded-3 p-3 mb-3">' +
            '<div class="small text-secondary">Nomor Virtual Account</div>' +
            '<div class="d-flex justify-content-between align-items-center mt-1">' +
              '<strong class="fs-5 text-dark">' + vaNum + '</strong>' +
              '<button type="button" class="btn btn-sm btn-outline-secondary" id="coCopyVa"><i class="bi bi-clipboard me-1"></i>Salin</button>' +
            '</div>' +
          '</div>';
      }

      body.innerHTML = stepper +
        '<div class="row g-4">' +
          '<div class="col-md-7"><h6 class="fw-bold mb-3">Pilih Metode Pembayaran</h6>' + payHtml + '</div>' +
          '<div class="col-md-5">' +
            '<div class="bg-light rounded-4 p-3 border">' +
              '<h6 class="fw-bold mb-2">Konfirmasi Bayar</h6>' +
              payDetail +
              '<div class="d-flex justify-content-between small mb-1"><span>Total Tagihan</span><strong class="text-danger fs-6">' + RC.formatRupiah(calc.total) + '</strong></div>' +
              '<div class="small text-secondary mb-3"><i class="bi bi-shield-lock text-success me-1"></i>Simulasi pembayaran aman 100%</div>' +
              '<button class="btn btn-primary w-100 fw-bold py-2 mb-2" id="coPayNow"><i class="bi bi-check2-circle me-1"></i>Bayar Sekarang (Simulasi)</button>' +
              '<button class="btn btn-outline-secondary btn-sm w-100" id="coBackStep"><i class="bi bi-arrow-left me-1"></i>Kembali ke Alamat</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      body.querySelectorAll('[data-pick-pay]').forEach(function (el) {
        el.addEventListener('click', function () {
          coState.paymentId = el.getAttribute('data-pick-pay');
          renderCheckout();
        });
      });
      var copyBtn = document.getElementById('coCopyVa');
      if (copyBtn) copyBtn.addEventListener('click', function () {
        showPopup({ title: 'Disalin!', message: 'Nomor Virtual Account berhasil disalin.', type: 'info' });
      });
      document.getElementById('coBackStep').addEventListener('click', function () { coState.step = 1; renderCheckout(); });
      document.getElementById('coPayNow').addEventListener('click', function () {
        var btn = this;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memverifikasi Pembayaran...';
        setTimeout(function () {
          completeSimulatedOrder(items, calc);
        }, 1000);
      });
    } else if (coState.step === 3 && coState.lastOrder) {
      var o = coState.lastOrder;
      body.innerHTML = stepper +
        '<div class="text-center py-3">' +
          '<div class="vc-check-ring"><i class="bi bi-check-lg"></i></div>' +
          '<h4 class="fw-bold mb-1">Pembayaran Berhasil!</h4>' +
          '<p class="text-secondary small mb-4">Pesanan simulasi Anda telah tercatat dan siap dilacak posisinya.</p>' +
          '<div class="bg-light border rounded-4 p-3 text-start mx-auto mb-4" style="max-width:460px;">' +
            '<div class="d-flex justify-content-between small py-1 border-bottom"><span class="text-secondary">No. Pesanan</span><strong class="text-dark">' + o.id + '</strong></div>' +
            '<div class="d-flex justify-content-between small py-1 border-bottom"><span class="text-secondary">No. Resi (' + o.courier.name + ')</span><strong class="text-danger">' + o.resi + '</strong></div>' +
            '<div class="d-flex justify-content-between small py-1 border-bottom"><span class="text-secondary">Metode Bayar</span><span>' + o.payment.name + '</span></div>' +
            '<div class="d-flex justify-content-between small py-1"><span>Total Dibayar</span><strong class="text-success">' + RC.formatRupiah(o.total) + '</strong></div>' +
          '</div>' +
          '<div class="d-flex flex-wrap justify-content-center gap-2">' +
            '<button class="btn btn-primary px-4 fw-semibold" id="coGoTrack"><i class="bi bi-geo-alt-fill me-1"></i>Lacak Lokasi Paket</button>' +
            '<button class="btn btn-outline-secondary px-4" data-bs-dismiss="modal">Lanjut Belanja</button>' +
          '</div>' +
        '</div>';
      document.getElementById('coGoTrack').addEventListener('click', function () {
        bootstrap.Modal.getOrCreateInstance(document.getElementById('vcCheckoutModal')).hide();
        openTracking(o.id);
      });
    }
  }

  function saveProfileFromInputs() {
    var prof = {
      name: (document.getElementById('coName') ? document.getElementById('coName').value.trim() : ''),
      phone: (document.getElementById('coPhone') ? document.getElementById('coPhone').value.trim() : ''),
      city: (document.getElementById('coCity') ? document.getElementById('coCity').value.trim() : ''),
      address: (document.getElementById('coAddr') ? document.getElementById('coAddr').value.trim() : '')
    };
    writeJson(PROFILE_KEY, prof);
    return prof;
  }

  function completeSimulatedOrder(items, calc) {
    var prof = readJson(PROFILE_KEY, { name: 'Pelanggan', phone: '-', city: 'Jakarta', address: '-' });
    var pay = PAYMENTS.find(function (p) { return p.id === coState.paymentId; }) || PAYMENTS[0];
    var rand = Math.floor(1000 + Math.random() * 8999);
    var orderId = 'VC-2026-' + rand;
    var resi = calc.courier.prefix + Math.floor(10000000 + Math.random() * 89999999) + 'ID';
    var ts = nowStr();

    var order = {
      id: orderId,
      resi: resi,
      date: ts,
      customer: prof,
      courier: calc.courier,
      payment: pay,
      items: items,
      subtotal: calc.subtotal,
      shipping: calc.shipping,
      discount: calc.discount,
      total: calc.total,
      stage: 2,
      history: [
        { stage: 0, time: ts, loc: 'Sistem VoltixComputer' },
        { stage: 1, time: ts, loc: 'VoltixComputer Billing (' + pay.name + ')' },
        { stage: 2, time: ts, loc: 'Gudang Mangga Dua, Jakarta Pusat' }
      ]
    };

    var orders = getOrders();
    orders.unshift(order);
    writeJson(ORDERS_KEY, orders);

    addMessage({
      type: 'order',
      title: 'Pembayaran ' + orderId + ' Berhasil!',
      body: 'Pesanan Anda sedang dikemas di Gudang Mangga Dua Jakarta. Nomor Resi: ' + resi,
      orderId: orderId
    });

    if (window.Cart && window.Cart.clear) window.Cart.clear();
    coState.lastOrder = order;
    coState.step = 3;
    renderCheckout();

    showPopup({
      title: 'Pesanan Berhasil Dibuat!',
      message: 'Order ' + orderId + ' sedang dikemas. Klik untuk lacak lokasi paket.',
      type: 'success',
      actionLabel: 'Lacak Paket',
      onAction: function () { openTracking(orderId); }
    });
  }

  function openCheckout() {
    injectModals();
    var offEl = document.getElementById('cartOffcanvas');
    if (offEl && window.bootstrap) {
      var off = bootstrap.Offcanvas.getInstance(offEl);
      if (off) off.hide();
    }
    coState.step = 1;
    renderCheckout();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('vcCheckoutModal')).show();
  }

  /* ==================== 5. PACKAGE TRACKING & ORDERS ==================== */
  function openTracking(orderId) {
    injectModals();
    renderTracking(orderId || getOrders()[0].id, 'track');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('vcTrackModal')).show();
  }

  function renderTracking(activeOrderId, activeTab) {
    var body = document.getElementById('vcTrackBody');
    if (!body) return;
    var orders = getOrders();
    var current = orders.find(function (o) { return o.id === activeOrderId || o.resi === activeOrderId; }) || orders[0];

    var pct = Math.round((current.stage / (TRACK_STAGES.length - 1)) * 100);
    var stageInfo = TRACK_STAGES[current.stage] || TRACK_STAGES[0];
    var destCity = (current.customer && current.customer.city) ? current.customer.city : 'Kota Tujuan';

    var timelineHtml = current.history.slice().reverse().map(function (hItem, idx) {
      var st = TRACK_STAGES[hItem.stage] || TRACK_STAGES[0];
      var cls = idx === 0 ? 'current' : 'done';
      return '<div class="vc-tl-item ' + cls + '">' +
        '<span class="vc-tl-dot"></span>' +
        '<div class="d-flex justify-content-between align-items-baseline gap-2">' +
          '<strong class="small">' + st.title + '</strong>' +
          '<small class="text-secondary" style="font-size:11px;">' + esc(hItem.time) + '</small>' +
        '</div>' +
        '<div class="text-danger fw-semibold" style="font-size:12px;"><i class="bi bi-geo-alt-fill me-1"></i>' + esc(hItem.loc) + '</div>' +
        '<div class="text-secondary" style="font-size:12px;">' + st.desc + '</div>' +
      '</div>';
    }).join('');

    var orderCards = orders.map(function (o) {
      var st = TRACK_STAGES[o.stage] || TRACK_STAGES[0];
      var badgeCls = o.stage === TRACK_STAGES.length - 1 ? 'bg-success' : 'bg-danger';
      return '<div class="card border rounded-4 p-3 mb-3">' +
        '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2 mb-2">' +
          '<div><strong>' + o.id + '</strong> <small class="text-secondary ms-1">(' + o.date + ')</small></div>' +
          '<span class="badge ' + badgeCls + '">' + st.title + '</span>' +
        '</div>' +
        '<div class="small mb-2">' + o.items.map(function (i) { return esc(i.name) + ' x' + i.qty; }).join(', ') + '</div>' +
        '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
          '<div class="small text-secondary">Resi: <strong class="text-dark">' + o.resi + '</strong> • Total: <strong class="text-danger">' + RC.formatRupiah(o.total) + '</strong></div>' +
          '<button class="btn btn-sm btn-outline-primary" data-track-id="' + o.id + '"><i class="bi bi-geo-alt me-1"></i>Lacak Lokasi</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var quickChips = orders.slice(0, 4).map(function (o) {
      var activeCls = o.id === current.id ? 'bg-danger text-white' : 'bg-light text-dark border';
      return '<button type="button" class="badge border-0 px-2 py-1 ' + activeCls + '" data-track-id="' + o.id + '">' + o.id + '</button>';
    }).join(' ');

    body.innerHTML =
      '<ul class="nav nav-pills mb-3 gap-2">' +
        '<li class="nav-item"><button class="nav-link ' + (activeTab === 'track' ? 'active bg-danger' : 'text-dark bg-light') + ' py-1 px-3 small fw-semibold" id="tabBtnTrack"><i class="bi bi-geo-alt me-1"></i>Lacak Lokasi Paket</button></li>' +
        '<li class="nav-item"><button class="nav-link ' + (activeTab === 'list' ? 'active bg-danger' : 'text-dark bg-light') + ' py-1 px-3 small fw-semibold" id="tabBtnList"><i class="bi bi-receipt me-1"></i>Riwayat Pesanan (' + orders.length + ')</button></li>' +
      '</ul>' +

      (activeTab === 'track' ? (
        '<form class="input-group input-group-sm mb-2" id="trackSearchForm">' +
          '<input class="form-control" id="trackInput" placeholder="Masukkan No. Order (VC-2026-...) atau No. Resi" value="' + esc(current.id) + '">' +
          '<button class="btn btn-primary" type="submit"><i class="bi bi-search me-1"></i>Lacak</button>' +
        '</form>' +
        '<div class="d-flex flex-wrap align-items-center gap-1 mb-3"><small class="text-secondary me-1">Pesanan Anda:</small>' + quickChips + '</div>' +

        '<div class="vc-route-map mb-4">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-start gap-2">' +
            '<div>' +
              '<span class="badge bg-danger mb-1">' + stageInfo.title + '</span>' +
              '<div class="fw-bold">' + esc(current.resi) + ' <small class="fw-normal text-white-50">(' + esc(current.courier.name) + ')</small></div>' +
            '</div>' +
            '<div class="text-end small"><span class="text-white-50">Progres Pengiriman</span><div class="fw-bold fs-5">' + pct + '%</div></div>' +
          '</div>' +
          '<div class="vc-route-track">' +
            '<div class="vc-route-fill" style="width:' + pct + '%;"></div>' +
            '<div class="vc-route-truck" style="left:' + Math.max(4, Math.min(96, pct)) + '%;"><i class="bi bi-truck"></i></div>' +
          '</div>' +
          '<div class="d-flex justify-content-between small text-white-50">' +
            '<span><i class="bi bi-shop me-1"></i>Jakarta Pusat</span>' +
            '<span><i class="bi bi-building me-1"></i>Hub Sortir</span>' +
            '<span><i class="bi bi-house-door me-1"></i>' + esc(destCity) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">' +
          '<h6 class="fw-bold mb-0">Riwayat Lokasi Paket</h6>' +
          (current.stage < TRACK_STAGES.length - 1
            ? '<button class="btn btn-sm btn-primary" id="btnAdvanceTrack"><i class="bi bi-fast-forward-fill me-1"></i>Simulasikan Perpindahan Paket</button>'
            : '<span class="badge bg-success-subtle text-success px-3 py-2"><i class="bi bi-check-circle-fill me-1"></i>Paket Sudah Diterima</span>') +
        '</div>' +
        '<div class="vc-timeline">' + timelineHtml + '</div>'
      ) : orderCards);

    document.getElementById('tabBtnTrack').addEventListener('click', function () { renderTracking(current.id, 'track'); });
    document.getElementById('tabBtnList').addEventListener('click', function () { renderTracking(current.id, 'list'); });

    body.querySelectorAll('[data-track-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderTracking(btn.getAttribute('data-track-id'), 'track');
      });
    });

    var sf = document.getElementById('trackSearchForm');
    if (sf) sf.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = (document.getElementById('trackInput').value || '').trim().toUpperCase();
      var found = orders.find(function (o) { return o.id.toUpperCase() === q || o.resi.toUpperCase() === q; });
      if (!found) {
        showPopup({ title: 'Resi Tidak Ditemukan', message: 'Periksa kembali nomor pesanan atau pilih dari daftar pesanan Anda.', type: 'warning' });
        return;
      }
      renderTracking(found.id, 'track');
    });

    var advBtn = document.getElementById('btnAdvanceTrack');
    if (advBtn) advBtn.addEventListener('click', function () {
      var list = getOrders();
      var target = list.find(function (o) { return o.id === current.id; });
      if (target && target.stage < TRACK_STAGES.length - 1) {
        target.stage += 1;
        var st = TRACK_STAGES[target.stage];
        var loc = st.loc.replace('Kota Tujuan', destCity).replace('Alamat Penerima', (target.customer.address || destCity));
        target.history.push({ stage: target.stage, time: nowStr(), loc: loc });
        writeJson(ORDERS_KEY, list);
        addMessage({
          type: 'order',
          title: 'Update Paket ' + target.id + ': ' + st.title,
          body: 'Lokasi terbaru: ' + loc + '.',
          orderId: target.id
        });
        showPopup({ title: st.title, message: 'Paket ' + target.id + ' kini di: ' + loc, type: target.stage === TRACK_STAGES.length - 1 ? 'success' : 'info' });
        renderTracking(target.id, 'track');
      }
    });
  }

  /* ==================== 6. INBOX & LIVE CHAT CS (SMART CHATBOT) ==================== */
  function getChat() {
    var c = readJson(CHAT_KEY, null);
    if (!c || !c.length) {
      c = [{
        from: 'bot',
        text: 'Halo! Saya Asisten CS VoltixComputer 👋\nSaya bisa bantu:\n• Cari produk & cek spek (misal: "laptop di bawah 15 juta", "spek RTX 4060")\n• Rekomendasi rakit PC sesuai budget\n• Lacak posisi paket & cek keranjang\n• Info promo voucher, ongkir & garansi\n\nAda yang bisa saya bantu hari ini?',
        time: 'Online'
      }];
      writeJson(CHAT_KEY, c);
    }
    return c;
  }

  function parseBudget(q) {
    var mJt = q.match(/(\d+(?:[.,]\d+)?)\s*(?:juta|jt)/i);
    if (mJt) return Math.round(parseFloat(mJt[1].replace(',', '.')) * 1000000);
    var mRb = q.match(/(\d+(?:[.,]\d+)?)\s*(?:ribu|rb|k)\b/i);
    if (mRb) return Math.round(parseFloat(mRb[1].replace(',', '.')) * 1000);
    return null;
  }

  function detectCategory(q) {
    var map = [
      { id: 'laptop', kw: ['laptop', 'notebook', 'rog', 'legion', 'nitro', 'vivobook'] },
      { id: 'processor', kw: ['processor', 'prosesor', 'cpu', 'intel', 'ryzen', 'core i5', 'core i7'] },
      { id: 'graphics-card', kw: ['gpu', 'vga', 'graphics', 'grafis', 'rtx', 'radeon', 'rx 7'] },
      { id: 'motherboard', kw: ['motherboard', 'mobo', 'mainboard', 'b650', 'b760', 'b550'] },
      { id: 'ram', kw: ['ram', 'ddr5', 'ddr4', 'memori', 'memory', 'vengeance', 'fury'] },
      { id: 'storage', kw: ['ssd', 'nvme', 'storage', 'penyimpanan', 'samsung 990', 'sn850', 'kingston nv2'] },
      { id: 'power-supply', kw: ['psu', 'power supply', 'rm850', '850w'] },
      { id: 'accessories', kw: ['mouse', 'keyboard', 'headset', 'aksesoris', 'aksesori', 'logitech', 'keychron', 'hyperx'] },
      { id: 'monitor', kw: ['monitor', 'layar', 'ultragear', '165hz'] },
      { id: 'networking', kw: ['router', 'wifi', 'networking', 'jaringan', 'ax82u'] }
    ];
    for (var i = 0; i < map.length; i++) {
      for (var j = 0; j < map[i].kw.length; j++) {
        if (q.indexOf(map[i].kw[j]) > -1) return map[i].id;
      }
    }
    return null;
  }

  function botReply(text) {
    var q = text.toLowerCase().trim();
    var allProds = (window.RC && RC.data && RC.data.products) ? RC.data.products : [];
    var budget = parseBudget(q);

    // 1. Order / Resi Lookup
    var orderMatch = text.match(/(VC-\d{4}-\d{4}|(?:JNE|JT|SCP|INS)\d+ID)/i);
    if (orderMatch || /lacak|paket|pesanan|resi|dimana|sampai mana|status order/.test(q)) {
      var orders = getOrders();
      var target = orderMatch
        ? orders.find(function (o) { return o.id.toUpperCase() === orderMatch[1].toUpperCase() || o.resi.toUpperCase() === orderMatch[1].toUpperCase(); })
        : orders[0];
      if (!target) {
        return { text: 'Maaf, nomor pesanan/resi "' + orderMatch[1] + '" tidak ditemukan. Anda bisa melihat daftar pesanan di tombol di bawah ini.', action: { type: 'track', label: 'Buka Lacak Pesanan' } };
      }
      var st = TRACK_STAGES[target.stage] || TRACK_STAGES[0];
      var lastHist = target.history[target.history.length - 1];
      var pct = Math.round((target.stage / (TRACK_STAGES.length - 1)) * 100);
      return {
        text: '📦 Status Pesanan ' + target.id + ' (Resi: ' + target.resi + ')\n• Status: ' + st.title + ' (' + pct + '%)\n• Lokasi Terakhir: ' + (lastHist ? lastHist.loc : st.loc) + '\n• Kurir: ' + target.courier.name + '\n\nKlik tombol di bawah untuk melihat peta rute & simulasi perpindahan paket!',
        action: { type: 'track', id: target.id, label: 'Lacak ' + target.id }
      };
    }

    // 2. Cart & Checkout
    if (/keranjang|cart|checkout|bayar sekarang|belanjaan/.test(q)) {
      var items = getCartItems();
      if (!items.length) {
        return { text: 'Keranjang belanja Anda masih kosong. Mau saya rekomendasikan laptop atau komponen PC terbaik hari ini?' };
      }
      var sub = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
      var summary = items.map(function (i) { return '• ' + i.name + ' (x' + i.qty + ') — ' + RC.formatRupiah(i.price * i.qty); }).join('\n');
      return {
        text: '🛒 Isi Keranjang Anda (' + items.length + ' produk):\n' + summary + '\n\nSubtotal: ' + RC.formatRupiah(sub) + (sub >= 500000 ? ' (Gratis Ongkir! 🎉)' : '') + '\nPakai voucher VOLTIX10 untuk diskon 10% saat checkout!',
        action: { type: 'checkout', label: 'Lanjut Checkout Sekarang' }
      };
    }

    // 3. Rakit PC Recommendation
    if (/rakit|build pc|pc gaming|komputer rakitan/.test(q)) {
      var picks = ['p005', 'p009', 'p014', 'p017', 'p019', 'p025'];
      var label = 'Mid-Range Gaming (1080p–1440p Ultra)';
      if (budget && budget >= 20000000) {
        picks = ['p008', 'p010', 'p013', 'p016', 'p018', 'p025'];
        label = 'High-End Gaming & Kreator (2K/4K Ultra)';
      }
      var buildProds = picks.map(function (id) { return RC.getProductById(id); }).filter(Boolean);
      var buildTotal = buildProds.reduce(function (s, p) { return s + RC.getCurrentPrice(p); }, 0);
      var lines = buildProds.map(function (p) { return '• ' + p.categoryName + ': ' + p.name + ' (' + RC.formatRupiah(RC.getCurrentPrice(p)) + ')'; }).join('\n');
      return {
        text: '🖥️ Rekomendasi Rakit PC — ' + label + ':\n' + lines + '\n\nEstimasi Total: ' + RC.formatRupiah(buildTotal) + '\nAnda bisa klik "+ Beli" pada komponen di bawah ini:',
        products: buildProds.slice(0, 3).map(function (p) { return p.id; })
      };
    }

    // 4. Specific Product Spec Lookup
    if (/spek|spesifikasi|detail|spec/.test(q)) {
      var specMatch = allProds.find(function (p) {
        var words = p.name.toLowerCase().split(/\s+/);
        var hits = words.filter(function (w) { return w.length > 2 && q.indexOf(w) > -1; }).length;
        return hits >= 2 || q.indexOf(p.name.toLowerCase()) > -1;
      });
      if (specMatch) {
        var specLines = Object.keys(specMatch.specs).map(function (k) { return '• ' + k + ': ' + specMatch.specs[k]; }).join('\n');
        return {
          text: '📋 Spesifikasi ' + specMatch.name + ':\n' + specLines + '\n\nHarga: ' + RC.formatRupiah(RC.getCurrentPrice(specMatch)) + ' (Stok Tersedia)',
          products: [specMatch.id]
        };
      }
    }

    // 5. Voucher / Promo / Diskon
    if (/voucher|diskon|promo|kupon|potongan|deals|flash/.test(q)) {
      var deals = allProds.filter(function (p) { return !!p.discountPrice; }).slice(0, 3);
      return {
        text: '🔥 Promo Aktif VoltixComputer:\n• Kode VOLTIX10 → Diskon 10% (maks. Rp 500.000)\n• Kode HEMAT50 → Potongan langsung Rp 50.000\n• Gratis Ongkir untuk belanja ≥ Rp 500.000!\n\nIni beberapa produk yang sedang diskon besar:',
        products: deals.map(function (p) { return p.id; })
      };
    }

    // 6. Payment / Ongkir / Garansi / Toko
    if (/pembayaran|bayar|qris|cod|transfer|va|ewallet|gopay|ovo/.test(q)) {
      return { text: '💳 Metode Pembayaran yang tersedia:\n• QRIS (semua e-wallet & m-banking)\n• Virtual Account (BCA & Mandiri)\n• E-Wallet (GoPay, OVO, DANA)\n• COD (Bayar di Tempat)\n\nSemua bisa dicoba langsung di mode Simulasi Checkout!' };
    }
    if (/ongkir|kirim|ekspedisi|kurir|jne|j&t|sicepat|instant/.test(q)) {
      return { text: '🚚 Info Pengiriman:\n• GRATIS ONGKIR untuk belanja ≥ Rp 500.000 (JNE Reguler & J&T Express)\n• Tersedia SiCepat BEST (1–2 hari) & Instant Courier (tiba hari ini)\n• Pengiriman dari Jakarta Pusat ke seluruh Indonesia dengan bubble wrap tebal.' };
    }
    if (/garansi|retur|rusak|original|ori|asli/.test(q)) {
      return { text: '🛡️ Garansi & Keaslian:\n• 100% produk original resmi distributor authorized\n• Garansi resmi 12 bulan (hingga 5–7 tahun untuk SSD & PSU tertentu)\n• Tukar baru dalam 7 hari jika ada kerusakan pabrik.' };
    }
    if (/alamat|lokasi|toko|jam buka|kontak|wa|whatsapp/.test(q)) {
      return { text: '📍 Toko VoltixComputer:\n• Alamat: Jl. Mangga Dua No. 88, Jakarta Pusat\n• Jam Buka: Senin–Minggu, 09.00–21.00 WIB\n• WhatsApp: +62 812-3456-7890\n• Email: halo@voltixcomputer.id' };
    }

    // 7. Smart Catalog Search (by category, brand, keyword, or budget)
    var catId = detectCategory(q);
    var stop = ['cari', 'mau', 'beli', 'harga', 'rekomendasi', 'yang', 'untuk', 'dibawah', 'bawah', 'maksimal', 'budget', 'juta', 'ribu', 'murah', 'terbaik', 'bagus', 'gaming', 'ada', 'dong', 'kak', 'min', 'tolong', 'produk', 'di'];
    var tokens = q.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && stop.indexOf(w) === -1 && !/^\d+$/.test(w); });

    var matched = allProds.filter(function (p) {
      if (catId && p.category !== catId) return false;
      if (budget && RC.getCurrentPrice(p) > budget) return false;
      if (!catId && tokens.length) {
        var hay = (p.name + ' ' + p.categoryName + ' ' + p.description).toLowerCase();
        return tokens.some(function (t) { return hay.indexOf(t) > -1; });
      }
      return true;
    });

    if (catId || budget || (tokens.length && matched.length > 0 && matched.length < allProds.length)) {
      if (q.indexOf('murah') > -1) matched.sort(function (a, b) { return RC.getCurrentPrice(a) - RC.getCurrentPrice(b); });
      else matched.sort(function (a, b) { return (b.badge === 'Best Seller' ? 1 : 0) - (a.badge === 'Best Seller' ? 1 : 0); });

      if (matched.length) {
        var top = matched.slice(0, 3);
        var titleMsg = 'Saya menemukan ' + matched.length + ' produk yang cocok' + (budget ? ' (budget ≤ ' + RC.formatRupiah(budget) + ')' : '') + '. Ini pilihan terbaiknya:';
        return { text: titleMsg, products: top.map(function (p) { return p.id; }) };
      }
      if (budget) {
        return { text: 'Belum ada produk di kategori tersebut di bawah ' + RC.formatRupiah(budget) + '. Coba naikkan sedikit budget-nya atau lihat semua katalog di menu Products ya!' };
      }
    }

    // 8. Greetings / Thanks
    if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|assalamualaikum)/.test(q)) {
      return { text: 'Halo kak! 😊 Ada yang bisa saya bantu? Anda bisa tanya rekomendasi produk (misal: "laptop di bawah 20 juta"), "rakit pc", "kode voucher", atau "lacak paket".' };
    }
    if (/terima kasih|makasih|thanks|thx|mantap|oke|ok\b/.test(q)) {
      return { text: 'Sama-sama kak! 🙌 Senang bisa membantu. Kalau butuh rekomendasi produk lain atau mau cek status paket, langsung chat lagi ya!' };
    }

    // 9. Helpful fallback with best sellers
    return {
      text: 'Saya belum menangkap maksud spesifiknya, tapi saya bisa bantu banyak hal! Coba ketik misalnya:\n• "Laptop di bawah 20 juta"\n• "Rakit PC gaming"\n• "Spek ASUS ROG Strix"\n• "Lacak paket saya" atau "Kode voucher"'
    };
  }

  function renderChatProductCard(pid) {
    var p = window.RC ? RC.getProductById(pid) : null;
    if (!p) return '';
    var base = window.VOLTIX_BASE || '';
    return '<div class="vc-chat-prod">' +
      '<img src="' + RC.imageUrl(p.images[0]) + '" alt="' + esc(p.name) + '" onerror="this.onerror=null;this.src=\'' + base + 'images/products/' + p.images[0] + '.svg\'">' +
      '<div class="vc-chat-prod-info">' +
        '<div class="vc-chat-prod-name">' + esc(p.name) + '</div>' +
        '<div class="vc-chat-prod-price">' + RC.formatRupiah(RC.getCurrentPrice(p)) + '</div>' +
      '</div>' +
      '<div class="d-flex gap-1 flex-shrink-0">' +
        '<a href="' + base + 'product/' + p.id + '.html" class="btn btn-outline-secondary btn-sm py-0 px-2" style="font-size:11px;">Detail</a>' +
        '<button type="button" class="btn btn-primary btn-sm py-0 px-2" style="font-size:11px;" data-add-to-cart="' + p.id + '">+ Beli</button>' +
      '</div>' +
    '</div>';
  }

  function openInbox(tab) {
    injectModals();
    var msgs = getMessages();
    msgs.forEach(function (m) { m.unread = false; });
    writeJson(MSG_KEY, msgs);
    updateMsgBadge();
    renderInbox(tab || 'messages');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('vcInboxModal')).show();
  }

  function renderInbox(activeTab, isTyping) {
    var body = document.getElementById('vcInboxBody');
    if (!body) return;
    var msgs = getMessages();
    var chat = getChat();

    var msgHtml = msgs.length ? msgs.map(function (m) {
      var ico = m.type === 'order' ? 'bi-truck text-danger' : (m.type === 'contact' ? 'bi-envelope-check text-primary' : 'bi-gift text-success');
      return '<div class="border rounded-3 p-3 mb-2 bg-white">' +
        '<div class="d-flex justify-content-between align-items-start gap-2">' +
          '<div class="fw-bold small"><i class="bi ' + ico + ' me-2"></i>' + esc(m.title) + '</div>' +
          '<small class="text-secondary flex-shrink-0" style="font-size:11px;">' + esc(m.time) + '</small>' +
        '</div>' +
        '<p class="small text-secondary mb-0 mt-1">' + esc(m.body) + '</p>' +
        (m.orderId ? '<button class="btn btn-sm btn-link text-danger p-0 mt-1 small fw-semibold" data-open-track="' + m.orderId + '">Lacak Paket ' + m.orderId + ' &rarr;</button>' : '') +
      '</div>';
    }).join('') : '<div class="text-center py-4 text-secondary small">Belum ada pesan masuk.</div>';

    var chatHtml = chat.map(function (c) {
      var prodsHtml = (c.products && c.products.length) ? c.products.map(renderChatProductCard).join('') : '';
      var actHtml = '';
      if (c.action) {
        if (c.action.type === 'track') {
          actHtml = '<button type="button" class="btn btn-sm btn-outline-danger mt-2" data-chat-track="' + esc(c.action.id || '') + '"><i class="bi bi-geo-alt-fill me-1"></i>' + esc(c.action.label) + '</button>';
        } else if (c.action.type === 'checkout') {
          actHtml = '<button type="button" class="btn btn-sm btn-primary mt-2" data-chat-checkout><i class="bi bi-credit-card me-1"></i>' + esc(c.action.label) + '</button>';
        }
      }
      return '<div class="vc-msg ' + c.from + '">' +
        esc(c.text).replace(/\n/g, '<br>') +
        prodsHtml + actHtml +
        '<small>' + esc(c.time) + '</small>' +
      '</div>';
    }).join('');

    if (isTyping) {
      chatHtml += '<div class="vc-msg bot vc-typing"><span></span><span></span><span></span></div>';
    }

    body.innerHTML =
      '<div class="d-flex justify-content-between align-items-center mb-3 gap-2">' +
        '<ul class="nav nav-pills gap-2 mb-0">' +
          '<li class="nav-item"><button class="nav-link ' + (activeTab === 'messages' ? 'active bg-danger' : 'text-dark bg-light') + ' py-1 px-3 small fw-semibold" id="inTabMsg"><i class="bi bi-inbox me-1"></i>Kotak Pesan (' + msgs.length + ')</button></li>' +
          '<li class="nav-item"><button class="nav-link ' + (activeTab === 'chat' ? 'active bg-danger' : 'text-dark bg-light') + ' py-1 px-3 small fw-semibold" id="inTabChat"><i class="bi bi-headset me-1"></i>Live Chat CS</button></li>' +
        '</ul>' +
        (activeTab === 'chat' ? '<button type="button" class="btn btn-sm btn-link text-secondary p-0 small" id="vcChatReset"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset Chat</button>' : '') +
      '</div>' +
      (activeTab === 'messages' ? msgHtml : (
        '<div class="vc-chat-box mb-3" id="vcChatBox">' + chatHtml + '</div>' +
        '<div class="d-flex flex-wrap gap-1 mb-2">' +
          '<button type="button" class="badge border bg-light text-dark" data-quick-chat="Laptop di bawah 20 juta">Laptop &lt; 20jt</button>' +
          '<button type="button" class="badge border bg-light text-dark" data-quick-chat="Rakit PC gaming">Rakit PC gaming</button>' +
          '<button type="button" class="badge border bg-light text-dark" data-quick-chat="Lacak paket saya">Lacak paket</button>' +
          '<button type="button" class="badge border bg-light text-dark" data-quick-chat="Ada kode voucher?">Kode voucher</button>' +
          '<button type="button" class="badge border bg-light text-dark" data-quick-chat="Cek keranjang saya">Cek keranjang</button>' +
        '</div>' +
        '<form class="input-group" id="vcChatForm">' +
          '<input class="form-control" id="vcChatInput" placeholder="Tanya produk, budget, rakit PC, atau lacak resi..." autocomplete="off" required>' +
          '<button class="btn btn-primary" type="submit"><i class="bi bi-send-fill"></i></button>' +
        '</form>'
      ));

    document.getElementById('inTabMsg').addEventListener('click', function () { renderInbox('messages'); });
    document.getElementById('inTabChat').addEventListener('click', function () { renderInbox('chat'); });

    var resetBtn = document.getElementById('vcChatReset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      try { localStorage.removeItem(CHAT_KEY); } catch (e) {}
      renderInbox('chat');
    });

    body.querySelectorAll('[data-open-track],[data-chat-track]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-open-track') || b.getAttribute('data-chat-track') || null;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('vcInboxModal')).hide();
        openTracking(id);
      });
    });

    body.querySelectorAll('[data-chat-checkout]').forEach(function (b) {
      b.addEventListener('click', function () {
        bootstrap.Modal.getOrCreateInstance(document.getElementById('vcInboxModal')).hide();
        openCheckout();
      });
    });

    var chatBox = document.getElementById('vcChatBox');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

    function sendUserChat(txt) {
      if (!txt) return;
      var list = getChat();
      list.push({ from: 'user', text: txt, time: nowStr() });
      writeJson(CHAT_KEY, list);
      renderInbox('chat', true);
      setTimeout(function () {
        var reply = botReply(txt);
        var list2 = getChat();
        list2.push({
          from: 'bot',
          text: reply.text,
          products: reply.products || null,
          action: reply.action || null,
          time: nowStr()
        });
        writeJson(CHAT_KEY, list2);
        renderInbox('chat', false);
      }, 550);
    }

    var cf = document.getElementById('vcChatForm');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = document.getElementById('vcChatInput');
      sendUserChat(inp.value.trim());
    });
    body.querySelectorAll('[data-quick-chat]').forEach(function (b) {
      b.addEventListener('click', function () { sendUserChat(b.getAttribute('data-quick-chat')); });
    });
  }

  /* ==================== 7. GLOBAL BINDINGS ==================== */
  window.VoltixShop = {
    openCheckout: openCheckout,
    openTracking: openTracking,
    openInbox: openInbox,
    addContactMessage: function (name, email, subject, message) {
      addMessage({
        type: 'contact',
        title: 'Pesan Terkirim: ' + (subject || 'Pertanyaan Umum'),
        body: 'Dari ' + name + ' (' + email + '): "' + message + '" — CS kami akan membalas segera.'
      });
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    getOrders();
    getMessages();
    updateMsgBadge();

    document.addEventListener('click', function (e) {
      var track = e.target.closest('[data-open-track]');
      if (track) { e.preventDefault(); openTracking(track.getAttribute('data-open-track') || null); return; }
      var inbox = e.target.closest('[data-open-inbox]');
      if (inbox) { e.preventDefault(); openInbox(inbox.getAttribute('data-open-inbox') || 'messages'); return; }
      var co = e.target.closest('[data-open-checkout]');
      if (co) { e.preventDefault(); openCheckout(); return; }
    });
  });
})();
