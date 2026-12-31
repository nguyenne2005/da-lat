(function () {
  'use strict';

  // --- Utilities ---
  function mediaUrl(relPath) {
    return relPath
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatVnd(amount) {
    if (!amount || amount <= 0) return 'Chưa có giá';
    if (amount >= 1000000) {
      const m = amount / 1000000;
      const formatted = Number.isInteger(m) ? m.toString() : m.toFixed(2).replace(/\.?0+$/, '');
      return `${formatted}tr`;
    }
    return `${Math.round(amount / 1000).toLocaleString('vi-VN')}k`;
  }

  function formatVndFull(amount) {
    if (!amount || amount <= 0) return 'Chưa nhập giá';
    return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
  }

  // --- Photo Categories & Accurate Curated Metadata (from ảnh home) ---
  const CATEGORIES = [
    { key: 'all', label: 'Tất cả' },
    { key: 'exterior', label: '🏠 Mặt tiền & Sân BBQ' },
    { key: 'living', label: '🛋️ Phòng khách' },
    { key: 'dining', label: '⚽ Bàn ăn & Bi lắc' },
    { key: 'kitchen', label: '🍳 Phòng bếp' },
    { key: 'bedroom', label: '🛏️ Phòng ngủ' }
  ];

  const PHOTO_META = {
    '1798183779113': { category: 'exterior', caption: 'Mặt tiền căn home trên đường nhựa rộng, xe hơi tới tận nơi' },
    '1798183779117': { category: 'living', caption: 'Phòng khách ấm cúng với sofa nhung xanh, Smart TV & cửa sổ decor' },
    '1798183779121': { category: 'dining', caption: 'Góc bàn trà nhỏ cạnh khung cửa sổ rèm hoa nhẹ nhàng' },
    '1798183779124': { category: 'bedroom', caption: 'Phòng ngủ 1 — giường đơn 1m6, tủ quần áo trắng & gương soi' },
    '1798183779127': { category: 'bedroom', caption: 'Phòng ngủ family — giường lớn 2m4 rộng rãi đón nắng sớm' },
    '1798183779129': { category: 'exterior', caption: 'Mặt tiền & sân trước rộng rãi, xe hơi đậu thoải mái trong sân' },
    '1798183779132': { category: 'bedroom', caption: 'Phòng ngủ family (2m4) hướng nhìn ra khung cửa sổ ngập nắng' },
    '1798183779134': { category: 'living', caption: 'Góc sofa nhung xanh & Smart TV LG buổi tối ấm áp' },
    '1798183779137': { category: 'dining', caption: 'Bàn ăn gỗ 6 ghế trải khăn linen ngay cạnh cửa sổ thoáng mát' },
    '1798183779139': { category: 'exterior', caption: 'Toàn cảnh mặt tiền & khoảng sân rộng dưới bầu trời xanh' },
    '1798183779142': { category: 'dining', caption: 'Không gian ăn uống kết hợp bàn bi lắc giải trí cho cả nhóm' },
    '1798183779144': { category: 'exterior', caption: 'Set-up bàn tiệc BBQ ngoài trời cùng lò nướng inox' },
    '1798183779146': { category: 'kitchen', caption: 'Phòng bếp đầy đủ đồ nấu, lò nướng, tủ lạnh, máy giặt & mini bar' },
    '1798183779148': { category: 'exterior', caption: 'Sân vườn hàng rào tre, xích đu macramé & góc nướng BBQ' },
    '1798183779154': { category: 'bedroom', caption: 'Phòng ngủ family (2m4) — góc gương soi toàn thân & giá treo áo' },
    '1798183779156': { category: 'living', caption: 'Chính diện phòng khách với sofa xanh, đèn cây & đèn thả mây' },
    '1798183779160': { category: 'exterior', caption: 'Hiên nhà & sân trước lung linh ánh đèn dây buổi tối' },
    '1798183779162': { category: 'dining', caption: 'Ô cửa bếp thông tầng rèm sọc cam-kem & kệ tạp chí decor' },
    '1798183779164': { category: 'dining', caption: 'Góc bàn bi lắc (foosball) cạnh hai khung cửa sổ rèm hoa' },
    '1798183779166': { category: 'exterior', caption: 'Xích đu macramé trắng check-in dưới hiên có đèn rọi' },
    '1798183779168': { category: 'kitchen', caption: 'Cận cảnh quầy thông tầng bếp rèm sọc kiểu café' }
  };

  // Curated 5 landscape photos for the hero Bento mosaic (zero awkward cropping)
  const BENTO_PREFIXES = [
    '1798183779129', // Main left: crisp daytime facade
    '1798183779160', // Top-mid: cozy twilight porch w/ string lights
    '1798183779117', // Top-right: living room
    '1798183779142', // Bottom-mid: dining & foosball
    '1798183779124'  // Bottom-right: bedroom 1
  ];

  // --- Load Data ---
  const rawData = window.CHOSEN_HOME_DATA || { folder: 'ảnh home', images: [], videos: [], duplicateCount: 0, totalFiles: 0 };
  const PHOTOS = (rawData.images || []).map((relPath, idx) => {
    const fileName = relPath.split('/').pop() || '';
    const prefix = fileName.slice(0, 13);
    const meta = PHOTO_META[prefix] || { category: 'exterior', caption: `Ảnh thực tế ${idx + 1}` };
    return {
      index: idx,
      src: relPath,
      fileName,
      prefix,
      category: meta.category,
      caption: meta.caption
    };
  });
  const VIDEOS = rawData.videos || [];

  // --- Persistent State ---
  const DEFAULT_HOME_NAME = 'Choco home';
  const DEFAULT_ADDRESS = '11 Trần Quang Khải, P8, Đà Lạt';
  const DEFAULT_DATES = '25/01/2027 – 27/01/2027 (3N2Đ)';
  const DEFAULT_TIMES = 'Check-in 14:00 · Check-out 12:00';
  const DEFAULT_NOTE = 'Hotline: 0981230838 (quản gia)';
  const DEFAULT_PRICE_PER_NIGHT = 1400000;
  const STORAGE_TASKS = 'dalat_3n2d_tasks_v1';
  const STORAGE_BOOKING = 'dalat_3n2d_chosen_home_v5';

  const savedBooking = JSON.parse(localStorage.getItem(STORAGE_BOOKING) || '{}');

  const state = {
    nights: Number(savedBooking.nights) >= 1 ? Number(savedBooking.nights) : 2,
    guests: Number(savedBooking.guests) >= 2 ? Number(savedBooking.guests) : 5,
    pricePerNight: savedBooking.pricePerNight !== undefined
      ? Math.max(0, Number(savedBooking.pricePerNight) || 0)
      : DEFAULT_PRICE_PER_NIGHT,
    homeName: savedBooking.homeName || DEFAULT_HOME_NAME,
    address: savedBooking.address !== undefined ? savedBooking.address : DEFAULT_ADDRESS,
    dates: savedBooking.dates !== undefined ? savedBooking.dates : DEFAULT_DATES,
    times: savedBooking.times !== undefined ? savedBooking.times : DEFAULT_TIMES,
    note: savedBooking.note !== undefined ? savedBooking.note : DEFAULT_NOTE,
    activeCategory: 'all',
    tasks: JSON.parse(localStorage.getItem(STORAGE_TASKS) || '{}'),
    lightbox: {
      items: [],
      index: 0
    }
  };

  function saveBooking() {
    localStorage.setItem(STORAGE_BOOKING, JSON.stringify({
      nights: state.nights,
      guests: state.guests,
      pricePerNight: state.pricePerNight,
      homeName: state.homeName,
      address: state.address,
      dates: state.dates,
      times: state.times,
      note: state.note
    }));
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.tasks));
  }

  // --- DOM References ---
  const els = {
    tripCountdown: document.getElementById('trip-countdown'),
    cdUnits: document.getElementById('cd-units'),
    cdDays: document.getElementById('cd-days'),
    cdHours: document.getElementById('cd-hours'),
    cdMins: document.getElementById('cd-mins'),
    cdSecs: document.getElementById('cd-secs'),
    statPhotos: document.getElementById('stat-photos'),
    statGuests: document.getElementById('stat-guests'),
    heroOpenAlbumBtn: document.getElementById('hero-open-album-btn'),
    showcaseTitle: document.getElementById('showcase-title'),
    budgetHomeName: document.getElementById('budget-home-name'),
    bentoMosaic: document.getElementById('bento-mosaic'),
    galleryTabs: document.getElementById('gallery-tabs'),
    galleryMasonry: document.getElementById('gallery-masonry'),
    videoSection: document.getElementById('video-section'),
    videoGrid: document.getElementById('video-grid'),
    // Booking notes
    btnToggleEditNotes: document.getElementById('btn-toggle-edit-notes'),
    btnEditBookingInline: document.getElementById('btn-edit-booking-inline'),
    bookingReadView: document.getElementById('booking-read-view'),
    bookingEditForm: document.getElementById('booking-edit-form'),
    btnCancelBooking: document.getElementById('btn-cancel-booking'),
    bkViewName: document.getElementById('bk-view-name'),
    bkViewAddress: document.getElementById('bk-view-address'),
    bkViewPrice: document.getElementById('bk-view-price'),
    bkViewDates: document.getElementById('bk-view-dates'),
    bkViewTimes: document.getElementById('bk-view-times'),
    bkViewNote: document.getElementById('bk-view-note'),
    bkInputName: document.getElementById('bk-input-name'),
    bkInputAddress: document.getElementById('bk-input-address'),
    bkInputDates: document.getElementById('bk-input-dates'),
    bkInputTimes: document.getElementById('bk-input-times'),
    bkInputNote: document.getElementById('bk-input-note'),
    // Budget
    budgetPriceInput: document.getElementById('budget-price-input'),
    budgetTransport: document.getElementById('budget-transport'),
    budgetFood: document.getElementById('budget-food'),
    budgetExtra: document.getElementById('budget-extra'),
    bdStay: document.getElementById('bd-stay'),
    bdTransport: document.getElementById('bd-transport'),
    bdFood: document.getElementById('bd-food'),
    bdExtra: document.getElementById('bd-extra'),
    bdTotal: document.getElementById('bd-total'),
    // Lightbox
    lightbox: document.getElementById('lightbox'),
    lbTitle: document.getElementById('lb-title'),
    lbCounter: document.getElementById('lb-counter'),
    lbImg: document.getElementById('lb-img'),
    lbThumbs: document.getElementById('lb-thumbs'),
    lbPrev: document.getElementById('lb-prev'),
    lbNext: document.getElementById('lb-next'),
    lbClose: document.getElementById('lb-close')
  };

  // --- Render Bento Mosaic ---
  function renderBentoMosaic() {
    const picked = BENTO_PREFIXES
      .map((prefix) => PHOTOS.find((p) => p.prefix === prefix))
      .filter(Boolean);

    const mosaicPhotos = picked.length >= 5 ? picked : PHOTOS.slice(0, 5);
    if (!mosaicPhotos.length) return;

    els.bentoMosaic.innerHTML = mosaicPhotos.map((p, i) => {
      const isMain = i === 0;
      const isLast = i === mosaicPhotos.length - 1;
      return `
        <button
          type="button"
          class="bento-item ${isMain ? 'bento-main' : ''}"
          data-photo-index="${p.index}"
          aria-label="Phóng to ảnh: ${escapeHtml(p.caption)}"
        >
          <img src="${escapeHtml(mediaUrl(p.src))}" alt="${escapeHtml(p.caption)}" loading="${isMain ? 'eager' : 'lazy'}" />
          <span class="bento-caption">${escapeHtml(p.caption)}</span>
          ${isLast ? `<span class="bento-more-pill">📸 Xem tất cả ${PHOTOS.length} ảnh</span>` : ''}
        </button>
      `;
    }).join('');

    els.bentoMosaic.querySelectorAll('.bento-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-photo-index'), 10);
        openLightbox(PHOTOS, idx);
      });
    });
  }

  // --- Render Booking Notes ---
  function setFieldDisplay(el, value, emptyText) {
    if (value && value.trim()) {
      el.textContent = value.trim();
      el.classList.remove('is-empty');
    } else {
      el.textContent = emptyText;
      el.classList.add('is-empty');
    }
  }

  function renderBookingInfo() {
    const displayName = state.homeName.trim() || DEFAULT_HOME_NAME;
    els.showcaseTitle.textContent = displayName;
    els.budgetHomeName.textContent = displayName;
    els.bkViewName.textContent = displayName;
    els.bkViewName.classList.remove('is-empty');

    setFieldDisplay(els.bkViewAddress, state.address, 'Chưa cập nhật');
    setFieldDisplay(
      els.bkViewPrice,
      state.pricePerNight > 0 ? `${formatVndFull(state.pricePerNight)} / đêm` : '',
      'Chưa nhập giá'
    );
    setFieldDisplay(els.bkViewDates, state.dates, 'Chưa cập nhật');
    setFieldDisplay(els.bkViewTimes, state.times, 'Chưa cập nhật');
    setFieldDisplay(els.bkViewNote, state.note, 'Chưa có ghi chú thêm');
  }

  function openBookingEdit() {
    els.bkInputName.value = state.homeName;
    els.bkInputAddress.value = state.address;
    els.bkInputDates.value = state.dates;
    els.bkInputTimes.value = state.times;
    els.bkInputNote.value = state.note;
    els.bookingReadView.classList.add('hidden');
    els.bookingEditForm.classList.remove('hidden');
    if (els.btnToggleEditNotes) els.btnToggleEditNotes.textContent = '✕ Đóng chỉnh sửa';
    els.bkInputName.focus();
  }

  function closeBookingEdit() {
    els.bookingEditForm.classList.add('hidden');
    els.bookingReadView.classList.remove('hidden');
    if (els.btnToggleEditNotes) els.btnToggleEditNotes.textContent = '✏️ Cập nhật thông tin home';
  }

  // --- Render Gallery & Tabs ---
  function renderGalleryTabs() {
    els.galleryTabs.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.key === 'all'
        ? PHOTOS.length
        : PHOTOS.filter((p) => p.category === cat.key).length;
      if (cat.key !== 'all' && count === 0) return '';
      const active = state.activeCategory === cat.key ? 'active' : '';
      return `
        <button type="button" class="chip ${active}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-category="${cat.key}">
          ${escapeHtml(cat.label)} <span class="tab-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  function getFilteredPhotos() {
    if (state.activeCategory === 'all') return PHOTOS;
    return PHOTOS.filter((p) => p.category === state.activeCategory);
  }

  function renderGallery() {
    const filtered = getFilteredPhotos();

    els.galleryMasonry.innerHTML = filtered.map((p, i) => `
      <figure class="masonry-item">
        <button type="button" class="masonry-btn" data-filtered-idx="${i}" aria-label="Xem ảnh: ${escapeHtml(p.caption)}">
          <img src="${escapeHtml(mediaUrl(p.src))}" alt="${escapeHtml(p.caption)}" decoding="async" />
          <span class="masonry-index">${p.index + 1}</span>
        </button>
        <figcaption class="masonry-caption">${escapeHtml(p.caption)}</figcaption>
      </figure>
    `).join('');

    els.galleryMasonry.querySelectorAll('.masonry-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-filtered-idx'), 10);
        openLightbox(filtered, idx);
      });
    });

    if (VIDEOS.length > 0) {
      els.videoSection.classList.remove('hidden');
      els.videoGrid.innerHTML = VIDEOS.map((v) => `
        <div class="video-card">
          <video controls playsinline preload="metadata" src="${escapeHtml(mediaUrl(v))}"></video>
        </div>
      `).join('');
    }
  }

  // --- Trip Displays & Budget ---
  function syncPriceInputs() {
    const val = state.pricePerNight > 0 ? String(state.pricePerNight) : '';
    if (els.budgetPriceInput && document.activeElement !== els.budgetPriceInput) {
      els.budgetPriceInput.value = val;
    }
  }

  function updateTripDisplays() {
    if (els.statPhotos) els.statPhotos.textContent = PHOTOS.length;
    if (els.statGuests) els.statGuests.textContent = `${state.guests} bạn`;

    document.querySelectorAll('.js-nights-label').forEach((el) => {
      el.textContent = `${state.nights} đêm`;
    });
    document.querySelectorAll('.js-guests-label').forEach((el) => {
      el.textContent = `${state.guests} người`;
    });

    syncPriceInputs();
    renderBookingInfo();
    renderBudgetCalculator();
  }

  function renderBudgetCalculator() {
    const stayPerPerson = state.pricePerNight > 0
      ? (state.pricePerNight * state.nights) / state.guests
      : 0;
    const transport = Math.max(0, parseInt(els.budgetTransport.value, 10) || 0);
    const food = Math.max(0, parseInt(els.budgetFood.value, 10) || 0);
    const extra = Math.max(0, parseInt(els.budgetExtra.value, 10) || 0);

    els.bdStay.textContent = stayPerPerson > 0 ? formatVndFull(stayPerPerson) : 'Chưa nhập giá';
    els.bdTransport.textContent = formatVndFull(transport);
    els.bdFood.textContent = formatVndFull(food);
    els.bdExtra.textContent = formatVndFull(extra);
    els.bdTotal.textContent = formatVndFull(stayPerPerson + transport + food + extra);
  }

  // --- Lightbox ---
  function openLightbox(items, startIndex) {
    if (!items || !items.length) return;
    state.lightbox = { items, index: Math.max(0, Math.min(items.length - 1, startIndex || 0)) };
    renderLightbox();
    els.lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox() {
    const { items, index } = state.lightbox;
    if (!items.length) return;
    const current = items[index];
    els.lbTitle.textContent = current.caption || state.homeName;
    els.lbCounter.textContent = `${index + 1} / ${items.length}`;
    els.lbImg.src = mediaUrl(current.src);
    els.lbImg.alt = current.caption || state.homeName;

    els.lbThumbs.innerHTML = items.map((item, i) => `
      <button type="button" class="lb-thumb-btn ${i === index ? 'active' : ''}" data-idx="${i}" aria-label="Xem ảnh ${i + 1}">
        <img src="${escapeHtml(mediaUrl(item.src))}" alt="" loading="lazy" />
      </button>
    `).join('');

    els.lbThumbs.querySelectorAll('.lb-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lightbox.index = parseInt(btn.getAttribute('data-idx'), 10);
        renderLightbox();
      });
    });

    const activeThumb = els.lbThumbs.querySelector('.lb-thumb-btn.active');
    if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function moveLightbox(delta) {
    const len = state.lightbox.items.length;
    if (!len) return;
    state.lightbox.index = (state.lightbox.index + delta + len) % len;
    renderLightbox();
  }

  function closeLightbox() {
    els.lightbox.classList.add('hidden');
    els.lbImg.src = '';
    document.body.style.overflow = '';
  }

  // --- Checklist ---
  function initChecklist() {
    document.querySelectorAll('.checklist input[type="checkbox"]').forEach((cb) => {
      const key = cb.getAttribute('data-task');
      cb.checked = !!state.tasks[key];
      cb.addEventListener('change', () => {
        state.tasks[key] = cb.checked;
        saveTasks();
      });
    });
  }

  // --- Events ---
  function bindEvents() {
    function onPriceInput(e) {
      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
      state.pricePerNight = val;
      saveBooking();
      updateTripDisplays();
    }
    if (els.budgetPriceInput) {
      els.budgetPriceInput.addEventListener('input', onPriceInput);
    }

    if (els.heroOpenAlbumBtn) {
      els.heroOpenAlbumBtn.addEventListener('click', () => switchTab('album', true));
    }

    document.querySelectorAll('[data-tab]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = el.getAttribute('data-tab');
        switchTab(tab, true);
      });
    });

    window.addEventListener('hashchange', () => {
      switchTab(getTabFromHash(), false);
    });

    els.galleryTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-category]');
      if (!tab) return;
      state.activeCategory = tab.getAttribute('data-category');
      renderGalleryTabs();
      renderGallery();
    });

    if (els.btnToggleEditNotes) {
      els.btnToggleEditNotes.addEventListener('click', () => {
        if (els.bookingEditForm.classList.contains('hidden')) openBookingEdit();
        else closeBookingEdit();
      });
    }
    if (els.btnEditBookingInline) {
      els.btnEditBookingInline.addEventListener('click', openBookingEdit);
    }
    if (els.btnCancelBooking) {
      els.btnCancelBooking.addEventListener('click', closeBookingEdit);
    }

    els.bookingEditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.homeName = els.bkInputName.value.trim() || DEFAULT_HOME_NAME;
      state.address = els.bkInputAddress.value.trim();
      state.dates = els.bkInputDates.value.trim();
      state.times = els.bkInputTimes.value.trim();
      state.note = els.bkInputNote.value.trim();
      saveBooking();
      renderBookingInfo();
      closeBookingEdit();
    });

    [els.budgetTransport, els.budgetFood, els.budgetExtra].forEach((el) => {
      el.addEventListener('input', renderBudgetCalculator);
      el.addEventListener('change', renderBudgetCalculator);
    });

    els.lbPrev.addEventListener('click', () => moveLightbox(-1));
    els.lbNext.addEventListener('click', () => moveLightbox(1));
    els.lbClose.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
      if (!els.lightbox.classList.contains('hidden')) {
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') moveLightbox(-1);
        else if (e.key === 'ArrowRight') moveLightbox(1);
      }
    });
  }

  // --- Countdown to 08:00 AM 25/01/2027 (ICT, UTC+7) ---
  const DEPARTURE_TIME = new Date('2027-01-25T08:00:00+07:00').getTime();

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    if (!els.tripCountdown || !els.cdUnits) return;
    const diff = DEPARTURE_TIME - Date.now();
    if (diff <= 0) {
      els.tripCountdown.innerHTML = '<span class="cd-done">🎉 Đã đến giờ lên Đà Lạt!</span>';
      return;
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (els.cdDays) els.cdDays.textContent = pad2(days);
    if (els.cdHours) els.cdHours.textContent = pad2(hours);
    if (els.cdMins) els.cdMins.textContent = pad2(mins);
    if (els.cdSecs) els.cdSecs.textContent = pad2(secs);
  }

  // --- Page Tab Switching ---
  const VALID_TABS = new Set(['home', 'album', 'planner']);

  function getTabFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (VALID_TABS.has(raw)) return raw;
    if (raw === 'gallery') return 'album';
    if (raw === 'trip-planner') return 'planner';
    return 'home';
  }

  function switchTab(tabName, updateHash) {
    const target = VALID_TABS.has(tabName) ? tabName : 'home';

    document.querySelectorAll('[data-tab-panel]').forEach((panel) => {
      const isActive = panel.getAttribute('data-tab-panel') === target;
      panel.classList.toggle('hidden', !isActive);
      if (isActive) {
        panel.classList.remove('tab-panel-enter');
        // Force reflow so the subtle fade animation replays cleanly
        void panel.offsetWidth;
        panel.classList.add('tab-panel-enter');
      }
    });

    document.querySelectorAll('.nav-links .nav-link[data-tab]').forEach((link) => {
      const isActive = link.getAttribute('data-tab') === target;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.pushState(null, '', `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --- Boot ---
  renderBentoMosaic();
  renderGalleryTabs();
  renderGallery();
  initChecklist();
  updateTripDisplays();
  bindEvents();
  switchTab(getTabFromHash(), false);
  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
