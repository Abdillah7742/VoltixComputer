/* VoltixComputer - App Logic (Bootstrap 5 CDN compatible) */
(function () {
  'use strict';

  var CART_KEY = 'voltixcomputer_cart';
  var WISH_KEY = 'voltixcomputer_wishlist';
  var cart = [];
  var wish = [];

  function baseUrl() { return window.VOLTIX_BASE || ''; }

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- Toast (Rich Floating Popup) ---------- */
  function showToast(message, opts) {
    if (window.VoltixPopup && window.VoltixPopup.show) {
      var cfg = typeof message === 'object' ? message : Object.assign({ title: 'VoltixComputer', message: message, type: 'info' }, opts || {});
      window.VoltixPopup.show(cfg);
      return;
    }
    var toastEl = document.getElementById('vcToast');
    var bodyEl = document.getElementById('vcToastBody');
    if (toastEl && bodyEl && window.bootstrap) {
      bodyEl.textContent = typeof message === 'string' ? message : (message.message || '');
      bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 }).show();
    }
  }

  /* ---------- Cart ---------- */
  function getCartCount() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function getCartSubtotal() {
    return cart.reduce(function (s, i) {
      var p = RC.getProductById(i.id);
      return p ? s + RC.getCurrentPrice(p) * i.qty : s;
    }, 0);
  }
  function updateCartBadge() {
    var count = getCartCount();
    document.querySelectorAll('.cart-count').forEach(function (el) {
      el.textContent = count;
      el.classList.toggle('d-none', count === 0);
    });
  }
  function saveCart() { writeJson(CART_KEY, cart); updateCartBadge(); renderCart(); }
  function openCart() {
    var el = document.getElementById('cartOffcanvas');
    if (el && window.bootstrap) bootstrap.Offcanvas.getOrCreateInstance(el).show();
  }

  function renderCart() {
    var container = document.getElementById('cartItems');
    var subtotalEl = document.getElementById('cartSubtotal');
    if (!container) return;
    if (cart.length === 0) {
      container.innerHTML =
        '<div class="text-center py-5 text-secondary">' +
        '<i class="bi bi-bag display-4 d-block mb-3 opacity-50"></i>' +
        '<p class="mb-3">Keranjang belanja Anda kosong</p>' +
        '<a href="' + baseUrl() + 'products.html" class="btn btn-primary btn-sm">Mulai Belanja</a></div>';
      if (subtotalEl) subtotalEl.textContent = RC.formatRupiah(0);
      return;
    }
    var html = '';
    cart.forEach(function (item) {
      var p = RC.getProductById(item.id);
      if (!p) return;
      html +=
        '<div class="d-flex gap-3 align-items-center border-bottom pb-3 mb-3">' +
        '<img src="' + RC.imageUrl(p.images[0]) + '" alt="' + p.name + '" width="64" height="64" class="rounded bg-light p-1 flex-shrink-0" style="object-fit:contain" onerror="this.src=\'' + baseUrl() + 'images/products/placeholder.svg\'">' +
        '<div class="flex-grow-1" style="min-width:0">' +
        '<div class="fw-semibold text-truncate small">' + p.name + '</div>' +
        '<div class="text-secondary" style="font-size:12px;">' + p.categoryName + '</div>' +
        '<div class="fw-bold text-danger small mt-1">' + RC.formatRupiah(RC.getCurrentPrice(p)) + '</div>' +
        '<div class="d-flex align-items-center justify-content-between mt-2">' +
        '<div class="btn-group btn-group-sm">' +
        '<button class="btn btn-outline-secondary" onclick="Cart.changeQty(\'' + p.id + '\',' + (item.qty - 1) + ')">−</button>' +
        '<span class="btn btn-outline-secondary disabled text-dark fw-semibold">' + item.qty + '</span>' +
        '<button class="btn btn-outline-secondary" onclick="Cart.changeQty(\'' + p.id + '\',' + (item.qty + 1) + ')">+</button></div>' +
        '<button class="btn btn-sm btn-link text-danger p-0" onclick="Cart.remove(\'' + p.id + '\')" aria-label="Hapus"><i class="bi bi-trash"></i></button>' +
        '</div></div></div>';
    });
    container.innerHTML = html;
    if (subtotalEl) subtotalEl.textContent = RC.formatRupiah(getCartSubtotal());
  }

  window.Cart = {
    add: function (id, qty) {
      qty = qty || 1;
      var ex = cart.find(function (i) { return i.id === id; });
      if (ex) ex.qty += qty; else cart.push({ id: id, qty: qty });
      saveCart();
      var added = RC.getProductById(id);
      showToast({
        title: 'Ditambahkan ke Keranjang',
        message: (added ? added.name : 'Produk') + ' berhasil masuk keranjang.',
        type: 'cart',
        actionLabel: 'Checkout Sekarang',
        onAction: function () { if (window.VoltixShop) window.VoltixShop.openCheckout(); }
      });
      openCart();
    },
    remove: function (id) { cart = cart.filter(function (i) { return i.id !== id; }); saveCart(); },
    changeQty: function (id, qty) {
      var item = cart.find(function (i) { return i.id === id; });
      if (!item) return;
      if (qty < 1) { this.remove(id); return; }
      item.qty = qty; saveCart();
    },
    clear: function () { cart = []; saveCart(); }
  };

  /* ---------- Wishlist ---------- */
  function syncWish() {
    document.querySelectorAll('[data-wish]').forEach(function (btn) {
      var on = wish.indexOf(btn.getAttribute('data-wish')) > -1;
      btn.classList.toggle('active', on);
      var i = btn.querySelector('i');
      if (i) i.className = on ? 'bi bi-heart-fill' : 'bi bi-heart';
    });
    document.querySelectorAll('.wish-count').forEach(function (el) {
      el.textContent = wish.length;
      el.classList.toggle('d-none', wish.length === 0);
    });
  }
  function toggleWish(id) {
    var idx = wish.indexOf(id);
    if (idx > -1) { wish.splice(idx, 1); showToast({ title: 'Wishlist', message: 'Produk dihapus dari wishlist.', type: 'warning' }); }
    else { wish.push(id); showToast({ title: 'Disimpan ke Wishlist', message: 'Produk ditambahkan ke daftar wishlist Anda.', type: 'success' }); }
    writeJson(WISH_KEY, wish);
    syncWish();
  }

  /* ---------- Card rendering (matches static cards) ---------- */
  function ratingFor(p) {
    var n = parseInt(p.id.slice(1), 10);
    return { r: 4.3 + ((n * 5) % 7) / 10, rv: 90 + (n * 137) % 1800 };
  }
  function fmtReviews(n) { return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
  function stars(r) {
    var full = Math.floor(r), half = (r - full) >= 0.5, out = '', i;
    for (i = 0; i < full; i++) out += '<i class="bi bi-star-fill"></i>';
    if (half) { out += '<i class="bi bi-star-half"></i>'; full++; }
    for (i = full; i < 5; i++) out += '<i class="bi bi-star"></i>';
    return out;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function cardHtml(p) {
    var rt = ratingFor(p), disc = RC.getDiscountPercent(p), tag = '';
    if (disc > 0) tag = '<span class="vc-ptag">-' + disc + '%</span>';
    else if (p.badge === 'New Arrival') tag = '<span class="vc-ptag dark">NEW</span>';
    var price = RC.formatRupiah(RC.getCurrentPrice(p));
    var old = p.discountPrice ? '<s>' + RC.formatRupiah(p.price) + '</s>' : '';
    var url = baseUrl() + 'product/' + p.id + '.html';
    return '<div class="col"><article class="vc-pcard">' +
      '<button class="vc-wish" data-wish="' + p.id + '" aria-label="Tambah ke wishlist"><i class="bi bi-heart"></i></button>' + tag +
      '<a href="' + url + '" class="vc-pimg"><img src="' + RC.imageUrl(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.src=\'' + baseUrl() + 'images/products/placeholder.svg\'"></a>' +
      '<div class="vc-pbody"><a href="' + url + '" class="vc-pname">' + esc(p.name) + '</a>' +
      '<p class="vc-pdesc">' + esc(p.description) + '</p>' +
      '<div class="vc-pfoot"><div class="vc-price">' + old + price + '</div>' +
      '<button class="vc-cartbtn" data-add-to-cart="' + p.id + '" aria-label="Tambah ke keranjang"><i class="bi bi-cart-plus"></i></button></div>' +
      '<div class="vc-rating">' + stars(rt.r) + '<span>(' + fmtReviews(rt.rv) + ')</span></div></div></article></div>';
  }

  /* ---------- Header search ---------- */
  function initSearch() {
    document.querySelectorAll('.vc-nav-search').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input');
        if (input && input.value.trim()) {
          window.location.href = baseUrl() + 'products.html?search=' + encodeURIComponent(input.value.trim());
        }
      });
    });
  }

  /* ---------- Products page ---------- */
  function initProductsPage() {
    var grid = document.getElementById('productsGrid');
    if (!grid || !window.RC) return;

    var PER_PAGE = 10;
    var state = { categories: [], search: '', maxPrice: 50000000, minPrice: 0, sort: 'default', page: 1, deals: false, wishlist: false };
    var params = new URLSearchParams(window.location.search);
    if (params.get('category')) state.categories = [params.get('category')];
    if (params.get('search')) state.search = params.get('search');
    if (params.get('deals')) state.deals = true;
    if (params.get('wishlist')) state.wishlist = true;

    var searchInput = document.getElementById('productsSearch');
    var sortSelect = document.getElementById('sortSelect');
    var priceRange = document.getElementById('priceRangeMax');
    var priceDisplay = document.getElementById('priceMaxDisplay');
    var minInput = document.getElementById('priceMinInput');
    var maxInput = document.getElementById('priceMaxInput');
    var priceApply = document.getElementById('priceApply');
    var resetBtn = document.getElementById('filterReset');
    var resultInfo = document.getElementById('resultInfo');
    var noResults = document.getElementById('noResults');
    var pagination = document.getElementById('pagination');

    if (searchInput && state.search) searchInput.value = state.search;
    document.querySelectorAll('#categoryFilters input[type="checkbox"]').forEach(function (cb) {
      if (state.categories.indexOf(cb.value) > -1) cb.checked = true;
      cb.addEventListener('change', function () {
        state.categories = Array.from(document.querySelectorAll('#categoryFilters input:checked')).map(function (c) { return c.value; });
        state.page = 1; render();
      });
    });
    if (searchInput) searchInput.addEventListener('input', function () { state.search = searchInput.value.trim(); state.page = 1; render(); });
    if (sortSelect) sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; state.page = 1; render(); });
    if (priceRange) priceRange.addEventListener('input', function () {
      var val = parseInt(priceRange.value, 10);
      if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(val);
      if (maxInput) maxInput.value = val;
      state.maxPrice = val; state.page = 1; render();
    });
    if (priceApply) priceApply.addEventListener('click', function () {
      state.minPrice = parseInt(minInput.value, 10) || 0;
      state.maxPrice = parseInt(maxInput.value, 10) || 50000000;
      if (priceRange) priceRange.value = Math.min(state.maxPrice, 50000000);
      if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(state.maxPrice);
      state.page = 1; render();
    });
    if (resetBtn) resetBtn.addEventListener('click', function () {
      state = { categories: [], search: '', maxPrice: 50000000, minPrice: 0, sort: 'default', page: 1, deals: false, wishlist: false };
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'default';
      if (minInput) minInput.value = 0;
      if (maxInput) maxInput.value = 50000000;
      if (priceRange) priceRange.value = 50000000;
      if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(50000000);
      document.querySelectorAll('#categoryFilters input').forEach(function (c) { c.checked = false; });
      render();
    });

    function render() {
      var list = RC.data.products.filter(function (p) {
        if (state.categories.length && state.categories.indexOf(p.category) === -1) return false;
        if (state.deals && !p.discountPrice) return false;
        if (state.wishlist && wish.indexOf(p.id) === -1) return false;
        var price = RC.getCurrentPrice(p);
        if (price < state.minPrice || price > state.maxPrice) return false;
        if (state.search) {
          var q = state.search.toLowerCase();
          if ((p.name + ' ' + p.categoryName + ' ' + p.description).toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
      });
      if (state.sort === 'price-asc') list.sort(function (a, b) { return RC.getCurrentPrice(a) - RC.getCurrentPrice(b); });
      else if (state.sort === 'price-desc') list.sort(function (a, b) { return RC.getCurrentPrice(b) - RC.getCurrentPrice(a); });
      else if (state.sort === 'newest') list.sort(function (a, b) { return (b.badge === 'New Arrival' ? 1 : 0) - (a.badge === 'New Arrival' ? 1 : 0); });

      var total = list.length, totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
      if (state.page > totalPages) state.page = totalPages;
      var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

      var label = state.deals ? ' (Deals)' : (state.wishlist ? ' (Wishlist)' : '');
      if (resultInfo) resultInfo.textContent = 'Menampilkan ' + slice.length + ' dari ' + total + ' produk' + label;
      if (noResults) noResults.classList.toggle('d-none', total > 0);
      grid.className = 'row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3';
      grid.innerHTML = slice.map(cardHtml).join('');
      syncWish();

      if (pagination) {
        if (totalPages <= 1) { pagination.innerHTML = ''; return; }
        var h = '<ul class="pagination justify-content-center mb-0">';
        h += '<li class="page-item ' + (state.page === 1 ? 'disabled' : '') + '"><button class="page-link" data-page="' + (state.page - 1) + '">&laquo;</button></li>';
        for (var i = 1; i <= totalPages; i++) h += '<li class="page-item ' + (i === state.page ? 'active' : '') + '"><button class="page-link" data-page="' + i + '">' + i + '</button></li>';
        h += '<li class="page-item ' + (state.page === totalPages ? 'disabled' : '') + '"><button class="page-link" data-page="' + (state.page + 1) + '">&raquo;</button></li></ul>';
        pagination.innerHTML = h;
        pagination.querySelectorAll('[data-page]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var next = parseInt(btn.getAttribute('data-page'), 10);
            if (next >= 1 && next <= totalPages) { state.page = next; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
          });
        });
      }
    }
    render();
  }

  /* ---------- Product detail qty ---------- */
  function initQtySelector() {
    var dec = document.getElementById('qtyDec'), inc = document.getElementById('qtyInc');
    var input = document.getElementById('qtyInput'), addBtn = document.getElementById('addToCartBtn');
    if (!dec || !inc || !input) return;
    function sync() {
      var v = Math.max(1, parseInt(input.value, 10) || 1);
      input.value = v;
      if (addBtn) addBtn.setAttribute('data-qty', String(v));
    }
    dec.addEventListener('click', function () { input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1); sync(); });
    inc.addEventListener('click', function () { input.value = (parseInt(input.value, 10) || 1) + 1; sync(); });
    input.addEventListener('change', sync);
  }

  /* ---------- Forms ---------- */
  function initForms() {
    document.querySelectorAll('.newsletter-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="email"]');
        if (!input || !input.value.trim()) return;
        input.value = '';
        showToast({ title: 'Berhasil Berlangganan!', message: 'Terima kasih telah bergabung di VoltixComputer+. Gunakan voucher VOLTIX10 saat checkout!', type: 'success' });
      });
    });
    var cf = document.getElementById('contactForm');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.getElementById('contactFormMsg');
      var n = cf.querySelector('[name="name"]'), em = cf.querySelector('[name="email"]'), m = cf.querySelector('[name="message"]');
      if (!n.value.trim() || !em.value.trim() || !m.value.trim()) {
        if (msg) msg.innerHTML = '<div class="alert alert-danger mt-3 mb-0">Mohon lengkapi semua field yang wajib diisi.</div>';
        return;
      }
      var subj = cf.querySelector('[name="subject"]');
      if (window.VoltixShop && window.VoltixShop.addContactMessage) {
        window.VoltixShop.addContactMessage(n.value.trim(), em.value.trim(), subj ? subj.value.trim() : '', m.value.trim());
      }
      showToast({
        title: 'Pesan Terkirim!',
        message: 'Pesan Anda tersimpan di Kotak Pesan. CS VoltixComputer akan segera membalas.',
        type: 'success',
        actionLabel: 'Lihat Pesan',
        onAction: function () { if (window.VoltixShop) window.VoltixShop.openInbox('messages'); }
      });
      if (msg) msg.innerHTML = '<div class="alert alert-success mt-3 mb-0">Terima kasih, <strong>' + esc(n.value.trim()) + '</strong>! Pesan Anda telah tersimpan di Kotak Pesan.</div>';
      cf.reset();
    });
  }

  /* ---------- Flash countdown (persisted end time) ---------- */
  function initCountdown() {
    var boxes = document.querySelectorAll('[data-countdown]');
    if (!boxes.length) return;
    var KEY = 'voltix_flash_end';
    var end = parseInt(localStorage.getItem(KEY) || '0', 10);
    function ensure() {
      if (!end || end < Date.now()) {
        end = Date.now() + (12 * 3600 + 36 * 60 + 18) * 1000;
        try { localStorage.setItem(KEY, String(end)); } catch (e) {}
      }
    }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      ensure();
      var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      var parts = { h: pad(Math.floor(left / 3600)), m: pad(Math.floor(left % 3600 / 60)), s: pad(left % 60) };
      boxes.forEach(function (box) {
        Object.keys(parts).forEach(function (k) {
          var el = box.querySelector('[data-cd="' + k + '"]');
          if (el && el.textContent !== parts[k]) el.textContent = parts[k];
        });
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    cart = readJson(CART_KEY);
    wish = readJson(WISH_KEY);
    updateCartBadge();
    renderCart();
    syncWish();

    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add-to-cart]');
      if (add) {
        e.preventDefault();
        window.Cart.add(add.getAttribute('data-add-to-cart'), parseInt(add.getAttribute('data-qty'), 10) || 1);
        return;
      }
      var w = e.target.closest('[data-wish]');
      if (w) { e.preventDefault(); toggleWish(w.getAttribute('data-wish')); return; }
      var soon = e.target.closest('[data-soon]');
      if (soon) { e.preventDefault(); showToast('Fitur ini akan segera hadir'); }
    });

    var checkout = document.getElementById('cartCheckout');
    if (checkout) checkout.addEventListener('click', function () {
      if (cart.length === 0) {
        showToast({ title: 'Keranjang Kosong', message: 'Tambahkan produk terlebih dahulu sebelum checkout.', type: 'warning' });
        return;
      }
      if (window.VoltixShop && window.VoltixShop.openCheckout) {
        window.VoltixShop.openCheckout();
      }
    });

    initSearch();
    initProductsPage();
    initQtySelector();
    initForms();
    initCountdown();
    initReveal();
  });
})();
