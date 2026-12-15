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

  function normalizeText(str) {
    return String(str ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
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
    if (!amount || amount <= 0) return 'Liên hệ chủ nhà';
    return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
  }

  // Known curated metadata parsed faithfully from each folder's .txt file
  const CURATED_META = {
    'căn 1': {
      title: 'SN Home — Sân Vườn Nhỏ Ấm Áp',
      tagline: 'Home xinh có sân vườn, xích đu, bồn tắm, máy chiếu và lò BBQ ngoài trời giữa phố.',
      pricePerNight: 1200000,
      priceLabel: '1.200.000đ / đêm',
      bedrooms: 2,
      bedroomDesc: '2 PN (1 đơn, 1 đôi)',
      bathrooms: 1,
      bathroomDesc: '1 WC (có bồn tắm)',
      capacityMin: 4,
      capacityMax: 6,
      capacityLabel: 'Nhóm 6 người',
      address: 'Nguyễn Trung Trực, P.3, Đà Lạt (cách trung tâm ~2km)',
      ward: 'Phường 3',
      parking: 'Mặt tiền đường chính, có chỗ đậu xe hơi',
      carAccess: true,
      hasBBQ: true,
      hasFirepit: false,
      hasProjector: true,
      hasPineView: false,
      hasAC: false,
      amenities: ['Sân vườn & xích đu', 'BBQ ngoài trời', 'Máy chiếu', 'Bồn tắm', 'Góc café vườn', 'Bếp đủ gia vị'],
      notes: [{ type: 'warn', text: 'Không hát karaoke' }]
    },
    'căn 2': {
      title: 'An Sơn — Không Gian Xanh Sân Vườn Rộng',
      tagline: 'Sân vườn thoáng mát đậm chất Đà Lạt, có khu đốt lửa trại & BBQ gần Datanla – Hồ Tuyền Lâm.',
      pricePerNight: 1100000,
      priceLabel: '1.100.000đ / đêm',
      bedrooms: 2,
      bedroomDesc: '2 PN (1 đơn + 1 đôi)',
      bathrooms: 2,
      bathroomDesc: '2 WC riêng bên ngoài',
      capacityMin: 4,
      capacityMax: 6,
      capacityLabel: 'Nhóm 4–6 người',
      address: 'Khu An Sơn, Đà Lạt (cách trung tâm ~2km, Chợ Đà Lạt ~3.5km)',
      ward: 'An Sơn · P.4',
      parking: 'Đường rộng xe 30 chỗ vào tận nơi, xe nhỏ đậu trước nhà',
      carAccess: true,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: false,
      hasPineView: false,
      hasAC: false,
      amenities: ['Sân vườn rộng', 'Khu đốt lửa trại', 'BBQ ngoài trời', 'Bếp đầy đủ tiện nghi', 'Gần Datanla & Tuyền Lâm'],
      notes: []
    },
    'căn 3': {
      title: 'GỖ 1 — Nhà Gỗ Sân Cỏ Đốt Lửa Trại',
      tagline: 'Nhà gỗ 2 tầng ấm cúng với 3 phòng ngủ đơn, sân BBQ ngoài trời và đốt lửa trại riêng biệt.',
      pricePerNight: 1700000,
      priceLabel: '1.700.000đ / đêm',
      bedrooms: 3,
      bedroomDesc: '3 PN đơn (1 trệt, 2 lầu)',
      bathrooms: 2,
      bathroomDesc: '2 WC ngoài',
      capacityMin: 5,
      capacityMax: 6,
      capacityLabel: 'Nhóm ~6 người',
      address: '11B Lương Thế Vinh, Phường 3, Đà Lạt',
      ward: 'Phường 3',
      parking: 'Chưa ghi rõ chỗ đậu ô tô trong mô tả',
      carAccess: false,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: false,
      hasPineView: false,
      hasAC: false,
      amenities: ['Nhà gỗ 2 tầng', 'Sân BBQ ngoài trời', 'Đốt lửa trại', 'Phòng khách & bếp riêng'],
      notes: [
        { type: 'warn', text: 'Không nhận thú cưng' },
        { type: 'info', text: 'Gỗ 1 & Gỗ 2 chung cổng nhưng lối đi & sân BBQ riêng biệt' }
      ]
    },
    'căn 4': {
      title: 'Home Trung Tâm — View Rừng Thông & Săn Mây',
      tagline: 'Ngay trung tâm (cách Hồ Xuân Hương 1km), có máy lạnh từng phòng ngủ, máy chiếu & sân vườn săn mây.',
      pricePerNight: 2500000,
      priceLabel: '2.500.000đ / đêm',
      bedrooms: 2,
      bedroomDesc: '2 PN đơn (Tầng 1)',
      bathrooms: 2,
      bathroomDesc: '2 WC ngoài',
      capacityMin: 4,
      capacityMax: 6,
      capacityLabel: 'Đoàn 4–6 bạn',
      address: 'Trung tâm Đà Lạt (cách Hồ Xuân Hương 1km, Chợ Đà Lạt 2km)',
      ward: 'Trung tâm',
      parking: 'Ô tô tới tận nơi, đường xuống dốc thoải, xe lớn vào thoải mái',
      carAccess: true,
      hasBBQ: true,
      hasFirepit: false,
      hasProjector: true,
      hasPineView: true,
      hasAC: true,
      amenities: ['View rừng thông & săn mây', 'Máy lạnh 2 PN', 'Máy chiếu', 'Sân vườn rộng + BBQ', 'Ô tô tận nơi'],
      notes: [{ type: 'info', text: 'Đường xuống home dốc thoải, đường rộng xe lớn vào thoải mái' }]
    },
    'căn 5': {
      title: 'Home Hồ Cá Koi — 14/2 Gio An Trung Tâm',
      tagline: 'Nguyên căn 3 phòng ngủ 3 WC, cửa kính view sân vườn & hồ cá Koi, chỉ 5 phút tới Chợ Đà Lạt.',
      pricePerNight: 0,
      priceLabel: 'Chưa ghi giá trong txt',
      bedrooms: 3,
      bedroomDesc: '3 phòng ngủ nguyên căn',
      bathrooms: 3,
      bathroomDesc: '3 WC',
      capacityMin: 6,
      capacityMax: 6,
      capacityLabel: '6 khách',
      address: '14/2 Gio An, Phường 5, TP. Đà Lạt (5 phút đến Chợ Đà Lạt)',
      ward: 'Phường 5',
      parking: 'Ô tô đến tận cửa, có cho thuê xe máy',
      carAccess: true,
      hasBBQ: true,
      hasFirepit: false,
      hasProjector: false,
      hasPineView: false,
      hasAC: false,
      amenities: ['Hồ cá Koi', 'Sân BBQ có mái che', '3 PN · 3 WC riêng', 'Wifi tốc độ cao', 'Cho thuê xe máy'],
      notes: [{ type: 'info', text: 'File mô tả chưa ghi giá/đêm — cần nhắn hỏi thêm chủ nhà' }]
    },
    'căn 6': {
      title: 'Mini Garden Tây Hồ — View Thông & Sương Sớm',
      tagline: 'Home gỗ cạnh rừng thông yên tĩnh, có hồ cá, xích đu, máy chiếu xem phim & khu đốt lửa trại.',
      pricePerNight: 1400000,
      priceLabel: '1.400.000đ / đêm',
      bedrooms: 2,
      bedroomDesc: '2 PN (1 giường 1m6 + 1 giường 2m4)',
      bathrooms: 2,
      bathroomDesc: '2 toilet',
      capacityMin: 4,
      capacityMax: 6,
      capacityLabel: '4–6 khách',
      address: 'Tây Hồ, Phường 11, Đà Lạt',
      ward: 'Phường 11',
      parking: 'Ô tô vào tận nơi, đậu được xe 4–7 chỗ trong sân',
      carAccess: true,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: true,
      hasPineView: true,
      hasAC: false,
      amenities: ['Cạnh rừng thông săn sương', 'Máy chiếu xem phim', 'Khu đốt lửa ngoài trời', 'BBQ & hồ cá', 'Đậu ô tô trong sân'],
      notes: [{ type: 'info', text: 'Check-in 14:00 · Check-out 12:00' }]
    },
    'căn 7': {
      title: 'Vintage Home — Huyền Trần Công Chúa',
      tagline: 'Decor vintage xinh xắn, bếp kiểu châu Âu, sân vườn BBQ đốt lửa trại & máy chiếu miễn phí.',
      pricePerNight: 1700000,
      priceLabel: '1.700.000đ / đêm',
      bedrooms: 3,
      bedroomDesc: '3 phòng ngủ đơn',
      bathrooms: 2,
      bathroomDesc: '2 toilet (1 trong, 1 ngoài)',
      capacityMin: 5,
      capacityMax: 6,
      capacityLabel: 'Nhóm ~6 khách',
      address: '91/10 Huyền Trần Công Chúa, P.4, Đà Lạt',
      ward: 'Phường 4',
      parking: 'Ô tô đậu bãi miễn phí cách nhà 100m, đi bộ vô nhà',
      carAccess: false,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: true,
      hasPineView: false,
      hasAC: false,
      amenities: ['Máy chiếu miễn phí', 'Decor vintage', 'Bếp kiểu châu Âu', 'Sân vườn BBQ & đốt lửa', 'Có Video Tour'],
      notes: [{ type: 'warn', text: 'Xe ô tô đậu cách nhà 100m (bãi miễn phí, đi bộ vô nhà)' }]
    },
    'căn 8': {
      title: 'Nhà Gỗ View Đồi Thông — Nguyễn Hoàng',
      tagline: 'Nhà gỗ nép lưng đồi nhìn ra rừng thông & biển mây sáng sớm, có 4 PN đơn, máy chiếu + loa & sân BBQ.',
      pricePerNight: 2300000,
      priceLabel: '2.300.000đ / đêm',
      bedrooms: 4,
      bedroomDesc: '4 phòng ngủ đơn',
      bathrooms: 3,
      bathroomDesc: '3 toilet (1 trong, 2 ngoài)',
      capacityMin: 6,
      capacityMax: 8,
      capacityLabel: 'Nhóm 6–8 khách',
      address: 'Nguyễn Hoàng, P.7, Đà Lạt (cách Chợ đêm 10 phút đi xe)',
      ward: 'Phường 7',
      parking: 'Ô tô đậu đầu dốc đi xuống 50m; xe máy đậu trong cổng',
      carAccess: false,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: true,
      hasPineView: true,
      hasAC: false,
      amenities: ['View đồi thông & mây', '4 PN · 3 WC rộng rãi', 'Máy chiếu + loa nhạc', 'Sân BBQ & bếp lửa', 'Có Video Tour'],
      notes: [
        { type: 'warn', text: 'Có con dốc 50m (không hợp người lớn tuổi/khó đi lại) · Nhà gỗ cách âm không tốt' }
      ],
      cleanDescriptionStart: 'Căn Homestay view đồi thông'
    },
    'căn 8.2': {
      title: 'Nhà Gỗ View Đồi Thông (Bộ Ảnh Căn 8.2)',
      tagline: '20 ảnh thực tế thuộc cụm nhà gỗ view đồi thông & săn mây (đã tách sang thư mục căn 8.2).',
      pricePerNight: 0,
      priceLabel: 'Xem giá ở Căn 8 / Hỏi thêm',
      bedrooms: 4,
      bedroomDesc: 'Xem thêm ở Căn 8 / chưa có txt riêng',
      bathrooms: 3,
      bathroomDesc: 'Chưa có txt riêng',
      capacityMin: 6,
      capacityMax: 8,
      capacityLabel: 'Nhóm 6–8 khách',
      address: 'Nguyễn Hoàng, P.7, Đà Lạt (cụm Căn 8)',
      ward: 'Phường 7',
      parking: 'Xem thông tin cụm Căn 8',
      carAccess: false,
      hasBBQ: true,
      hasFirepit: true,
      hasProjector: false,
      hasPineView: true,
      hasAC: false,
      amenities: ['View đồi thông & săn mây', 'Nhà gỗ ấm cúng', 'Sân BBQ ngoài trời', '20 ảnh thực tế'],
      notes: [
        { type: 'info', text: 'Thư mục căn 8.2 hiện chưa có file .txt mô tả riêng' }
      ]
    }
  };

  function fallbackParseFolder(raw) {
    const text = raw.rawText || '';
    const lower = normalizeText(text);
    const priceMatch = text.match(/(\d+(?:[.,]\d+)?)\s*tr\s*(\d+)?/i);
    let price = 0;
    if (priceMatch) {
      const major = parseFloat(priceMatch[1].replace(',', '.'));
      const minor = priceMatch[2] ? parseInt(priceMatch[2], 10) * 100000 : 0;
      price = Math.round(major * 1000000 + minor);
    }
    const pnMatch = text.match(/(\d+)\s*(?:phòng ngủ|pn)/i);
    const wcMatch = text.match(/(\d+)\s*(?:wc|toilet)/i);
    const firstLine = text.split(/\r?\n/).find((l) => l.trim().length > 0) || raw.folder;

    return {
      title: `${raw.folder.toUpperCase()} — ${firstLine.slice(0, 50)}`,
      tagline: text.slice(0, 140),
      pricePerNight: price,
      priceLabel: price > 0 ? `${formatVndFull(price)} / đêm` : 'Chưa ghi giá',
      bedrooms: pnMatch ? parseInt(pnMatch[1], 10) : 2,
      bedroomDesc: pnMatch ? `${pnMatch[1]} phòng ngủ` : 'Xem mô tả chi tiết',
      bathrooms: wcMatch ? parseInt(wcMatch[1], 10) : 1,
      bathroomDesc: wcMatch ? `${wcMatch[1]} WC` : 'Xem mô tả',
      capacityMin: 4,
      capacityMax: 6,
      capacityLabel: '4–6 khách',
      address: 'Đà Lạt',
      ward: 'Đà Lạt',
      parking: 'Xem mô tả chi tiết',
      carAccess: /o to|xe hoi|xe 30 cho/.test(lower),
      hasBBQ: /bbq|nuong/.test(lower),
      hasFirepit: /lua|dot lua/.test(lower),
      hasProjector: /may chieu/.test(lower),
      hasPineView: /thong|san may|doi/.test(lower),
      hasAC: /may lanh/.test(lower),
      amenities: ['Xem chi tiết mô tả'],
      notes: []
    };
  }

  const rawFolders = Array.isArray(window.RAW_HOMESTAY_FOLDERS) ? window.RAW_HOMESTAY_FOLDERS : [];
  const HOMESTAYS = rawFolders.map((raw, idx) => {
    const curated = CURATED_META[raw.folder] || fallbackParseFolder(raw);
    let cleanText = raw.rawText || '';
    let hadDuplicatePrefix = false;
    if (curated.cleanDescriptionStart) {
      const markerIdx = cleanText.indexOf(curated.cleanDescriptionStart);
      if (markerIdx > 0) {
        cleanText = cleanText.slice(markerIdx).trim();
        hadDuplicatePrefix = true;
      }
    }

    return {
      id: raw.folder,
      order: idx,
      folder: raw.folder,
      txtFileName: raw.txtFileName || 'mo-ta.txt',
      rawText: raw.rawText || '',
      cleanText,
      hadDuplicatePrefix,
      images: raw.images || [],
      videos: raw.videos || [],
      coverImage: (raw.images && raw.images[0]) || '',
      ...curated
    };
  });

  // --- App State ---
  const STORAGE_FAV = 'dalat_3n2d_favs_v1';
  const STORAGE_CMP = 'dalat_3n2d_cmp_v1';
  const STORAGE_TASKS = 'dalat_3n2d_tasks_v1';

  const state = {
    nights: 2,
    guests: 6,
    filter: 'all',
    search: '',
    sort: 'folder',
    favorites: new Set(JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]')),
    compare: JSON.parse(localStorage.getItem(STORAGE_CMP) || '[]').filter((id) => HOMESTAYS.some((h) => h.id === id)),
    tasks: JSON.parse(localStorage.getItem(STORAGE_TASKS) || '{}'),
    lightbox: {
      images: [],
      title: '',
      index: 0
    }
  };

  function saveState() {
    localStorage.setItem(STORAGE_FAV, JSON.stringify([...state.favorites]));
    localStorage.setItem(STORAGE_CMP, JSON.stringify(state.compare));
    localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.tasks));
  }

  // --- DOM References ---
  const els = {
    statHomes: document.getElementById('stat-homes'),
    statPhotos: document.getElementById('stat-photos'),
    statVideos: document.getElementById('stat-videos'),
    statPriceRange: document.getElementById('stat-price-range'),
    displayNights: document.getElementById('display-nights'),
    displayGuests: document.getElementById('display-guests'),
    avgPerPerson: document.getElementById('avg-per-person'),
    favCount: document.getElementById('fav-count'),
    compareCount: document.getElementById('compare-count'),
    btnFilterFav: document.getElementById('btn-filter-fav'),
    btnOpenCompare: document.getElementById('btn-open-compare'),
    searchInput: document.getElementById('search-input'),
    clearSearch: document.getElementById('clear-search'),
    filterChips: document.getElementById('filter-chips'),
    sortSelect: document.getElementById('sort-select'),
    resultsMeta: document.getElementById('results-meta'),
    grid: document.getElementById('homestay-grid'),
    emptyState: document.getElementById('empty-state'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    compareTray: document.getElementById('compare-tray'),
    trayCount: document.getElementById('tray-count'),
    trayNames: document.getElementById('tray-names'),
    trayClear: document.getElementById('tray-clear'),
    trayOpen: document.getElementById('tray-open'),
    detailModal: document.getElementById('detail-modal'),
    modalBody: document.getElementById('modal-body'),
    compareModal: document.getElementById('compare-modal'),
    compareTableWrap: document.getElementById('compare-table-wrap'),
    lightbox: document.getElementById('lightbox'),
    lbTitle: document.getElementById('lb-title'),
    lbCounter: document.getElementById('lb-counter'),
    lbImg: document.getElementById('lb-img'),
    lbThumbs: document.getElementById('lb-thumbs'),
    lbPrev: document.getElementById('lb-prev'),
    lbNext: document.getElementById('lb-next'),
    lbClose: document.getElementById('lb-close'),
    budgetSelect: document.getElementById('budget-homestay-select'),
    budgetTransport: document.getElementById('budget-transport'),
    budgetFood: document.getElementById('budget-food'),
    budgetExtra: document.getElementById('budget-extra'),
    bdStay: document.getElementById('bd-stay'),
    bdTransport: document.getElementById('bd-transport'),
    bdFood: document.getElementById('bd-food'),
    bdExtra: document.getElementById('bd-extra'),
    bdTotal: document.getElementById('bd-total')
  };

  // --- Hero Stats & Trip Estimator ---
  function renderHeroStats() {
    const totalPhotos = HOMESTAYS.reduce((sum, h) => sum + h.images.length, 0);
    const totalVideos = HOMESTAYS.reduce((sum, h) => sum + h.videos.length, 0);
    const prices = HOMESTAYS.map((h) => h.pricePerNight).filter((p) => p > 0);
    const minP = prices.length ? Math.min(...prices) : 0;
    const maxP = prices.length ? Math.max(...prices) : 0;

    els.statHomes.textContent = HOMESTAYS.length;
    els.statPhotos.textContent = totalPhotos;
    els.statVideos.textContent = totalVideos;
    els.statPriceRange.textContent = prices.length ? `${formatVnd(minP)} – ${formatVnd(maxP)}` : 'Đa dạng';
  }

  function updateTripDisplays() {
    els.displayNights.textContent = `${state.nights} đêm`;
    els.displayGuests.textContent = `${state.guests} người`;
    document.querySelectorAll('.js-nights-label').forEach((el) => {
      el.textContent = `${state.nights} đêm`;
    });
    document.querySelectorAll('.js-guests-label').forEach((el) => {
      el.textContent = `${state.guests} người`;
    });

    const priced = HOMESTAYS.filter((h) => h.pricePerNight > 0);
    if (priced.length) {
      const avgNight = priced.reduce((s, h) => s + h.pricePerNight, 0) / priced.length;
      const perPerson = (avgNight * state.nights) / state.guests;
      els.avgPerPerson.textContent = `~${formatVnd(perPerson)}`;
    }
    renderBudgetCalculator();
  }

  // --- Filtering & Sorting ---
  function getFilteredHomestays() {
    const q = normalizeText(state.search.trim());
    let list = HOMESTAYS.filter((h) => {
      if (state.filter === 'video' && h.videos.length === 0) return false;
      if (state.filter === 'fire' && !h.hasBBQ && !h.hasFirepit) return false;
      if (state.filter === 'projector' && !h.hasProjector) return false;
      if (state.filter === 'pine' && !h.hasPineView) return false;
      if (state.filter === 'car' && !h.carAccess) return false;
      if (state.filter === 'beds3plus' && h.bedrooms < 3) return false;
      if (state.filter === 'fav' && !state.favorites.has(h.id)) return false;

      if (q) {
        const hay = normalizeText([
          h.folder,
          h.title,
          h.tagline,
          h.address,
          h.ward,
          h.parking,
          h.amenities.join(' '),
          h.cleanText
        ].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === 'price-asc') {
        const pa = a.pricePerNight || Number.MAX_SAFE_INTEGER;
        const pb = b.pricePerNight || Number.MAX_SAFE_INTEGER;
        return pa - pb || a.order - b.order;
      }
      if (state.sort === 'price-desc') {
        return (b.pricePerNight || 0) - (a.pricePerNight || 0) || a.order - b.order;
      }
      if (state.sort === 'capacity-desc') {
        return b.capacityMax - a.capacityMax || a.order - b.order;
      }
      if (state.sort === 'media-desc') {
        return (b.images.length + b.videos.length * 10) - (a.images.length + a.videos.length * 10);
      }
      return a.order - b.order;
    });

    return list;
  }

  // --- Render Cards ---
  function renderGrid() {
    const list = getFilteredHomestays();
    els.favCount.textContent = state.favorites.size;
    els.compareCount.textContent = state.compare.length;
    els.btnFilterFav.classList.toggle('active', state.filter === 'fav');

    els.resultsMeta.textContent = `Đang hiển thị ${list.length} / ${HOMESTAYS.length} căn homestay cho chuyến đi ${state.nights} đêm (${state.guests} người).`;

    if (list.length === 0) {
      els.grid.innerHTML = '';
      els.emptyState.classList.remove('hidden');
      return;
    }

    els.emptyState.classList.add('hidden');

    els.grid.innerHTML = list.map((h) => {
      const isFav = state.favorites.has(h.id);
      const isCmp = state.compare.includes(h.id);
      const totalStay = h.pricePerNight > 0 ? h.pricePerNight * state.nights : 0;
      const perGuest = totalStay > 0 ? totalStay / state.guests : 0;
      const note = h.notes && h.notes[0];

      return `
        <article class="home-card" data-id="${escapeHtml(h.id)}">
          <div class="card-media" data-action="open" data-id="${escapeHtml(h.id)}">
            ${h.coverImage
              ? `<img src="${escapeHtml(mediaUrl(h.coverImage))}" alt="${escapeHtml(h.title)}" loading="lazy" />`
              : ''}
            <div class="card-media-overlay"></div>
            <div class="media-top-badges">
              <div class="badge-group">
                <span class="folder-badge">${escapeHtml(h.folder)}</span>
                ${h.videos.length > 0 ? `<span class="video-badge">🎬 ${h.videos.length} Video</span>` : ''}
                <span class="photo-badge">📸 ${h.images.length} ảnh</span>
              </div>
              <button
                type="button"
                class="fav-icon-btn ${isFav ? 'active' : ''}"
                data-action="fav"
                data-id="${escapeHtml(h.id)}"
                aria-label="Lưu căn yêu thích"
                title="${isFav ? 'Bỏ khỏi yêu thích' : 'Lưu yêu thích'}"
              >${isFav ? '❤️' : '🤍'}</button>
            </div>
            <div class="media-bottom-info">
              <span class="location-pill">📍 ${escapeHtml(h.ward)}</span>
            </div>
          </div>

          <div class="card-body">
            <h3 class="card-title" data-action="open" data-id="${escapeHtml(h.id)}">${escapeHtml(h.title)}</h3>
            <p class="card-tagline">${escapeHtml(h.tagline)}</p>

            <div class="specs-row">
              <span class="spec-pill">🛏️ ${escapeHtml(h.bedroomDesc)}</span>
              <span class="spec-pill">🚿 ${escapeHtml(h.bathroomDesc)}</span>
              <span class="spec-pill">👥 ${escapeHtml(h.capacityLabel)}</span>
            </div>

            <div class="amenity-tags">
              ${h.amenities.slice(0, 4).map((a) => `<span class="amenity-tag">${escapeHtml(a)}</span>`).join('')}
            </div>

            ${note ? `<div class="note-banner ${note.type === 'warn' ? 'warn' : ''}">${note.type === 'warn' ? '⚠️' : 'ℹ️'} ${escapeHtml(note.text)}</div>` : ''}
          </div>

          <div class="card-footer">
            <div class="price-block">
              <span class="price-main">${escapeHtml(h.priceLabel)}</span>
              <span class="price-sub">
                ${totalStay > 0
                  ? `${state.nights} đêm: <strong>${formatVnd(totalStay)}</strong> · ~${formatVnd(perGuest)}/người`
                  : 'Liên hệ để báo giá 2 đêm'}
              </span>
            </div>

            <div class="card-actions">
              <button
                type="button"
                class="btn btn-outline btn-sm ${isCmp ? 'active' : ''}"
                data-action="compare"
                data-id="${escapeHtml(h.id)}"
                title="Thêm vào bảng so sánh"
              >${isCmp ? '✓ Đã chọn' : '⚖️ So sánh'}</button>
              <button
                type="button"
                class="btn btn-primary btn-sm"
                data-action="open"
                data-id="${escapeHtml(h.id)}"
              >Xem ảnh &amp; Video</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function updateCompareTray() {
    if (state.compare.length === 0) {
      els.compareTray.classList.add('hidden');
      return;
    }
    els.compareTray.classList.remove('hidden');
    els.trayCount.textContent = state.compare.length;
    const names = state.compare
      .map((id) => {
        const h = HOMESTAYS.find((item) => item.id === id);
        return h ? h.folder.toUpperCase() : id;
      })
      .join(' · ');
    els.trayNames.textContent = names;
  }

  // --- Actions ---
  function toggleFav(id) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveState();
    renderGrid();
  }

  function toggleCompare(id) {
    const idx = state.compare.indexOf(id);
    if (idx >= 0) {
      state.compare.splice(idx, 1);
    } else {
      if (state.compare.length >= 4) {
        alert('Bạn chỉ nên so sánh tối đa 4 căn cùng lúc để bảng gọn dễ nhìn nhé!');
        return;
      }
      state.compare.push(id);
    }
    saveState();
    renderGrid();
    updateCompareTray();
  }

  // --- Detail Modal ---
  function openDetailModal(id) {
    const h = HOMESTAYS.find((item) => item.id === id);
    if (!h) return;

    const totalStay = h.pricePerNight > 0 ? h.pricePerNight * state.nights : 0;
    const perGuest = totalStay > 0 ? totalStay / state.guests : 0;
    const isFav = state.favorites.has(h.id);
    const isCmp = state.compare.includes(h.id);

    els.modalBody.innerHTML = `
      <div class="detail-header">
        <div>
          <span class="folder-badge">${escapeHtml(h.folder)}</span>
          <h2 id="modal-title">${escapeHtml(h.title)}</h2>
          <div class="detail-address">📍 ${escapeHtml(h.address)}</div>
        </div>
        <div class="detail-price-box">
          <span class="big">${escapeHtml(h.priceLabel)}</span>
          <span class="sub">
            ${totalStay > 0
              ? `Tổng ${state.nights} đêm: <strong>${formatVndFull(totalStay)}</strong><br/>Chia ${state.guests} người: ~${formatVndFull(perGuest)}/bạn`
              : 'Chưa có đơn giá trong file .txt'}
          </span>
        </div>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px;">
        <button type="button" class="btn btn-outline btn-sm" id="modal-fav-btn">${isFav ? '❤️ Đã lưu yêu thích' : '🤍 Lưu yêu thích'}</button>
        <button type="button" class="btn btn-outline btn-sm ${isCmp ? 'active' : ''}" id="modal-cmp-btn">${isCmp ? '✓ Đang trong so sánh' : '⚖️ Thêm vào so sánh'}</button>
        <button type="button" class="btn btn-primary btn-sm" id="modal-pick-budget">🧮 Chọn tính ngân sách 3N2Đ</button>
      </div>

      ${h.videos.length > 0 ? `
        <div class="media-section">
          <h3 class="media-section-title">🎬 Video quay thực tế (${h.videos.length})</h3>
          <div class="video-grid">
            ${h.videos.map((v) => `
              <div class="video-card">
                <video controls playsinline preload="metadata" src="${escapeHtml(mediaUrl(v))}"></video>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="detail-grid">
        <div class="info-box">
          <h3>🏡 Không gian &amp; Vị trí</h3>
          <ul class="info-list">
            <li><strong>Phòng ngủ:</strong> ${escapeHtml(h.bedroomDesc)}</li>
            <li><strong>Nhà vệ sinh:</strong> ${escapeHtml(h.bathroomDesc)}</li>
            <li><strong>Sức chứa phù hợp:</strong> ${escapeHtml(h.capacityLabel)}</li>
            <li><strong>Đỗ xe &amp; đường đi:</strong> ${escapeHtml(h.parking)}</li>
          </ul>
        </div>

        <div class="info-box">
          <h3>🌲 Tiện nghi &amp; Lưu ý</h3>
          <ul class="info-list">
            ${h.amenities.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
            ${h.notes.map((n) => `<li><strong>${n.type === 'warn' ? '⚠️ Lưu ý' : 'ℹ️ Ghi chú'}:</strong> ${escapeHtml(n.text)}</li>`).join('')}
          </ul>
        </div>
      </div>

      <details class="raw-txt-box" open>
        <summary>📄 Nội dung mô tả từ file <code>${escapeHtml(h.txtFileName || 'Chưa có file .txt')}</code></summary>
        ${h.hadDuplicatePrefix ? `<p style="font-size:0.8rem;color:#8a4f1d;margin:8px 0 0;">ℹ️ Ghi chú: File <code>.txt</code> gốc trong thư mục <code>${escapeHtml(h.folder)}</code> bị dính đoạn mô tả của Căn 7 ở đầu file, bên dưới đã tách đúng phần mô tả của <strong>${escapeHtml(h.folder)}</strong>.</p>` : ''}
        <pre class="raw-txt-pre">${escapeHtml(h.cleanText || 'Thư mục này hiện chưa có file .txt mô tả riêng.')}</pre>
      </details>

      <div class="media-section">
        <h3 class="media-section-title">📸 Toàn bộ hình ảnh thực tế (${h.images.length} ảnh — bấm vào ảnh để phóng to)</h3>
        <div class="photo-gallery-grid">
          ${h.images.map((img, i) => `
            <button type="button" class="gallery-thumb" data-lb-index="${i}" aria-label="Xem ảnh ${i + 1}">
              <img src="${escapeHtml(mediaUrl(img))}" alt="${escapeHtml(h.title)} - Ảnh ${i + 1}" loading="lazy" />
              <span class="thumb-index">${i + 1}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    els.modalBody.scrollTop = 0;
    els.detailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-fav-btn').addEventListener('click', () => {
      toggleFav(h.id);
      openDetailModal(h.id);
    });
    document.getElementById('modal-cmp-btn').addEventListener('click', () => {
      toggleCompare(h.id);
      openDetailModal(h.id);
    });
    document.getElementById('modal-pick-budget').addEventListener('click', () => {
      els.budgetSelect.value = h.id;
      renderBudgetCalculator();
      closeModal('detail');
      document.getElementById('trip-planner').scrollIntoView({ behavior: 'smooth' });
    });

    els.modalBody.querySelectorAll('.gallery-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-lb-index'), 10);
        openLightbox(h.images, h.title, idx);
      });
    });
  }

  // --- Compare Modal ---
  function openCompareModal() {
    const items = state.compare
      .map((id) => HOMESTAYS.find((h) => h.id === id))
      .filter(Boolean);

    if (items.length === 0) {
      els.compareTableWrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚖️</div>
          <h3>Chưa chọn căn nào để so sánh</h3>
          <p>Hãy bấm nút <strong>"⚖️ So sánh"</strong> trên tối đa 4 thẻ homestay để đặt lên bàn cân nhé.</p>
        </div>
      `;
    } else {
      const boolIcon = (v) => (v ? '✅ Có' : '—');
      els.compareTableWrap.innerHTML = `
        <table class="compare-table">
          <thead>
            <tr>
              <th>Tiêu chí</th>
              ${items.map((h) => `
                <th>
                  ${h.coverImage ? `<img class="compare-cover" src="${escapeHtml(mediaUrl(h.coverImage))}" alt="${escapeHtml(h.title)}" />` : ''}
                  <div>${escapeHtml(h.folder.toUpperCase())} · ${escapeHtml(h.title)}</div>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Giá / đêm</th>
              ${items.map((h) => `<td><strong>${escapeHtml(h.priceLabel)}</strong></td>`).join('')}
            </tr>
            <tr>
              <th>Tổng ${state.nights} đêm &amp; Chia ${state.guests} bạn</th>
              ${items.map((h) => {
                if (!h.pricePerNight) return '<td>Chưa ghi giá</td>';
                const total = h.pricePerNight * state.nights;
                return `<td><strong>${formatVndFull(total)}</strong><br/><span style="color:#5a655e;">~${formatVndFull(total / state.guests)} / người</span></td>`;
              }).join('')}
            </tr>
            <tr>
              <th>Phòng ngủ &amp; WC</th>
              ${items.map((h) => `<td>${escapeHtml(h.bedroomDesc)}<br/>${escapeHtml(h.bathroomDesc)}</td>`).join('')}
            </tr>
            <tr>
              <th>Sức chứa</th>
              ${items.map((h) => `<td>${escapeHtml(h.capacityLabel)}</td>`).join('')}
            </tr>
            <tr>
              <th>Vị trí</th>
              ${items.map((h) => `<td>${escapeHtml(h.address)}</td>`).join('')}
            </tr>
            <tr>
              <th>Đậu xe ô tô</th>
              ${items.map((h) => `<td>${escapeHtml(h.parking)}</td>`).join('')}
            </tr>
            <tr>
              <th>BBQ ngoài trời</th>
              ${items.map((h) => `<td>${boolIcon(h.hasBBQ)}</td>`).join('')}
            </tr>
            <tr>
              <th>Đốt lửa trại</th>
              ${items.map((h) => `<td>${boolIcon(h.hasFirepit)}</td>`).join('')}
            </tr>
            <tr>
              <th>Máy chiếu</th>
              ${items.map((h) => `<td>${boolIcon(h.hasProjector)}</td>`).join('')}
            </tr>
            <tr>
              <th>View thông / Săn mây</th>
              ${items.map((h) => `<td>${boolIcon(h.hasPineView)}</td>`).join('')}
            </tr>
            <tr>
              <th>Video quay thực tế</th>
              ${items.map((h) => `<td>${h.videos.length > 0 ? `🎬 ${h.videos.length} video` : 'Không có'} (${h.images.length} ảnh)</td>`).join('')}
            </tr>
            <tr>
              <th>Lưu ý</th>
              ${items.map((h) => `<td>${h.notes.length ? h.notes.map((n) => escapeHtml(n.text)).join('<br/>') : 'Không có lưu ý đặc biệt'}</td>`).join('')}
            </tr>
          </tbody>
        </table>
      `;
    }

    els.compareModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(type) {
    if (type === 'detail') {
      els.detailModal.querySelectorAll('video').forEach((v) => v.pause());
      els.detailModal.classList.add('hidden');
    } else if (type === 'compare') {
      els.compareModal.classList.add('hidden');
    }
    if (els.detailModal.classList.contains('hidden') && els.compareModal.classList.contains('hidden') && els.lightbox.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  // --- Lightbox ---
  function openLightbox(images, title, startIndex) {
    state.lightbox = { images, title, index: startIndex || 0 };
    renderLightbox();
    els.lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox() {
    const { images, title, index } = state.lightbox;
    if (!images.length) return;
    const src = mediaUrl(images[index]);
    els.lbTitle.textContent = title;
    els.lbCounter.textContent = `${index + 1} / ${images.length}`;
    els.lbImg.src = src;
    els.lbImg.alt = `${title} - Ảnh ${index + 1}`;

    els.lbThumbs.innerHTML = images.map((img, i) => `
      <button type="button" class="lb-thumb-btn ${i === index ? 'active' : ''}" data-idx="${i}">
        <img src="${escapeHtml(mediaUrl(img))}" alt="" loading="lazy" />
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
    const len = state.lightbox.images.length;
    if (!len) return;
    state.lightbox.index = (state.lightbox.index + delta + len) % len;
    renderLightbox();
  }

  function closeLightbox() {
    els.lightbox.classList.add('hidden');
    els.lbImg.src = '';
    if (els.detailModal.classList.contains('hidden') && els.compareModal.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  // --- Budget Planner & Checklist ---
  function initPlanner() {
    els.budgetSelect.innerHTML = HOMESTAYS.map((h) => `
      <option value="${escapeHtml(h.id)}">
        ${escapeHtml(h.folder.toUpperCase())} — ${escapeHtml(h.title)} (${h.pricePerNight ? formatVnd(h.pricePerNight) + '/đêm' : 'Chưa ghi giá'})
      </option>
    `).join('');

    document.querySelectorAll('.checklist input[type="checkbox"]').forEach((cb) => {
      const key = cb.getAttribute('data-task');
      cb.checked = !!state.tasks[key];
      cb.addEventListener('change', () => {
        state.tasks[key] = cb.checked;
        saveState();
      });
    });

    renderBudgetCalculator();
  }

  function renderBudgetCalculator() {
    const selected = HOMESTAYS.find((h) => h.id === els.budgetSelect.value) || HOMESTAYS[0];
    const stayPerPerson = selected && selected.pricePerNight
      ? (selected.pricePerNight * state.nights) / state.guests
      : 0;
    const transport = Math.max(0, parseInt(els.budgetTransport.value, 10) || 0);
    const food = Math.max(0, parseInt(els.budgetFood.value, 10) || 0);
    const extra = Math.max(0, parseInt(els.budgetExtra.value, 10) || 0);

    els.bdStay.textContent = stayPerPerson > 0 ? formatVndFull(stayPerPerson) : 'Chưa có giá';
    els.bdTransport.textContent = formatVndFull(transport);
    els.bdFood.textContent = formatVndFull(food);
    els.bdExtra.textContent = formatVndFull(extra);
    els.bdTotal.textContent = formatVndFull(stayPerPerson + transport + food + extra);
  }

  // --- Wire Events ---
  function bindEvents() {
    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        if (target === 'nights') {
          state.nights = Math.min(7, Math.max(1, state.nights + delta));
        } else if (target === 'guests') {
          state.guests = Math.min(16, Math.max(2, state.guests + delta));
        }
        updateTripDisplays();
        renderGrid();
      });
    });

    els.searchInput.addEventListener('input', () => {
      state.search = els.searchInput.value;
      els.clearSearch.classList.toggle('hidden', state.search.length === 0);
      renderGrid();
    });

    els.clearSearch.addEventListener('click', () => {
      state.search = '';
      els.searchInput.value = '';
      els.clearSearch.classList.add('hidden');
      renderGrid();
    });

    els.filterChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      state.filter = chip.getAttribute('data-filter');
      els.filterChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderGrid();
    });

    els.btnFilterFav.addEventListener('click', () => {
      state.filter = state.filter === 'fav' ? 'all' : 'fav';
      els.filterChips.querySelectorAll('.chip').forEach((c) => {
        c.classList.toggle('active', c.getAttribute('data-filter') === state.filter);
      });
      renderGrid();
      document.getElementById('homestays').scrollIntoView({ behavior: 'smooth' });
    });

    els.sortSelect.addEventListener('change', () => {
      state.sort = els.sortSelect.value;
      renderGrid();
    });

    els.resetFiltersBtn.addEventListener('click', () => {
      state.filter = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.clearSearch.classList.add('hidden');
      els.filterChips.querySelectorAll('.chip').forEach((c) => {
        c.classList.toggle('active', c.getAttribute('data-filter') === 'all');
      });
      renderGrid();
    });

    els.grid.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-action]');
      if (!trigger) return;
      const action = trigger.getAttribute('data-action');
      const id = trigger.getAttribute('data-id');
      if (action === 'fav') toggleFav(id);
      else if (action === 'compare') toggleCompare(id);
      else if (action === 'open') openDetailModal(id);
    });

    els.btnOpenCompare.addEventListener('click', openCompareModal);
    els.trayOpen.addEventListener('click', openCompareModal);
    els.trayClear.addEventListener('click', () => {
      state.compare = [];
      saveState();
      renderGrid();
      updateCompareTray();
    });

    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.getAttribute('data-close')));
    });

    els.lbPrev.addEventListener('click', () => moveLightbox(-1));
    els.lbNext.addEventListener('click', () => moveLightbox(1));
    els.lbClose.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
      if (!els.lightbox.classList.contains('hidden')) {
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') moveLightbox(-1);
        else if (e.key === 'ArrowRight') moveLightbox(1);
        return;
      }
      if (e.key === 'Escape') {
        closeModal('detail');
        closeModal('compare');
      }
    });

    [els.budgetSelect, els.budgetTransport, els.budgetFood, els.budgetExtra].forEach((el) => {
      el.addEventListener('input', renderBudgetCalculator);
      el.addEventListener('change', renderBudgetCalculator);
    });
  }

  // --- Boot ---
  renderHeroStats();
  initPlanner();
  updateTripDisplays();
  renderGrid();
  updateCompareTray();
  bindEvents();
})();
