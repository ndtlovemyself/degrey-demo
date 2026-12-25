/* ============================================================
   DEGREY VIETNAM — INTERACTIVE MOTION & COMMERCIAL ENGINE
   Lenis Smooth Scroll + GSAP ScrollTrigger + 12 Product Ad Reels
   ============================================================ */

(function () {
  const products = window.DEGREY_PRODUCTS || [];
  const state = {
    activeReelIdx: 0,
    activeReelSize: null,
    autoAdvanceReels: true,
    filterCat: 'all',
    searchQuery: '',
    sortBy: 'featured',
    playAllVideos: false,
    modalProduct: null,
    modalSize: null,
    cart: [],
    promoApplied: false,
    sfxEnabled: false,
  };

  let audioCtx = null;
  function playTick(freq = 520, dur = 0.045) {
    if (!state.sfxEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function fmtVND(n) {
    return Number(n || 0).toLocaleString('vi-VN') + '₫';
  }

  function discountPct(price, compare) {
    if (!compare || compare <= price) return 0;
    return Math.round((1 - price / compare) * 100);
  }

  function showToast(msg) {
    const wrap = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  /* ==================== 1. FAST CINEMATIC PRELOADER + HERO REVEAL ==================== */
  function runPreloader() {
    const preloader = document.getElementById('preloader');
    const countEl = document.getElementById('preloader-count');
    const barEl = document.getElementById('preloader-bar');
    let progress = 0;

    const timer = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 12);
      countEl.textContent = String(progress).padStart(2, '0');
      barEl.style.width = progress + '%';
      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          preloader.classList.add('done');
          animateHeroEntrance();
        }, 140);
      }
    }, 55);
  }

  function animateHeroEntrance() {
    if (window.gsap) {
      gsap.to('.hero-title .line-inner', {
        y: '0%',
        duration: 1.05,
        stagger: 0.1,
        ease: 'power4.out',
      });
      gsap.fromTo(
        ['.hero-lead', '.hero-bottom-bar', '.hero-meta-row'],
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.1,
          delay: 0.22,
          ease: 'power3.out',
        }
      );
    } else {
      document.querySelectorAll('.hero-title .line-inner').forEach((el) => {
        el.style.transform = 'translateY(0)';
      });
    }
  }

  /* ==================== 2. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER ==================== */
  let lenis = null;
  function initSmoothMotion() {
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.12, smoothWheel: true });
      if (window.ScrollTrigger) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => {
          lenis.raf(t);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    // Smooth anchor links
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -64 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // Header scroll glass state
    const header = document.getElementById('site-header');
    window.addEventListener(
      'scroll',
      () => {
        header.classList.toggle('scrolled', window.scrollY > 40);
      },
      { passive: true }
    );

    if (window.gsap && window.ScrollTrigger) {
      // Hero subtle scroll parallax
      gsap.to('.hero-video', {
        yPercent: 14,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Giant horizontal watermark scrubbed on scroll
      gsap.to('#watermark-text', {
        xPercent: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: '#capsules',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // Section reveal blocks
      gsap.utils.toArray('.reveal-block').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 38 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }
  }

  /* ==================== 3. MAGNETIC BUTTONS ==================== */
  function initCursorAndMagnetics() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ==================== 4. HERO VIDEO CONTROLS ==================== */
  function initHeroControls() {
    const heroVideo = document.getElementById('hero-video');
    const btn = document.getElementById('hero-play-toggle');
    const icon = document.getElementById('hero-play-icon');
    const txt = document.getElementById('hero-play-label');

    btn.addEventListener('click', () => {
      playTick(480);
      if (heroVideo.paused) {
        heroVideo.play();
        icon.className = 'ri-pause-mini-fill';
        txt.textContent = 'ĐANG PHÁT FILM';
      } else {
        heroVideo.pause();
        icon.className = 'ri-play-mini-fill';
        txt.textContent = 'ĐÃ TẠM DỪNG';
      }
    });

    const soundBtn = document.getElementById('sound-toggle');
    const soundIcon = document.getElementById('sound-icon');
    soundBtn.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      soundBtn.classList.toggle('active', state.sfxEnabled);
      soundIcon.className = state.sfxEnabled
        ? 'ri-volume-up-line'
        : 'ri-volume-mute-line';
      if (state.sfxEnabled) playTick(660, 0.07);
      showToast(
        state.sfxEnabled
          ? 'Đã bật hiệu ứng âm thanh tương tác (SFX)'
          : 'Đã tắt hiệu ứng âm thanh'
      );
    });
  }

  /* ==================== 5. 12-PRODUCT COMMERCIAL AD REELS THEATRE ==================== */
  const reelVideo = document.getElementById('reel-main-video');
  const reelProgressFill = document.getElementById('reel-progress-fill');
  const reelTimeLabel = document.getElementById('reel-time-label');
  const reelPlayIcon = document.getElementById('reel-play-icon');

  function renderFilmstrip() {
    const strip = document.getElementById('reel-filmstrip');
    strip.innerHTML = products
      .map(
        (p, idx) => `
      <button class="filmstrip-item ${idx === state.activeReelIdx ? 'active' : ''}" data-reel-idx="${idx}" type="button">
        <div class="filmstrip-thumb">
          <img src="${p.images[0]}" alt="${p.shortName}" loading="lazy" />
          <div class="filmstrip-play-dot">
            <i class="${idx === state.activeReelIdx ? 'ri-equalizer-line' : 'ri-play-fill'}"></i>
          </div>
        </div>
        <div class="filmstrip-meta">
          <span class="filmstrip-sku">${String(idx + 1).padStart(2, '0')} · ${p.sku}</span>
          <span class="filmstrip-name">${p.shortName}</span>
          <span class="filmstrip-price">${fmtVND(p.price)}</span>
        </div>
      </button>`
      )
      .join('');

    strip.querySelectorAll('.filmstrip-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-reel-idx'));
        playTick(560);
        loadReel(idx);
      });
    });
  }

  function loadReel(idx) {
    if (!products.length) return;
    state.activeReelIdx = (idx + products.length) % products.length;
    const p = products[state.activeReelIdx];
    state.activeReelSize = p.sizes[0];

    document.getElementById('reel-counter').textContent = `${String(
      state.activeReelIdx + 1
    ).padStart(2, '0')} / ${String(products.length).padStart(2, '0')}`;
    document.getElementById('reel-hud-badge').textContent = `${p.badge} // ${p.sku}`;
    document.getElementById('reel-category').textContent = p.categoryLabel;
    document.getElementById('reel-sku').textContent = `SKU: ${p.sku}`;
    document.getElementById('reel-title').textContent = p.title;
    document.getElementById('reel-spec').textContent = p.spec;
    document.getElementById('reel-tagline').textContent = p.tagline;
    document.getElementById('reel-price').textContent = fmtVND(p.price);

    const oldEl = document.getElementById('reel-compare');
    const discEl = document.getElementById('reel-discount');
    const disc = discountPct(p.price, p.comparePrice);
    if (disc > 0) {
      oldEl.textContent = fmtVND(p.comparePrice);
      oldEl.style.display = 'inline';
      discEl.textContent = `-${disc}%`;
      discEl.style.display = 'inline';
    } else {
      oldEl.style.display = 'none';
      discEl.style.display = 'none';
    }

    // Multi-angle photo strip
    const thumbs = document.getElementById('reel-thumbs');
    thumbs.innerHTML = p.images
      .map(
        (img, i) => `
      <button class="reel-thumb-btn" data-photo-idx="${i}" type="button" title="Xem ảnh góc ${i + 1}">
        <img src="${img}" alt="${p.shortName} góc ${i + 1}" />
      </button>`
      )
      .join('');
    thumbs.querySelectorAll('.reel-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProductModal(p.id, Number(btn.getAttribute('data-photo-idx')));
      });
    });

    // Sizes
    const sizesWrap = document.getElementById('reel-sizes');
    sizesWrap.innerHTML = p.sizes
      .map(
        (sz) => `
      <button class="size-pill ${sz === state.activeReelSize ? 'active' : ''}" data-sz="${sz}" type="button">${sz}</button>`
      )
      .join('');
    sizesWrap.querySelectorAll('.size-pill').forEach((b) => {
      b.addEventListener('click', () => {
        playTick(620);
        state.activeReelSize = b.getAttribute('data-sz');
        sizesWrap.querySelectorAll('.size-pill').forEach((x) =>
          x.classList.toggle('active', x === b)
        );
      });
    });

    // Load & play this product's bespoke MP4 ad commercial
    reelVideo.src = p.video;
    reelVideo.currentTime = 0;
    reelVideo.play().catch(() => {});
    reelPlayIcon.className = 'ri-pause-fill';

    if (window.gsap) {
      gsap.fromTo(
        '.reel-info-col',
        { opacity: 0.35, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }

    renderFilmstrip();
  }

  function initReelTheatre() {
    if (!products.length) return;
    loadReel(0);

    document.getElementById('reel-prev-btn').addEventListener('click', () => {
      playTick(440);
      loadReel(state.activeReelIdx - 1);
    });
    document.getElementById('reel-next-btn').addEventListener('click', () => {
      playTick(540);
      loadReel(state.activeReelIdx + 1);
    });

    const autoBtn = document.getElementById('reel-auto-btn');
    autoBtn.addEventListener('click', () => {
      state.autoAdvanceReels = !state.autoAdvanceReels;
      autoBtn.classList.toggle('active', state.autoAdvanceReels);
      playTick(500);
    });

    const toggleReelPlay = () => {
      playTick(480);
      if (reelVideo.paused) {
        reelVideo.play();
        reelPlayIcon.className = 'ri-pause-fill';
      } else {
        reelVideo.pause();
        reelPlayIcon.className = 'ri-play-fill';
      }
    };

    document.getElementById('reel-play-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleReelPlay();
    });
    document.querySelector('.reel-stage-frame').addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target.closest('#reel-progress-wrap')) return;
      toggleReelPlay();
    });

    document.getElementById('reel-progress-wrap').addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (reelVideo.duration) {
        reelVideo.currentTime = ratio * reelVideo.duration;
      }
    });

    reelVideo.addEventListener('timeupdate', () => {
      if (!reelVideo.duration) return;
      const pct = (reelVideo.currentTime / reelVideo.duration) * 100;
      reelProgressFill.style.width = pct + '%';
      const sec = Math.floor(reelVideo.currentTime);
      reelTimeLabel.textContent = `00:${String(sec).padStart(2, '0')}`;
    });

    reelVideo.addEventListener('ended', () => {
      if (state.autoAdvanceReels) {
        loadReel(state.activeReelIdx + 1);
      } else {
        reelVideo.currentTime = 0;
        reelVideo.play().catch(() => {});
      }
    });

    document.getElementById('reel-fullscreen-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = products[state.activeReelIdx];
      openProductModal(p.id, null);
    });

    document.getElementById('reel-open-modal').addEventListener('click', () => {
      const p = products[state.activeReelIdx];
      openProductModal(p.id, null);
    });

    document.getElementById('reel-add-cart').addEventListener('click', () => {
      const p = products[state.activeReelIdx];
      addToCart(p, state.activeReelSize || p.sizes[0]);
    });
  }

  /* ==================== 6. INTERACTIVE PRODUCT GRID (HOVER TO PLAY AD) ==================== */
  function getFilteredProducts() {
    let list = [...products];
    if (state.filterCat !== 'all') {
      list = list.filter((p) => p.category === state.filterCat);
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortName.toLowerCase().includes(q) ||
          p.spec.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (state.sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'discount') {
      list.sort(
        (a, b) => discountPct(b.price, b.comparePrice) - discountPct(a.price, a.comparePrice)
      );
    }
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById('product-grid');
    const items = getFilteredProducts();

    if (!items.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:56px 20px;color:var(--text-muted)">Không tìm thấy sản phẩm phù hợp với từ khóa "${state.searchQuery}".</div>`;
      return;
    }

    grid.innerHTML = items
      .map((p) => {
        const disc = discountPct(p.price, p.comparePrice);
        return `
        <article class="product-card ${state.playAllVideos ? 'playing-video' : ''}" data-pid="${p.id}">
          <div class="card-media" data-cursor="XEM VIDEO">
            <img class="card-img" src="${p.images[0]}" alt="${p.title}" loading="lazy" />
            <video class="card-video" src="${p.video}" muted loop playsinline preload="metadata"></video>

            <div class="card-top-badges">
              <span class="card-badge">${p.badge}</span>
              <span class="card-ad-pill"><i class="ri-play-fill"></i> AD FILM</span>
            </div>

            <div class="card-quick-bar">
              <button class="quick-btn" data-open-video="${p.id}" type="button">
                <i class="ri-movie-2-line"></i> VIDEO QC
              </button>
              <button class="quick-btn primary" data-quick-add="${p.id}" type="button">
                <i class="ri-add-line"></i> GIỎ HÀNG
              </button>
            </div>
          </div>

          <div class="card-body">
            <div class="card-meta">
              <span>${p.categoryLabel} · ${p.sku}</span>
              <span>${disc > 0 ? '-' + disc + '%' : 'NEW'}</span>
            </div>
            <h3 class="card-title">${p.title}</h3>
            <div class="card-spec">${p.spec}</div>
            <div class="card-price-row">
              <div>
                <span class="card-price-now">${fmtVND(p.price)}</span>
                ${
                  disc > 0
                    ? `<span class="card-price-old">${fmtVND(p.comparePrice)}</span>`
                    : ''
                }
              </div>
              <span class="mono-tag">${p.images.length} GÓC</span>
            </div>
          </div>
        </article>`;
      })
      .join('');

    // Bind hover-to-play commercial video & clicks
    grid.querySelectorAll('.product-card').forEach((card) => {
      const vid = card.querySelector('.card-video');
      const pid = card.getAttribute('data-pid');

      if (state.playAllVideos) {
        vid.play().catch(() => {});
      }

      card.addEventListener('mouseenter', () => {
        card.classList.add('playing-video');
        vid.play().catch(() => {});
      });

      card.addEventListener('mouseleave', () => {
        if (!state.playAllVideos) {
          card.classList.remove('playing-video');
          vid.pause();
        }
      });

      card.querySelector('.card-media').addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        openProductModal(pid, null);
      });

      card.querySelector('[data-open-video]').addEventListener('click', (e) => {
        e.stopPropagation();
        playTick(540);
        openProductModal(pid, null);
      });

      card.querySelector('[data-quick-add]').addEventListener('click', (e) => {
        e.stopPropagation();
        const prod = products.find((x) => x.id === pid);
        if (prod) addToCart(prod, prod.sizes[0]);
      });
    });

    if (window.gsap) {
      gsap.fromTo(
        '#product-grid .product-card',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: 'power2.out' }
      );
    }
  }

  function setCategoryFilter(cat) {
    state.filterCat = cat;
    document.querySelectorAll('.filter-tab').forEach((t) =>
      t.classList.toggle('active', t.getAttribute('data-cat') === cat)
    );
    renderCatalog();
  }

  function initCatalogControls() {
    document.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        playTick(520);
        setCategoryFilter(tab.getAttribute('data-cat'));
      });
    });

    document.getElementById('catalog-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('catalog-sort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    const playAllBtn = document.getElementById('play-all-videos-btn');
    playAllBtn.addEventListener('click', () => {
      state.playAllVideos = !state.playAllVideos;
      playAllBtn.classList.toggle('active', state.playAllVideos);
      playTick(600);
      document.querySelectorAll('#product-grid .product-card').forEach((card) => {
        const vid = card.querySelector('.card-video');
        card.classList.toggle('playing-video', state.playAllVideos);
        if (state.playAllVideos) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
      showToast(
        state.playAllVideos
          ? 'Đang phát đồng loạt Video Quảng Cáo cho tất cả sản phẩm!'
          : 'Chuyển về chế độ rê chuột để phát Video'
      );
    });

    // Capsule & footer filter shortcuts
    document.querySelectorAll('.capsule-jump-btn, [data-footer-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat =
          btn.getAttribute('data-cat') || btn.getAttribute('data-footer-cat');
        if (cat) {
          setCategoryFilter(cat);
          const el = document.getElementById('catalog');
          if (lenis) lenis.scrollTo(el, { offset: -64 });
          else el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    renderCatalog();
  }

  /* ==================== 7. CINEMA PRODUCT VIDEO MODAL ==================== */
  const modal = document.getElementById('product-modal');
  const modalVideo = document.getElementById('modal-video');
  const modalPhoto = document.getElementById('modal-photo');
  const modalTabVideo = document.getElementById('modal-tab-video');

  function openProductModal(pid, startPhotoIdx = null) {
    const p = products.find((x) => x.id === pid);
    if (!p) return;
    state.modalProduct = p;
    state.modalSize = p.sizes[0];

    document.getElementById('modal-badge').textContent = p.badge;
    document.getElementById('modal-sku').textContent = `SKU: ${p.sku}`;
    document.getElementById('modal-title').textContent = p.title;
    document.getElementById('modal-spec').textContent = p.spec;
    document.getElementById('modal-tagline').textContent = p.tagline;
    document.getElementById('modal-price').textContent = fmtVND(p.price);

    const disc = discountPct(p.price, p.comparePrice);
    const oldEl = document.getElementById('modal-compare');
    const discEl = document.getElementById('modal-discount');
    if (disc > 0) {
      oldEl.textContent = fmtVND(p.comparePrice);
      oldEl.style.display = 'inline';
      discEl.textContent = `-${disc}%`;
      discEl.style.display = 'inline';
    } else {
      oldEl.style.display = 'none';
      discEl.style.display = 'none';
    }

    document.getElementById('modal-origin-link').href = p.sourceUrl;

    // Sizes
    const sizesWrap = document.getElementById('modal-sizes');
    sizesWrap.innerHTML = p.sizes
      .map(
        (sz) => `
      <button class="size-pill ${sz === state.modalSize ? 'active' : ''}" data-msz="${sz}" type="button">${sz}</button>`
      )
      .join('');
    sizesWrap.querySelectorAll('.size-pill').forEach((b) => {
      b.addEventListener('click', () => {
        playTick(600);
        state.modalSize = b.getAttribute('data-msz');
        sizesWrap.querySelectorAll('.size-pill').forEach((x) =>
          x.classList.toggle('active', x === b)
        );
      });
    });

    // Video + Photo switcher
    modalVideo.src = p.video;
    const thumbsWrap = document.getElementById('modal-photo-thumbs');
    thumbsWrap.innerHTML = p.images
      .map(
        (img, idx) => `
      <button class="modal-thumb" data-mimg="${idx}" type="button">
        <img src="${img}" alt="Ảnh ${idx + 1}" />
      </button>`
      )
      .join('');

    const showVideo = () => {
      modalVideo.classList.remove('hidden');
      modalPhoto.classList.add('hidden');
      modalTabVideo.classList.add('active');
      thumbsWrap.querySelectorAll('.modal-thumb').forEach((t) => t.classList.remove('active'));
      modalVideo.play().catch(() => {});
    };

    const showPhoto = (idx) => {
      modalVideo.pause();
      modalVideo.classList.add('hidden');
      modalPhoto.src = p.images[idx];
      modalPhoto.classList.remove('hidden');
      modalTabVideo.classList.remove('active');
      thumbsWrap.querySelectorAll('.modal-thumb').forEach((t, i) =>
        t.classList.toggle('active', i === idx)
      );
    };

    modalTabVideo.onclick = showVideo;
    thumbsWrap.querySelectorAll('.modal-thumb').forEach((btn) => {
      btn.addEventListener('click', () => showPhoto(Number(btn.getAttribute('data-mimg'))));
    });

    if (startPhotoIdx !== null && p.images[startPhotoIdx]) {
      showPhoto(startPhotoIdx);
    } else {
      showVideo();
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }

  function closeProductModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modalVideo.pause();
    if (lenis) lenis.start();
  }

  function initModalAndNewsletter() {
    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeProductModal);
    });
    document.getElementById('modal-add-cart').addEventListener('click', () => {
      if (state.modalProduct) {
        addToCart(state.modalProduct, state.modalSize || state.modalProduct.sizes[0]);
        closeProductModal();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        closeCartDrawer();
      }
    });

    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      playTick(700, 0.08);
      e.target.reset();
      showToast('Đăng ký thành công! Mã giảm 10% của bạn là: DEGREY2026');
    });
  }

  /* ==================== 8. SLIDE-OVER SHOPPING CART DRAWER ==================== */
  const cartDrawer = document.getElementById('cart-drawer');

  function openCartDrawer() {
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }

  function closeCartDrawer() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }

  function addToCart(product, size) {
    playTick(680, 0.07);
    const existing = state.cart.find(
      (i) => i.id === product.id && i.size === size
    );
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: product.id,
        sku: product.sku,
        title: product.shortName,
        price: product.price,
        image: product.images[0],
        size,
        qty: 1,
      });
    }
    renderCart();
    showToast(`Đã thêm "${product.shortName}" (Size ${size}) vào giỏ hàng`);
    openCartDrawer();
  }

  function renderCart() {
    const count = state.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('cart-count').textContent = count;

    const listEl = document.getElementById('cart-items');
    if (!state.cart.length) {
      listEl.innerHTML = `
        <div class="cart-empty">
          <i class="ri-shopping-bag-3-line"></i>
          <p>Giỏ hàng của bạn đang trống.<br/>Khám phá 12 video sản phẩm để chọn đồ ngay!</p>
        </div>`;
    } else {
      listEl.innerHTML = state.cart
        .map(
          (item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" />
          <div>
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-sub">SIZE: ${item.size} · ${item.sku}</div>
            <div class="cart-item-row">
              <div class="qty-control">
                <button data-qty-dec="${idx}" type="button">−</button>
                <span>${item.qty}</span>
                <button data-qty-inc="${idx}" type="button">+</button>
              </div>
              <strong>${fmtVND(item.price * item.qty)}</strong>
            </div>
          </div>
        </div>`
        )
        .join('');

      listEl.querySelectorAll('[data-qty-dec]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-qty-dec'));
          state.cart[i].qty -= 1;
          if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
          renderCart();
        });
      });
      listEl.querySelectorAll('[data-qty-inc]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-qty-inc'));
          state.cart[i].qty += 1;
          renderCart();
        });
      });
    }

    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const freeShipTarget = 1000000;
    const remain = Math.max(0, freeShipTarget - subtotal);
    const pct = Math.min(100, (subtotal / freeShipTarget) * 100);
    document.getElementById('shipping-bar-fill').style.width = pct + '%';
    document.getElementById('shipping-text').innerHTML =
      remain === 0
        ? '<strong>ĐÃ ĐẠT MIỄN PHÍ GIAO HÀNG TOÀN QUỐC!</strong>'
        : `Mua thêm <strong>${fmtVND(remain)}</strong> để được <strong>MIỄN PHÍ GIAO HÀNG</strong>`;

    const disc = state.promoApplied ? Math.round(subtotal * 0.1) : 0;
    const ship = subtotal === 0 || subtotal >= freeShipTarget ? 0 : 30000;
    const total = Math.max(0, subtotal - disc + ship);

    document.getElementById('cart-subtotal').textContent = fmtVND(subtotal);
    document.getElementById('cart-discount-line').style.display = state.promoApplied
      ? 'flex'
      : 'none';
    document.getElementById('cart-discount-val').textContent = `-${fmtVND(disc)}`;
    document.getElementById('cart-shipping').textContent =
      ship === 0 ? 'MIỄN PHÍ' : fmtVND(ship);
    document.getElementById('cart-total').textContent = fmtVND(total);
  }

  function initCartDrawer() {
    document.getElementById('cart-open-btn').addEventListener('click', openCartDrawer);
    document.querySelectorAll('[data-close-cart]').forEach((el) => {
      el.addEventListener('click', closeCartDrawer);
    });

    document.getElementById('promo-apply-btn').addEventListener('click', () => {
      const code = document
        .getElementById('promo-input')
        .value.trim()
        .toUpperCase();
      const status = document.getElementById('promo-status');
      if (code === 'DEGREY2026') {
        state.promoApplied = true;
        status.textContent = '✓ Đã áp dụng mã DEGREY2026 (-10%)';
        status.style.color = '#4ade80';
        playTick(760, 0.09);
      } else {
        state.promoApplied = false;
        status.textContent = '✗ Mã không hợp lệ (thử: DEGREY2026)';
        status.style.color = '#e6392e';
      }
      renderCart();
    });

    document.getElementById('checkout-btn').addEventListener('click', () => {
      if (!state.cart.length) {
        showToast('Giỏ hàng đang trống — hãy chọn sản phẩm trước!');
        return;
      }
      playTick(840, 0.12);
      state.cart = [];
      state.promoApplied = false;
      renderCart();
      closeCartDrawer();
      showToast('Đặt hàng demo thành công! DEGREY sẽ liên hệ xác nhận qua 0705 694 058.');
    });

    renderCart();
  }

  /* ==================== BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    runPreloader();
    initSmoothMotion();
    initCursorAndMagnetics();
    initHeroControls();
    initReelTheatre();
    initCatalogControls();
    initModalAndNewsletter();
    initCartDrawer();
  });
})();
