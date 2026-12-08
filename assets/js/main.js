/* ==========================================================================
   W7 — NỘI THẤT ĐỨC MINH (Interactive Engine)
   Features:
   - Scroll reading progress hairline & sticky nav elevation
   - Multi-slide Hero Banner with Ken Burns, progress bar, swipe & pause-on-hover
   - Reusable responsive carousels (Projects Gallery, Press, Video Clips)
   - Instant Live Product Search with jump & Quick View
   - Category Tab Filtering + "Xem tất cả" expand animation
   - Product Quick View Modal, News Article Reader Modal, Video Lightbox, Policy Modal
   - Interactive Slide-Over Shopping Cart Drawer (localStorage + demo checkout)
   - Demo Order Tracking Modal (DM-202608 / DM-202612)
   - Scroll Reveal Observer & Animated Stat Counters & Left-Side Section Dots
   ========================================================================== */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatVND = (num) => {
    if (!num || isNaN(num)) return 'Liên hệ';
    return Number(num).toLocaleString('vi-VN') + ' ₫';
  };

  /* ------------------------------------------------------------------------
     1. TOAST NOTIFICATION
     ------------------------------------------------------------------------ */
  const toastEl = $('#apToast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2800);
  }

  /* ------------------------------------------------------------------------
     2. SCROLL PROGRESS + STICKY NAV + BACK TO TOP + SIDE DOTS
     ------------------------------------------------------------------------ */
  const progressBar = $('#apScrollProgress');
  const navBar = $('#apNavBar');
  const backToTopBtn = $('#apBackToTop');
  const sideDots = $$('.ap-side-dot');
  const navLinks = $$('.ap-nav-link');

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) progressBar.style.width = pct + '%';
    if (navBar) navBar.classList.toggle('is-stuck', scrollTop > 130);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', scrollTop > 420);

    // Highlight active section in side dots & navbar
    const sections = ['#ghe-van-phong', '#ban-van-phong', '#cafe-san-vuon', '#ban-ghe-gaming', '#du-an-thuc-te', '#tin-tuc'];
    let activeId = '';
    for (const id of sections) {
      const el = $(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= 240 && rect.bottom > 120) {
        activeId = id;
        break;
      }
    }
    sideDots.forEach((d) => d.classList.toggle('is-active', d.getAttribute('href') === activeId));
    navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === activeId));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     3. HERO MULTI-SLIDE BANNER (Auto-play + Progress + Touch Swipe)
     ------------------------------------------------------------------------ */
  function initHeroSlider() {
    const hero = $('#apHeroSlider');
    if (!hero) return;
    const slides = $$('.ap-hero-slide', hero);
    const dots = $$('.ap-hero-dot', hero);
    const prevBtn = $('#apHeroPrev');
    const nextBtn = $('#apHeroNext');
    const prog = $('#apHeroProgress');
    if (slides.length <= 1) return;

    let current = 0;
    const DURATION = 6000;
    let rafId = null;
    let startTime = performance.now();
    let paused = false;
    let elapsedBeforePause = 0;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === current);
        d.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });
      startTime = performance.now();
      elapsedBeforePause = 0;
      if (prog) prog.style.width = '0%';
    }

    function tick(now) {
      if (!paused) {
        const elapsed = now - startTime + elapsedBeforePause;
        const ratio = Math.min(1, elapsed / DURATION);
        if (prog) prog.style.width = (ratio * 100).toFixed(2) + '%';
        if (elapsed >= DURATION) {
          goTo(current + 1);
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);

    hero.addEventListener('mouseenter', () => {
      if (!paused) {
        paused = true;
        elapsedBeforePause += performance.now() - startTime;
      }
    });

    hero.addEventListener('mouseleave', () => {
      if (paused) {
        paused = false;
        startTime = performance.now();
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
    dots.forEach((dot, idx) => dot.addEventListener('click', () => goTo(idx)));

    // Touch swipe
    let touchX = 0;
    hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) goTo(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. REUSABLE RESPONSIVE CAROUSEL (Projects, Press, Videos)
     ------------------------------------------------------------------------ */
  function initCarousel({ rootSel, desktopCols = 4, tabletCols = 2, mobileCols = 1, autoMs = 5000 }) {
    const root = $(rootSel);
    if (!root) return;
    const track = $('.ap-slider-track', root);
    const items = Array.from(track ? track.children : []);
    const prev = $('.ap-carousel-prev', root);
    const next = $('.ap-carousel-next', root);
    const dotsWrap = $('.ap-carousel-dots', root);
    if (!track || !items.length) return;

    let index = 0;
    let timer = null;

    function visibleCols() {
      if (window.innerWidth <= 600) return mobileCols;
      if (window.innerWidth <= 960) return tabletCols;
      return desktopCols;
    }

    function maxIndex() {
      return Math.max(0, items.length - visibleCols());
    }

    function buildDots() {
      if (!dotsWrap) return;
      const count = maxIndex() + 1;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ap-dot-btn' + (i === index ? ' is-active' : '');
        b.setAttribute('aria-label', 'Slide ' + (i + 1));
        b.addEventListener('click', () => {
          go(i);
          restartAuto();
        });
        dotsWrap.appendChild(b);
      }
    }

    function go(target) {
      const max = maxIndex();
      if (target > max) index = 0;
      else if (target < 0) index = max;
      else index = target;

      const cardWidth = items[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap) || 20;
      track.style.transform = `translate3d(-${index * (cardWidth + gap)}px, 0, 0)`;

      if (dotsWrap) {
        $$('.ap-dot-btn', dotsWrap).forEach((d, i) => d.classList.toggle('is-active', i === index));
      }
    }

    function restartAuto() {
      clearInterval(timer);
      if (autoMs > 0 && maxIndex() > 0) {
        timer = setInterval(() => go(index + 1), autoMs);
      }
    }

    if (prev) prev.addEventListener('click', () => { go(index - 1); restartAuto(); });
    if (next) next.addEventListener('click', () => { go(index + 1); restartAuto(); });

    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restartAuto);

    let touchX = 0;
    track.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) {
        go(dx < 0 ? index + 1 : index - 1);
        restartAuto();
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (index > maxIndex()) index = maxIndex();
      buildDots();
      go(index);
    });

    buildDots();
    go(0);
    restartAuto();
  }

  /* ------------------------------------------------------------------------
     5. COLLECT ALL PRODUCTS FROM DOM FOR SEARCH, QUICK VIEW & CART
     ------------------------------------------------------------------------ */
  const allProducts = [];

  function indexProducts() {
    $$('.ap-product-card').forEach((card) => {
      const prod = {
        id: card.dataset.id,
        name: card.dataset.name,
        category: card.dataset.category,
        subcat: card.dataset.subcat,
        price: Number(card.dataset.price || 0),
        oldPrice: Number(card.dataset.oldPrice || 0),
        discount: card.dataset.discount || '',
        img: card.dataset.img,
        specs: (card.dataset.specs || '').split('|').filter(Boolean),
        cardEl: card
      };
      allProducts.push(prod);
    });
  }

  /* ------------------------------------------------------------------------
     6. CATEGORY SUB-TAB FILTERING & "XEM TẤT CẢ"
     ------------------------------------------------------------------------ */
  function initCategoryTabs() {
    $$('.ap-product-section').forEach((section) => {
      const tabs = $$('.ap-tab-pill', section);
      const cards = $$('.ap-product-card', section);
      const viewAllBtn = $('.ap-view-all-btn', section);

      function applyFilter(subcat, isAll = false) {
        let shown = 0;
        cards.forEach((card) => {
          const match = isAll || subcat === 'all' || card.dataset.subcat === subcat;
          if (match) {
            card.style.display = '';
            card.classList.remove('is-filtered-in');
            void card.offsetWidth;
            card.style.animationDelay = (shown * 0.035) + 's';
            card.classList.add('is-filtered-in');
            shown++;
          } else {
            card.style.display = 'none';
          }
        });
      }

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.filter;
          const alreadyActive = tab.classList.contains('is-active');
          tabs.forEach((t) => t.classList.remove('is-active'));

          if (alreadyActive && target !== 'all') {
            // Clicking active sub-tab resets to show all 10 products in section
            tabs[0].classList.add('is-active');
            applyFilter('all', true);
            return;
          }
          tab.classList.add('is-active');
          applyFilter(target, target === 'all');
        });
      });

      if (viewAllBtn) {
        viewAllBtn.addEventListener('click', (e) => {
          e.preventDefault();
          tabs.forEach((t) => t.classList.remove('is-active'));
          if (tabs[0]) tabs[0].classList.add('is-active');
          applyFilter('all', true);
          showToast('Đang hiển thị toàn bộ mẫu nổi bật của danh mục ' + section.dataset.sectionName);
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. LIVE INSTANT PRODUCT SEARCH
     ------------------------------------------------------------------------ */
  function initSearch() {
    const input = $('#apSearchInput');
    const dropdown = $('#apSearchDropdown');
    const form = $('#apSearchForm');
    if (!input || !dropdown) return;

    function normalizeVN(str) {
      return (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');
    }

    function renderResults(q) {
      const clean = normalizeVN(q.trim());
      if (!clean) {
        dropdown.classList.remove('is-open');
        dropdown.innerHTML = '';
        return;
      }
      const matches = allProducts.filter(
        (p) => normalizeVN(p.name).includes(clean) || normalizeVN(p.category).includes(clean)
      ).slice(0, 7);

      if (!matches.length) {
        dropdown.innerHTML = `<div class="ap-search-empty">Không tìm thấy sản phẩm phù hợp với "<strong>${q}</strong>". Gọi Hotline <strong>0982 645 819</strong> để đặt theo yêu cầu!</div>`;
      } else {
        dropdown.innerHTML = matches.map((p) => `
          <div class="ap-search-item" data-qv-id="${p.id}">
            <img src="${p.img}" alt="${p.name}">
            <div class="ap-search-item-info">
              <div class="ap-search-item-title">${p.name}</div>
              <div class="ap-search-item-price">${p.price > 0 ? formatVND(p.price) : 'Giá: Liên hệ'}</div>
            </div>
          </div>
        `).join('');
      }
      dropdown.classList.add('is-open');
    }

    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('focus', () => { if (input.value.trim()) renderResults(input.value); });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        renderResults(input.value);
      });
    }

    dropdown.addEventListener('click', (e) => {
      const item = e.target.closest('[data-qv-id]');
      if (!item) return;
      const prod = allProducts.find((p) => p.id === item.dataset.qvId);
      dropdown.classList.remove('is-open');
      if (prod) openQuickView(prod);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.ap-search-wrap')) dropdown.classList.remove('is-open');
    });
  }

  /* ------------------------------------------------------------------------
     8. SHOPPING CART DRAWER (PERSISTENT DEMO CART)
     ------------------------------------------------------------------------ */
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('ap_w7_cart') || '[]');
  } catch (_) {
    cart = [];
  }

  const cartBadge = $('#apCartBadge');
  const cartBtn = $('#apCartToggle');
  const cartDrawer = $('#apCartDrawer');
  const cartBody = $('#apCartBody');
  const cartTotalEl = $('#apCartTotal');
  const backdrop = $('#apBackdrop');
  const mobileDrawer = $('#apMobileDrawer');

  function saveCart() {
    try { localStorage.setItem('ap_w7_cart', JSON.stringify(cart)); } catch (_) {}
  }

  function renderCart() {
    const totalCount = cart.reduce((s, i) => s + i.qty, 0);
    const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (cartBadge) cartBadge.textContent = totalCount;
    if (cartTotalEl) cartTotalEl.textContent = formatVND(totalPrice);
    if (!cartBody) return;

    if (!cart.length) {
      cartBody.innerHTML = `
        <div class="ap-cart-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" style="margin:0 auto 12px"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <p style="font-weight:700;color:#1e293b;margin-bottom:4px">Giỏ hàng đang trống</p>
          <p style="font-size:13px">Chọn sản phẩm nội thất yêu thích và nhấn "Thêm vào giỏ hàng".</p>
        </div>
      `;
      return;
    }

    cartBody.innerHTML = cart.map((item) => `
      <div class="ap-cart-item" data-id="${item.id}">
        <img src="${item.img}" alt="${item.name}">
        <div class="ap-cart-item-info">
          <div class="ap-cart-item-name">${item.name}</div>
          <div class="ap-cart-item-price">${formatVND(item.price)}</div>
          <div class="ap-qty-row">
            <div class="ap-qty-ctrl">
              <button type="button" data-act="dec" aria-label="Giảm">−</button>
              <span>${item.qty}</span>
              <button type="button" data-act="inc" aria-label="Tăng">+</button>
            </div>
            <button type="button" class="ap-remove-btn" data-act="del">Xóa</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function addToCart(prod, qty = 1) {
    const existing = cart.find((i) => i.id === prod.id);
    if (existing) existing.qty += qty;
    else cart.push({ id: prod.id, name: prod.name, price: prod.price, img: prod.img, qty });
    saveCart();
    renderCart();
    if (cartBtn) {
      cartBtn.classList.remove('is-bouncing');
      void cartBtn.offsetWidth;
      cartBtn.classList.add('is-bouncing');
    }
    showToast(`✓ Đã thêm "${prod.name}" vào giỏ hàng`);
  }

  function closeAllOverlays() {
    if (cartDrawer) cartDrawer.classList.remove('is-open');
    if (mobileDrawer) mobileDrawer.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
    $$('.ap-modal').forEach((m) => m.classList.remove('is-open'));
    document.body.style.overflow = '';
  }

  function openCart() {
    closeAllOverlays();
    if (cartDrawer) cartDrawer.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if ($('#apCartClose')) $('#apCartClose').addEventListener('click', closeAllOverlays);
  if (backdrop) backdrop.addEventListener('click', closeAllOverlays);

  if (cartBody) {
    cartBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const row = btn.closest('.ap-cart-item');
      const id = row.dataset.id;
      const idx = cart.findIndex((i) => i.id === id);
      if (idx === -1) return;
      const act = btn.dataset.act;
      if (act === 'inc') cart[idx].qty++;
      if (act === 'dec') {
        cart[idx].qty--;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      if (act === 'del') cart.splice(idx, 1);
      saveCart();
      renderCart();
    });
  }

  const checkoutBtn = $('#apCartCheckout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!cart.length) {
        showToast('Giỏ hàng chưa có sản phẩm nào!');
        return;
      }
      const orderCode = 'DM-' + Math.floor(202600 + Math.random() * 899);
      openModal(`
        <div class="ap-modal-content-pad">
          <div style="font-size:12px;font-weight:800;color:#198ce6;text-transform:uppercase;margin-bottom:6px">Đặt hàng nhanh — Thanh toán khi nhận hàng (COD)</div>
          <h3 style="font-size:21px;font-weight:800;color:#0052a3;margin-bottom:14px">Xác nhận đơn hàng (${cart.reduce((s,i)=>s+i.qty,0)} sản phẩm)</h3>
          <p style="font-size:13.5px;color:#475569;margin-bottom:16px">Tổng thanh toán tạm tính: <strong style="color:#d91e2a;font-size:16px">${formatVND(cart.reduce((s,i)=>s+i.price*i.qty,0))}</strong> (Miễn phí lắp đặt nội thành HN &amp; TP.HCM)</p>
          <form id="apDemoOrderForm">
            <div class="ap-form-field"><label>Họ và tên *</label><input type="text" required placeholder="Nguyễn Văn Minh"></div>
            <div class="ap-form-field"><label>Số điện thoại / Zalo *</label><input type="tel" required placeholder="098x xxx xxx"></div>
            <div class="ap-form-field"><label>Địa chỉ giao &amp; lắp đặt *</label><textarea rows="2" required placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố..."></textarea></div>
            <button type="submit" class="ap-btn ap-btn-primary" style="width:100%;margin-top:6px">Gửi đơn đặt hàng ngay</button>
          </form>
        </div>
      `);
      const form = $('#apDemoOrderForm');
      if (form) {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          cart = [];
          saveCart();
          renderCart();
          closeAllOverlays();
          showToast(`🎉 Đặt hàng thành công! Mã đơn: ${orderCode} — Đức Minh sẽ gọi xác nhận trong 15 phút.`);
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. GENERIC MODAL CONTROLLER (QUICK VIEW, NEWS, VIDEO, ORDER TRACK, POLICY)
     ------------------------------------------------------------------------ */
  const modal = $('#apModal');
  const modalInner = $('#apModalInner');

  function openModal(html) {
    closeAllOverlays();
    if (!modal || !modalInner) return;
    modalInner.innerHTML = html;
    modal.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  if ($('#apModalClose')) $('#apModalClose').addEventListener('click', closeAllOverlays);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  function openQuickView(prod) {
    const specsList = (prod.specs.length
      ? prod.specs
      : ['Sản xuất trực tiếp tại xưởng Nội Thất Đức Minh', 'Bảo hành chính hãng 24 tháng — 1 đổi 1 lỗi NSX', 'Giao nhanh & lắp đặt miễn phí tại Hà Nội & TP.HCM']
    ).map((s) => `<li>${s}</li>`).join('');

    openModal(`
      <div class="ap-qv-grid">
        <div class="ap-qv-img">
          <img src="${prod.img}" alt="${prod.name}">
        </div>
        <div>
          <div class="ap-qv-cat">${prod.category}</div>
          <h3 class="ap-qv-title">${prod.name}</h3>
          <div class="ap-qv-price-row">
            ${prod.price > 0
              ? `<span style="font-size:23px;font-weight:900;color:#d91e2a">${formatVND(prod.price)}</span>`
              : `<span style="font-size:20px;font-weight:800;color:#0052a3">Giá: Liên hệ nhận báo giá dự án</span>`
            }
            ${prod.oldPrice > 0 ? `<span style="font-size:14px;color:#94a3b8;text-decoration:line-through">${formatVND(prod.oldPrice)}</span>` : ''}
            ${prod.discount ? `<span style="background:#fff1f2;color:#d91e2a;font-size:12px;font-weight:800;padding:3px 9px;border-radius:99px">${prod.discount}</span>` : ''}
          </div>
          <ul class="ap-qv-specs">${specsList}</ul>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${prod.price > 0
              ? `<button type="button" class="ap-btn ap-btn-primary" id="apQvAddBtn" style="flex:1">Thêm vào giỏ hàng</button>`
              : `<a href="tel:0982645819" class="ap-btn ap-btn-red" style="flex:1">Gọi tư vấn: 0982 645 819</a>`
            }
            <a href="tel:0934712508" class="ap-btn" style="background:#e8f4fd;color:#0052a3">Tư vấn Zalo</a>
          </div>
        </div>
      </div>
    `);

    const qvAdd = $('#apQvAddBtn');
    if (qvAdd) {
      qvAdd.addEventListener('click', () => {
        addToCart(prod, 1);
        closeAllOverlays();
      });
    }
  }

  // Delegate clicks on product cards (add to cart, quick view, title, image)
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.ap-add-cart-btn');
    if (addBtn) {
      const card = addBtn.closest('.ap-product-card');
      const prod = allProducts.find((p) => p.id === card.dataset.id);
      if (prod) addToCart(prod, 1);
      return;
    }

    const qvTrigger = e.target.closest('.ap-quick-btn, .ap-read-more-btn, .ap-card-media, .ap-card-title');
    if (qvTrigger) {
      const card = qvTrigger.closest('.ap-product-card');
      if (card) {
        const prod = allProducts.find((p) => p.id === card.dataset.id);
        if (prod) openQuickView(prod);
      }
      return;
    }

    // Project slide lightbox
    const projSlide = e.target.closest('.ap-project-slide');
    if (projSlide) {
      openModal(`
        <div>
          <img src="${projSlide.dataset.img}" alt="${projSlide.dataset.title}" style="width:100%;max-height:420px;object-fit:cover;border-radius:16px 16px 0 0">
          <div class="ap-modal-content-pad">
            <div style="font-size:11.5px;font-weight:800;color:#198ce6;text-transform:uppercase;margin-bottom:6px">${projSlide.dataset.tag}</div>
            <h3 style="font-size:21px;font-weight:800;color:#0052a3;margin-bottom:8px">${projSlide.dataset.title}</h3>
            <p style="font-size:14px;color:#475569;line-height:1.65">${projSlide.dataset.desc}</p>
          </div>
        </div>
      `);
      return;
    }

    // News card modal
    const newsCard = e.target.closest('.ap-news-card');
    if (newsCard) {
      openModal(`
        <div>
          <img src="${newsCard.dataset.img}" alt="${newsCard.dataset.title}" style="width:100%;max-height:320px;object-fit:cover;border-radius:16px 16px 0 0">
          <div class="ap-modal-content-pad">
            <div style="font-size:12px;color:#64748b;margin-bottom:6px">${newsCard.dataset.date} • Chuyên mục Kiến Thức Nội Thất</div>
            <h3 style="font-size:22px;font-weight:800;color:#0052a3;margin-bottom:14px;line-height:1.35">${newsCard.dataset.title}</h3>
            <p style="font-size:14.5px;color:#334155;line-height:1.75;margin-bottom:12px">${newsCard.dataset.body}</p>
            <p style="font-size:13.5px;color:#0052a3;font-weight:700">Cần tư vấn thiết kế &amp; báo giá trọn gói? Liên hệ Hotline 0982 645 819 để nhận bản vẽ bố trí 2D miễn phí.</p>
          </div>
        </div>
      `);
      return;
    }

    // Video clip modal
    const videoCard = e.target.closest('.ap-video-card');
    if (videoCard) {
      openModal(`
        <div class="ap-modal-content-pad">
          <div style="position:relative;border-radius:12px;overflow:hidden;margin-bottom:16px">
            <img src="${videoCard.dataset.img}" alt="${videoCard.dataset.title}" style="width:100%;max-height:360px;object-fit:cover;filter:brightness(0.75)">
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:20px">
              <div style="width:68px;height:68px;border-radius:50%;background:#d91e2a;display:grid;place-items:center;margin-bottom:12px;box-shadow:0 10px 26px rgba(217,30,42,0.5)">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              </div>
              <div style="font-size:15px;font-weight:800">${videoCard.dataset.title}</div>
              <div style="font-size:12.5px;opacity:0.85;margin-top:4px">Video trình chiếu thực tế tại Showroom Nội Thất Đức Minh (${videoCard.dataset.dur})</div>
            </div>
          </div>
          <p style="font-size:13.5px;color:#475569;line-height:1.65">${videoCard.dataset.desc}</p>
        </div>
      `);
      return;
    }

    // Press article modal
    const pressCard = e.target.closest('.ap-press-card');
    if (pressCard) {
      openModal(`
        <div class="ap-modal-content-pad">
          <div style="font-size:12px;font-weight:800;color:#198ce6;text-transform:uppercase;margin-bottom:8px">Góc Báo Chí — ${pressCard.dataset.outlet}</div>
          <h3 style="font-size:21px;font-weight:800;color:#0052a3;margin-bottom:12px;line-height:1.35">${pressCard.dataset.title}</h3>
          <p style="font-size:14.5px;color:#334155;line-height:1.75">${pressCard.dataset.summary}</p>
        </div>
      `);
      return;
    }
  });

  /* ------------------------------------------------------------------------
     10. ORDER TRACKING MODAL & FOOTER POLICY MODALS & LANGUAGE TOGGLE
     ------------------------------------------------------------------------ */
  const trackBtn = $('#apOrderTrackBtn');
  if (trackBtn) {
    trackBtn.addEventListener('click', () => {
      openModal(`
        <div class="ap-modal-content-pad">
          <div style="font-size:12px;font-weight:800;color:#198ce6;text-transform:uppercase;margin-bottom:6px">Hệ thống tra cứu đơn hàng</div>
          <h3 style="font-size:21px;font-weight:800;color:#0052a3;margin-bottom:10px">Tra cứu trạng thái giao &amp; lắp đặt</h3>
          <p style="font-size:13px;color:#64748b;margin-bottom:16px">Nhập mã đơn hàng (thử mã mẫu: <strong>DM-202608</strong> hoặc số điện thoại của bạn).</p>
          <form id="apTrackForm" style="display:flex;gap:10px;margin-bottom:16px">
            <input type="text" id="apTrackCode" value="DM-202608" required style="flex:1;padding:10px 14px;border:1.5px solid #cdd8e6;border-radius:8px;font-size:14px">
            <button type="submit" class="ap-btn ap-btn-primary">Tra cứu</button>
          </form>
          <div id="apTrackResult"></div>
        </div>
      `);
      const f = $('#apTrackForm');
      if (f) {
        f.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const code = ($('#apTrackCode').value || '').trim().toUpperCase();
          $('#apTrackResult').innerHTML = `
            <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:16px;font-size:13.5px;color:#0f172a">
              <div style="font-weight:800;color:#0052a3;margin-bottom:6px">Đơn hàng ${code} — Đang trên đường giao &amp; lắp đặt</div>
              <div style="color:#475569;line-height:1.65">
                • <strong>08:30:</strong> Đã xuất kho Nội Thất Đức Minh (Kiểm định đủ phụ kiện).<br>
                • <strong>10:15:</strong> Đội kỹ thuật đang vận chuyển tới địa chỉ khách hàng.<br>
                • <strong>Dự kiến hoàn tất lắp đặt:</strong> Trong hôm nay • Hỗ trợ: <strong>0982 645 819</strong>.
              </div>
            </div>
          `;
        });
      }
    });
  }

  const POLICIES = {
    'bao-hanh': {
      title: 'Chính sách bảo hành 24 tháng',
      body: 'Toàn bộ sản phẩm ghế công thái học, bàn làm việc chân sắt sơn tĩnh điện, bàn ghế cafe và gaming của Nội Thất Đức Minh được bảo hành kết cấu khung và phụ kiện piston/bánh xe lên tới 24 tháng. Hỗ trợ bảo trì tận nơi nhanh trong 24–48 giờ tại Hà Nội và TP. HCM.'
    },
    'bao-mat': {
      title: 'Chính sách bảo mật thông tin',
      body: 'Thông tin khách hàng (Họ tên, Số điện thoại, Địa chỉ giao hàng) chỉ được sử dụng cho mục đích xác nhận đơn hàng, giao lắp đặt và kích hoạt bảo hành điện tử. Cam kết tuyệt đối không chia sẻ cho bên thứ ba.'
    },
    'doi-tra': {
      title: 'Chính sách đổi trả linh hoạt 7 ngày',
      body: 'Khách hàng được kiểm tra hàng trước khi thanh toán. Miễn phí 1 đổi 1 trong vòng 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất, trầy xước vận chuyển hoặc giao chưa đúng mẫu mã đã đặt.'
    },
    'van-chuyen': {
      title: 'Chính sách vận chuyển & lắp đặt tận nơi',
      body: 'Giao nhanh trong ngày tại nội thành Hà Nội & TP. HCM với 2 tổng kho trực tiếp. Miễn phí vận chuyển và lắp đặt trọn gói cho đơn hàng văn phòng/dự án. Giao hàng toàn quốc qua hệ thống chành xe & đối tác vận tải uy tín.'
    },
    'thanh-toan': {
      title: 'Chính sách thanh toán linh hoạt',
      body: 'Hỗ trợ Thanh toán khi nhận hàng (COD), Chuyển khoản ngân hàng, Quẹt thẻ tại showroom và Xuất hóa đơn VAT đầy đủ cho khách hàng doanh nghiệp, cơ quan, chuỗi quán cafe.'
    }
  };

  $$('[data-policy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = POLICIES[btn.dataset.policy];
      if (!p) return;
      openModal(`
        <div class="ap-modal-content-pad">
          <div style="font-size:12px;font-weight:800;color:#198ce6;text-transform:uppercase;margin-bottom:6px">Chính sách Nội Thất Đức Minh</div>
          <h3 style="font-size:21px;font-weight:800;color:#0052a3;margin-bottom:12px">${p.title}</h3>
          <p style="font-size:14.5px;color:#334155;line-height:1.75">${p.body}</p>
        </div>
      `);
    });
  });

  // Mobile Menu Drawer
  const mobileBtn = $('#apMobileMenuBtn');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      closeAllOverlays();
      mobileDrawer.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
    $$('a', mobileDrawer).forEach((a) => a.addEventListener('click', closeAllOverlays));
  }
  if ($('#apMobileClose')) $('#apMobileClose').addEventListener('click', closeAllOverlays);

  // Language switcher feedback
  $$('.ap-lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.ap-lang-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      showToast(btn.dataset.lang === 'en' ? 'English catalog mode ready (WPML/Polylang ready)' : 'Đã chuyển ngôn ngữ Tiếng Việt');
    });
  });

  /* ------------------------------------------------------------------------
     11. SCROLL REVEAL & ANIMATED STAT COUNTERS
     ------------------------------------------------------------------------ */
  function initScrollRevealAndCounters() {
    const reveals = $$('.ap-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach((el) => io.observe(el));

      const counters = $$('[data-count]');
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix || '';
          const duration = 1200;
          const start = performance.now();
          function step(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(eased * target);
            el.innerHTML = val.toLocaleString('vi-VN') + (suffix ? `<span>${suffix}</span>` : '');
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          cio.unobserve(el);
        });
      }, { threshold: 0.35 });
      counters.forEach((c) => cio.observe(c));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    indexProducts();
    initHeroSlider();
    initCategoryTabs();
    initSearch();
    renderCart();
    initCarousel({ rootSel: '#apProjectsCarousel', desktopCols: 3, tabletCols: 2, mobileCols: 1, autoMs: 4800 });
    initCarousel({ rootSel: '#apPressCarousel', desktopCols: 4, tabletCols: 2, mobileCols: 1, autoMs: 4200 });
    initCarousel({ rootSel: '#apVideoCarousel', desktopCols: 4, tabletCols: 2, mobileCols: 1, autoMs: 5200 });
    initScrollRevealAndCounters();
  });
})();
