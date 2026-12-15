/* VoltixComputer - Unified App Logic (Bootstrap 5 CDN Compatible) */
(function () {
  'use strict';

  var STORAGE_KEY = 'voltixcomputer_cart';
  var cart = [];

  function baseUrl() {
    return window.VOLTIX_BASE || '';
  }

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      cart = raw ? JSON.parse(raw) : [];
    } catch (e) {
      cart = [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {}
    updateCartBadge();
    renderCartOffcanvas();
  }

  function getCartCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function getCartSubtotal() {
    return cart.reduce(function (sum, item) {
      var p = RC.getProductById(item.id);
      return p ? sum + RC.getCurrentPrice(p) * item.qty : sum;
    }, 0);
  }

  function updateCartBadge() {
    var count = getCartCount();
    document.querySelectorAll('.cart-count').forEach(function (el) {
      el.textContent = count;
      el.classList.toggle('d-none', count === 0);
    });
  }

  function showToast(message) {
    var toastEl = document.getElementById('vcToast');
    var bodyEl = document.getElementById('vcToastBody');
    if (toastEl && bodyEl && window.bootstrap) {
      bodyEl.textContent = message;
      var toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 });
      toast.show();
    }
  }

  function openCart() {
    var el = document.getElementById('cartOffcanvas');
    if (el && window.bootstrap) {
      bootstrap.Offcanvas.getOrCreateInstance(el).show();
    }
  }

  function renderCartOffcanvas() {
    var container = document.getElementById('cartItems');
    var subtotalEl = document.getElementById('cartSubtotal');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML =
        '<div class="text-center py-5 text-secondary">' +
          '<i class="bi bi-cart3 display-4 d-block mb-3 opacity-50"></i>' +
          '<p class="mb-3">Keranjang belanja Anda kosong</p>' +
          '<a href="' + baseUrl() + 'products.html" class="btn btn-primary btn-sm">Mulai Belanja</a>' +
        '</div>';
      if (subtotalEl) subtotalEl.textContent = RC.formatRupiah(0);
      return;
    }

    var html = '';
    cart.forEach(function (item) {
      var p = RC.getProductById(item.id);
      if (!p) return;
      html +=
        '<div class="d-flex gap-3 align-items-center border-bottom pb-3 mb-3">' +
          '<img src="' + RC.imageUrl(p.images[0]) + '" alt="' + p.name + '" width="64" height="64" class="rounded bg-light p-1 object-fit-contain flex-shrink-0" onerror="this.src=\'' + baseUrl() + 'images/products/placeholder.svg\'">' +
          '<div class="flex-grow-1 min-w-0">' +
            '<div class="fw-semibold text-truncate small">' + p.name + '</div>' +
            '<div class="text-secondary" style="font-size:12px;">' + p.categoryName + '</div>' +
            '<div class="fw-bold text-danger small mt-1">' + RC.formatRupiah(RC.getCurrentPrice(p)) + '</div>' +
            '<div class="d-flex align-items-center justify-content-between mt-2">' +
              '<div class="btn-group btn-group-sm">' +
                '<button class="btn btn-outline-secondary" onclick="Cart.changeQty(\'' + p.id + '\',' + (item.qty - 1) + ')">−</button>' +
                '<span class="btn btn-outline-secondary disabled text-dark fw-semibold">' + item.qty + '</span>' +
                '<button class="btn btn-outline-secondary" onclick="Cart.changeQty(\'' + p.id + '\',' + (item.qty + 1) + ')">+</button>' +
              '</div>' +
              '<button class="btn btn-sm btn-link text-danger p-0" onclick="Cart.remove(\'' + p.id + '\')" aria-label="Hapus"><i class="bi bi-trash"></i></button>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    container.innerHTML = html;
    if (subtotalEl) subtotalEl.textContent = RC.formatRupiah(getCartSubtotal());
  }

  window.Cart = {
    add: function (id, qty) {
      qty = qty || 1;
      var existing = cart.find(function (i) { return i.id === id; });
      if (existing) existing.qty += qty;
      else cart.push({ id: id, qty: qty });
      saveCart();
      showToast('Produk ditambahkan ke keranjang');
      openCart();
    },
    remove: function (id) {
      cart = cart.filter(function (i) { return i.id !== id; });
      saveCart();
    },
    changeQty: function (id, qty) {
      var item = cart.find(function (i) { return i.id === id; });
      if (!item) return;
      if (qty < 1) { this.remove(id); return; }
      item.qty = qty;
      saveCart();
    },
    clear: function () {
      cart = [];
      saveCart();
    }
  };

  /* Global Search in Navbar */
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

  /* Products Catalog Page */
  function initProductsPage() {
    var grid = document.getElementById('productsGrid');
    if (!grid || !window.RC) return;

    var PER_PAGE = 9;
    var state = { categories: [], search: '', maxPrice: 50000000, minPrice: 0, sort: 'default', page: 1 };

    var params = new URLSearchParams(window.location.search);
    if (params.get('category')) state.categories = [params.get('category')];
    if (params.get('search')) state.search = params.get('search');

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
        state.page = 1;
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value.trim();
        state.page = 1;
        render();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        state.page = 1;
        render();
      });
    }
    if (priceRange) {
      priceRange.addEventListener('input', function () {
        var val = parseInt(priceRange.value, 10);
        if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(val);
        if (maxInput) maxInput.value = val;
        state.maxPrice = val;
        state.page = 1;
        render();
      });
    }
    if (priceApply) {
      priceApply.addEventListener('click', function () {
        state.minPrice = parseInt(minInput.value, 10) || 0;
        state.maxPrice = parseInt(maxInput.value, 10) || 50000000;
        if (priceRange) priceRange.value = Math.min(state.maxPrice, 50000000);
        if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(state.maxPrice);
        state.page = 1;
        render();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state = { categories: [], search: '', maxPrice: 50000000, minPrice: 0, sort: 'default', page: 1 };
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'default';
        if (minInput) minInput.value = 0;
        if (maxInput) maxInput.value = 50000000;
        if (priceRange) priceRange.value = 50000000;
        if (priceDisplay) priceDisplay.textContent = RC.formatRupiah(50000000);
        document.querySelectorAll('#categoryFilters input').forEach(function (c) { c.checked = false; });
        render();
      });
    }

    function render() {
      var list = RC.data.products.filter(function (p) {
        if (state.categories.length && state.categories.indexOf(p.category) === -1) return false;
        var price = RC.getCurrentPrice(p);
        if (price < state.minPrice || price > state.maxPrice) return false;
        if (state.search) {
          var q = state.search.toLowerCase();
          var hay = (p.name + ' ' + p.categoryName + ' ' + p.description).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (state.sort === 'price-asc') list.sort(function (a, b) { return RC.getCurrentPrice(a) - RC.getCurrentPrice(b); });
      else if (state.sort === 'price-desc') list.sort(function (a, b) { return RC.getCurrentPrice(b) - RC.getCurrentPrice(a); });
      else if (state.sort === 'newest') list.sort(function (a, b) { return (b.badge === 'New Arrival' ? 1 : 0) - (a.badge === 'New Arrival' ? 1 : 0); });

      var total = list.length;
      var totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
      if (state.page > totalPages) state.page = totalPages;
      var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

      if (resultInfo) resultInfo.textContent = 'Menampilkan ' + slice.length + ' dari ' + total + ' produk';
      if (noResults) noResults.classList.toggle('d-none', total > 0);

      grid.innerHTML = slice.map(function (p) {
        var disc = RC.getDiscountPercent(p);
        var badgeHtml = '';
        if (p.badge === 'Best Seller') badgeHtml += '<span class="badge bg-danger position-absolute top-0 start-0 m-2">Best Seller</span>';
        else if (p.badge === 'New Arrival') badgeHtml += '<span class="badge bg-dark position-absolute top-0 start-0 m-2">New Arrival</span>';
        if (disc > 0) badgeHtml += '<span class="badge bg-warning text-dark position-absolute top-0 end-0 m-2">-' + disc + '%</span>';

        var priceHtml = p.discountPrice
          ? '<span class="fw-bold text-danger">' + RC.formatRupiah(p.discountPrice) + '</span> <small class="text-decoration-line-through text-secondary">' + RC.formatRupiah(p.price) + '</small>'
          : '<span class="fw-bold text-danger">' + RC.formatRupiah(p.price) + '</span>';

        return (
          '<div class="col">' +
            '<div class="card h-100 vc-card position-relative">' +
              badgeHtml +
              '<a href="' + baseUrl() + 'product/' + p.id + '.html" class="vc-product-img">' +
                '<img src="' + RC.imageUrl(p.images[0]) + '" alt="' + p.name + '" loading="lazy" onerror="this.src=\'' + baseUrl() + 'images/products/placeholder.svg\'">' +
              '</a>' +
              '<div class="card-body d-flex flex-column">' +
                '<small class="text-secondary text-uppercase fw-semibold" style="font-size:11px;">' + p.categoryName + '</small>' +
                '<a href="' + baseUrl() + 'product/' + p.id + '.html" class="text-decoration-none text-dark fw-bold mt-1 mb-2">' + p.name + '</a>' +
                '<div class="mb-2">' + priceHtml + '</div>' +
                '<div class="text-success small mb-3"><i class="bi bi-check-circle-fill me-1"></i>Tersedia</div>' +
                '<div class="mt-auto d-flex gap-2">' +
                  '<a href="' + baseUrl() + 'product/' + p.id + '.html" class="btn btn-outline-secondary btn-sm flex-fill">Detail</a>' +
                  '<button class="btn btn-primary btn-sm flex-fill" data-add-to-cart="' + p.id + '"><i class="bi bi-cart-plus me-1"></i>Beli</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      if (pagination) {
        if (totalPages <= 1) { pagination.innerHTML = ''; return; }
        var pHtml = '<ul class="pagination justify-content-center mb-0">';
        pHtml += '<li class="page-item ' + (state.page === 1 ? 'disabled' : '') + '"><button class="page-link" data-page="' + (state.page - 1) + '">&laquo;</button></li>';
        for (var i = 1; i <= totalPages; i++) {
          pHtml += '<li class="page-item ' + (i === state.page ? 'active' : '') + '"><button class="page-link" data-page="' + i + '">' + i + '</button></li>';
        }
        pHtml += '<li class="page-item ' + (state.page === totalPages ? 'disabled' : '') + '"><button class="page-link" data-page="' + (state.page + 1) + '">&raquo;</button></li></ul>';
        pagination.innerHTML = pHtml;
        pagination.querySelectorAll('[data-page]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var next = parseInt(btn.getAttribute('data-page'), 10);
            if (next >= 1 && next <= totalPages) {
              state.page = next;
              render();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          });
        });
      }
    }

    render();
  }

  /* Quantity Selector (Product Detail) */
  function initQtySelector() {
    var dec = document.getElementById('qtyDec');
    var inc = document.getElementById('qtyInc');
    var input = document.getElementById('qtyInput');
    var addBtn = document.getElementById('addToCartBtn');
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

  /* Newsletter & Contact Forms */
  function initForms() {
    document.querySelectorAll('.newsletter-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="email"]');
        if (!input || !input.value.trim()) return;
        input.value = '';
        showToast('Terima kasih telah berlangganan newsletter VoltixComputer!');
      });
    });

    var contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = document.getElementById('contactFormMsg');
        var name = contactForm.querySelector('[name="name"]');
        var email = contactForm.querySelector('[name="email"]');
        var message = contactForm.querySelector('[name="message"]');
        if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
          if (msg) msg.innerHTML = '<div class="alert alert-danger mt-3 mb-0">Mohon lengkapi semua field yang wajib diisi.</div>';
          return;
        }
        if (msg) msg.innerHTML = '<div class="alert alert-success mt-3 mb-0">Terima kasih, <strong>' + name.value.trim() + '</strong>! Pesan Anda telah kami terima. Tim VoltixComputer akan menghubungi Anda dalam 1x24 jam.</div>';
        contactForm.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadCart();
    updateCartBadge();
    renderCartOffcanvas();

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;
      e.preventDefault();
      var id = btn.getAttribute('data-add-to-cart');
      var qty = parseInt(btn.getAttribute('data-qty'), 10) || 1;
      window.Cart.add(id, qty);
    });

    var checkoutBtn = document.getElementById('cartCheckout');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        if (cart.length === 0) showToast('Keranjang masih kosong');
        else showToast('Checkout demo: silakan hubungi WhatsApp VoltixComputer untuk pemesanan');
      });
    }

    initSearch();
    initProductsPage();
    initQtySelector();
    initForms();
  });
})();
