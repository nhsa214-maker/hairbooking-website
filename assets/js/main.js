(function () {
  'use strict';

  var AUTH_KEYS = {
    users: 'flora-users',
    session: 'flora-session',
    bookings: 'flora-bookings'
  };

  var hasLocalStorage = (function () {
    try {
      window.localStorage.setItem('_flora_check', '1');
      window.localStorage.removeItem('_flora_check');
      return true;
    } catch (e) {
      return false;
    }
  })();

  function getAuthSession() {
    if (!hasLocalStorage) return null;
    try {
      var rawSession = window.localStorage.getItem(AUTH_KEYS.session);
      if (!rawSession) return null;
      var s = JSON.parse(rawSession);
      if (!s || !s.id || !s.role) return null;
      var rawUsers = window.localStorage.getItem(AUTH_KEYS.users);
      if (rawUsers) {
        var users = JSON.parse(rawUsers);
        if (Array.isArray(users)) {
          var found = users.find(function (u) { return u.id === s.id && u.role === s.role; });
          if (!found) {
            window.localStorage.removeItem(AUTH_KEYS.session);
            return null;
          }
          return {
            id: found.id,
            name: found.name,
            email: found.email,
            phone: found.phone || '',
            role: found.role
          };
        }
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  // Cổng kiểm tra đăng nhập: mọi trang khách yêu cầu đăng nhập tài khoản Khách hàng
  var activeUser = getAuthSession();
  if (hasLocalStorage) {
    if (!activeUser) {
      document.documentElement.style.visibility = 'hidden';
      window.location.replace('login.html');
      return;
    }
    if (activeUser.role === 'staff' || activeUser.role === 'admin') {
      document.documentElement.style.visibility = 'hidden';
      window.location.replace('noibo.html');
      return;
    }
  }

  function afterRestore(fix) {
    window.addEventListener('pageshow', function (e) { if (e.persisted) fix(); });
  }

  var FLORA = {
    salon: {
      name: 'Flora Hair',
      short: 'Flora',
      street: '123 Võ Văn Ngân',
      city: 'Thủ Đức, TP. Hồ Chí Minh',
      phone: '0909 123 456',
      phoneHref: '+84909123456',
      email: 'hello@florahair.example',
      currency: 'VND',
      locale: 'vi-VN'
    },
    hours: [
      { day: 0, label: 'Chủ nhật', open: '10:00', close: '16:00' },
      { day: 1, label: 'Thứ Hai', open: null, close: null },
      { day: 2, label: 'Thứ Ba', open: '09:00', close: '19:00' },
      { day: 3, label: 'Thứ Tư', open: '09:00', close: '19:00' },
      { day: 4, label: 'Thứ Năm', open: '09:00', close: '20:00' },
      { day: 5, label: 'Thứ Sáu', open: '09:00', close: '19:00' },
      { day: 6, label: 'Thứ Bảy', open: '08:30', close: '17:00' }
    ],
    categories: [
      { id: 'hair', label: 'Tóc' },
      { id: 'colour', label: 'Nhuộm' },
      { id: 'shampoo', label: 'Gội đầu' }
    ],
    services: [
      { id: 'signature-cut', cat: 'hair', name: 'Cắt thiết kế và sấy tạo kiểu', mins: 60, price: 350000 },
      { id: 'restyle', cat: 'hair', name: 'Tư vấn và cắt đổi kiểu tóc', mins: 75, price: 480000 },
      { id: 'blow-dry', cat: 'hair', name: 'Gội sấy tạo kiểu bồng bềnh', mins: 45, price: 220000 },
      { id: 'short-cut', cat: 'hair', name: 'Cắt tóc ngắn tỉa gọn dáng', mins: 30, price: 200000 },
      { id: 'event-styling', cat: 'hair', name: 'Tạo kiểu và búi tóc dự tiệc', mins: 90, price: 650000 },
      { id: 'balayage', cat: 'colour', name: 'Nhuộm Balayage phủ bóng', mins: 180, price: 1400000 },
      { id: 'full-colour', cat: 'colour', name: 'Nhuộm toàn bộ và phục hồi liên kết', mins: 120, price: 800000 },
      { id: 'root-touch-up', cat: 'colour', name: 'Nhuộm dặm chân phủ bạc', mins: 75, price: 500000 },
      { id: 'half-highlights', cat: 'colour', name: 'Nhuộm highlight tạo điểm sáng', mins: 120, price: 900000 },
      { id: 'gloss', cat: 'colour', name: 'Phủ bóng và cân chỉnh sắc tóc', mins: 45, price: 380000 },
      { id: 'herbal-head-spa', cat: 'shampoo', name: 'Gội đầu dưỡng sinh thảo dược', mins: 60, price: 250000 },
      { id: 'scalp-detox-wash', cat: 'shampoo', name: 'Gội thanh lọc và tẩy tế bào chết da đầu', mins: 45, price: 220000 },
      { id: 'luxury-royal-head-spa', cat: 'shampoo', name: 'Gội dưỡng sinh chuyên sâu kết hợp đá nóng', mins: 90, price: 450000 },
      { id: 'hair-mask-addon', cat: 'shampoo', name: 'Ủ hấp phục hồi tóc (dịch vụ thêm)', mins: 15, price: 120000 }
    ],
    looks: [
      { id: 'honey-balayage', cat: 'colour', title: 'Balayage màu mật ong', img: 'assets/img/looks/balayage.png', service: 'balayage' },
      { id: 'copper-gloss', cat: 'colour', title: 'Phủ bóng ánh đồng', img: 'assets/img/looks/adong.png', service: 'gloss' },
      { id: 'ash-blonde', cat: 'colour', title: 'Nhuộm vàng khói dịu nhẹ', img: 'assets/img/looks/vkhoi.png', service: 'full-colour' },
      { id: 'bob', cat: 'hair', title: 'Tóc bob Pháp kèm mái', img: 'assets/img/looks/bob.png', service: 'signature-cut' },
      { id: 'shag', cat: 'hair', title: 'Tóc shag xoăn tự nhiên', img: 'assets/img/looks/shag.png', service: 'restyle' },
      { id: 'crop', cat: 'hair', title: 'Tóc crop tỉa kết cấu', img: 'assets/img/looks/crop.png', service: 'short-cut' },
      { id: 'tiec', cat: 'hair', title: 'Tóc búi tiệc vườn', img: 'assets/img/looks/tiec.png', service: 'event-styling' },
      { id: 'txoan', cat: 'hair', title: 'Tóc sóng lơi dự tiệc', img: 'assets/img/looks/txoan.png', service: 'event-styling' },
      { id: 'herbal-head-spa', cat: 'shampoo', title: 'Gội đầu dưỡng sinh thảo dược', img: 'assets/img/looks/dsinh.png', service: 'herbal-head-spa' },
      { id: 'scalp-detox-wash', cat: 'shampoo', title: 'Gội thanh lọc và tẩy tế bào chết da đầu', img: 'assets/img/looks/dstbc.png', service: 'scalp-detox-wash' }
    ],
    lookCategories: [
      { id: 'colour', label: 'Nhuộm' },
      { id: 'hair', label: 'Tóc' },
      { id: 'shampoo', label: 'Gội đầu' }
    ],
    team: [
      { id: 'manh', userId: 'u-staff-manh', name: 'Minh Anh', img: 'assets/img/team/manh.png' },
      { id: 'hnam', userId: 'u-staff-hnam', name: 'Hoàng Nam', img: 'assets/img/team/hnam.png' },
      { id: 'klinh', userId: 'u-staff-klinh', name: 'Khánh Linh', img: 'assets/img/team/klinh.png' },
      { id: 'tkiet', userId: 'u-staff-tkiet', name: 'Tuấn Kiệt', img: 'assets/img/team/tkiet.png' },
      { id: 'ttruc', userId: 'u-staff-ttruc', name: 'Thanh Trúc', img: 'assets/img/team/ttruc.png' }
    ]
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(window.location.search);
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var safeStorage = (function () {
    var local = hasLocalStorage ? window.localStorage : null;
    var memory = Object.create(null);
    return {
      getItem: function (key) {
        if (key in memory) return memory[key];
        try { return local ? local.getItem(key) : null; } catch (e) { return null; }
      },
      setItem: function (key, value) {
        if (local) {
          try { local.setItem(key, String(value)); delete memory[key]; return; } catch (e) { /* full */ }
        }
        memory[key] = String(value);
      },
      removeItem: function (key) {
        delete memory[key];
        if (local) { try { local.removeItem(key); } catch (e) { /* blocked */ } }
      }
    };
  })();

  var store = {
    get: function (key) {
      try { return JSON.parse(safeStorage.getItem(key)); } catch (e) { return null; }
    },
    set: function (key, value) {
      try { safeStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    },
    remove: function (key) {
      try { safeStorage.removeItem(key); } catch (e) { /* private mode */ }
    }
  };

  // Tạo mã đặt lịch dạng FL-YYMMDDXX (6 số năm-tháng-ngày + 2 số STT đặt lịch)
  var REF_SEQ_KEY = 'flora-ref-seq';
  function makeRef(date) {
    var d = date || new Date();
    var ymd = String(d.getFullYear()).slice(-2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    var seqMap = store.get(REF_SEQ_KEY);
    if (!seqMap || typeof seqMap !== 'object' || Array.isArray(seqMap)) seqMap = {};
    var count = (typeof seqMap[ymd] === 'number' ? seqMap[ymd] : 0) + 1;
    seqMap[ymd] = count;
    store.set(REF_SEQ_KEY, seqMap);
    return 'FL-' + ymd + String(count).padStart(2, '0');
  }

  var hasOwn = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var serviceById = {};
  FLORA.services.forEach(function (s) { serviceById[s.id] = s; });

  function money(n) {
    var whole = Math.round(n * 100) % 100 === 0;
    return new Intl.NumberFormat(FLORA.salon.locale, {
      style: 'currency',
      currency: FLORA.salon.currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2
    }).format(n);
  }

  function duration(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    if (h && mm) return h + ' giờ ' + mm + ' phút';
    return h ? h + ' giờ' : mm + ' phút';
  }

  function toMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function hhmm(min) { var h = Math.floor(min / 60); return String(h).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
  function dateKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fmtDateShort(ds) {
    if (!ds) return '';
    var p = String(ds).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ds;
  }

  var DAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var MONTH = ['tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6', 'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'];
  function longDate(d) { return DAY[d.getDay()] + ', ngày ' + d.getDate() + ' ' + MONTH[d.getMonth()]; }

  // Lịch trống cách nhau mỗi 30 phút theo giờ mở cửa và ngày nghỉ của salon
  function hoursFor(date) { return FLORA.hours[date.getDay()]; }

  function slotsFor(date, serviceIds, now) {
    var h = hoursFor(date);
    if (!h || !h.open || !serviceIds.length) return [];
    var mins = serviceIds.reduce(function (sum, id) {
      return sum + (hasOwn(serviceById, id) ? serviceById[id].mins : 0);
    }, 0);
    if (mins <= 0) return [];
    var open = toMin(h.open), close = toMin(h.close);
    var isToday = dateKey(now) === dateKey(date);
    var earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 60 : open;
    var out = [];
    for (var t = open; t + mins <= close; t += 30) {
      if (t >= earliest) out.push(t);
    }
    return out;
  }

  // ============ THANH TÀI KHOẢN & MODAL "LỊCH CỦA TÔI" (KHÁCH HÀNG) ============
  var CUST_ST = {
    pending: { label: 'Chờ duyệt', bg: '#f6ebd1', fg: '#7a520d' },
    confirmed: { label: 'Đã duyệt', bg: '#dcebe0', fg: '#1f5c35' },
    cancelled: { label: 'Đã hủy', bg: '#f4dfde', fg: '#842b28' }
  };

  function getMyBookings() {
    var all = store.get(AUTH_KEYS.bookings);
    if (!Array.isArray(all) || !activeUser) return [];
    return all.filter(function (b) {
      if (b.userId) return b.userId === activeUser.id;
      return Boolean(activeUser.email && b.email && b.email.toLowerCase() === activeUser.email.toLowerCase());
    }).map(function (b) {
      var st = b.status;
      if (st === 'in_progress' || st === 'completed') st = 'confirmed';
      if (!CUST_ST[st]) st = 'pending';
      return Object.assign({}, b, { status: st });
    }).sort(function (a, b) {
      return (b.date + ' ' + b.time).localeCompare(a.date + ' ' + a.time);
    });
  }

  function mountCustomerBar() {
    if (!activeUser || activeUser.role !== 'customer') return;
    if (document.getElementById('flora-acc-bar')) return;

    var style = document.createElement('style');
    style.textContent = [
      '#flora-acc-bar{position:fixed;bottom:18px;left:18px;z-index:38;display:inline-flex;align-items:center;gap:6px;padding:6px 8px 6px 12px;border-radius:999px;background:rgba(248,249,244,.96);backdrop-filter:blur(8px);border:1px solid #cfd5c4;box-shadow:0 12px 30px -16px rgba(35,45,33,.48);font-family:"Be Vietnam Pro",system-ui,sans-serif;font-size:13px;color:#232d21;max-width:calc(100vw - 36px);}',
      'body.menu-is-open #flora-acc-bar{opacity:0;pointer-events:none;}',
      '.flora-acc-name{font-weight:600;max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.flora-acc-btn{border:1px solid #cfd5c4;background:#eceee3;color:#232d21;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;line-height:1.2;}',
      '.flora-acc-btn:hover{background:#dfe4d4;}',
      '.flora-acc-btn-dark{background:#232d21;color:#eceee3;border-color:#232d21;}',
      '.flora-acc-btn-dark:hover{background:#344331;}',
      '.flora-acc-count{background:#6d4c5b;color:#fff;border-radius:999px;padding:1px 6px;font-size:11px;font-weight:600;}',
      '#flora-my-bookings{border:1px solid #cfd5c4;border-radius:20px;padding:0;width:min(620px,calc(100vw - 24px));max-height:85vh;background:#f8f9f4;color:#232d21;box-shadow:0 30px 70px -25px rgba(35,45,33,.55);font-family:"Be Vietnam Pro",system-ui,sans-serif;}',
      '#flora-my-bookings::backdrop{background:rgba(35,45,33,.48);}',
      '.fmb-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #cfd5c4;position:sticky;top:0;background:#f8f9f4;}',
      '.fmb-head h2{margin:0;font-family:"Playfair Display",Georgia,serif;font-size:1.35rem;font-weight:600;}',
      '.fmb-body{padding:16px 20px 22px;display:grid;gap:12px;overflow-y:auto;}',
      '.fmb-card{background:#fff;border:1px solid #dfe4d4;border-radius:14px;padding:14px 16px;display:grid;gap:6px;}',
      '.fmb-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}',
      '.fmb-badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:500;}',
      '.fmb-meta{font-size:13px;color:#5c6659;}',
      '.fmb-cancel{border:0;background:#f4dfde;color:#842b28;border-radius:999px;padding:5px 12px;font-size:12px;font-weight:500;cursor:pointer;}',
      '.fmb-cancel:hover{filter:brightness(.95);}',
      '.fmb-empty{text-align:center;color:#5c6659;padding:24px 8px;font-size:14px;}',
      '@media(max-width:480px){#flora-acc-bar{bottom:12px;left:12px;gap:5px;padding:5px 6px 5px 10px;}.flora-acc-name{max-width:74px;font-size:12px;}.flora-acc-btn{padding:5px 9px;font-size:11.5px;}}'
    ].join('');
    document.head.appendChild(style);

    var shortName = activeUser.name.trim().split(/\s+/).pop() || activeUser.name;
    var bar = document.createElement('aside');
    bar.id = 'flora-acc-bar';
    bar.setAttribute('aria-label', 'Tài khoản khách hàng');
    bar.innerHTML =
      '<span class="flora-acc-name" title="' + esc(activeUser.name) + '">' + esc(shortName) + '</span>' +
      '<button type="button" class="flora-acc-btn" id="flora-open-mybk">Lịch của tôi <span class="flora-acc-count" id="flora-mybk-cnt" hidden>0</span></button>' +
      '<button type="button" class="flora-acc-btn flora-acc-btn-dark" id="flora-logout-btn">Đăng xuất</button>';
    document.body.appendChild(bar);

    var dlg = document.createElement('dialog');
    dlg.id = 'flora-my-bookings';
    dlg.innerHTML =
      '<div class="fmb-head">' +
        '<div><h2>Lịch hẹn của tôi</h2><div class="fmb-meta">' + esc(activeUser.name) + ' · ' + esc(activeUser.email) + '</div></div>' +
        '<button type="button" class="flora-acc-btn" id="flora-close-mybk">Đóng</button>' +
      '</div>' +
      '<div class="fmb-body" id="flora-mybk-list"></div>';
    document.body.appendChild(dlg);

    function paintMyBookingsBadge() {
      var activeCnt = getMyBookings().filter(function (b) { return b.status === 'pending' || b.status === 'confirmed'; }).length;
      var badge = document.getElementById('flora-mybk-cnt');
      if (badge) {
        badge.textContent = String(activeCnt);
        badge.hidden = activeCnt === 0;
      }
    }

    function renderMyBookingsList() {
      var listEl = document.getElementById('flora-mybk-list');
      if (!listEl) return;
      var items = getMyBookings();
      if (!items.length) {
        listEl.innerHTML = '<div class="fmb-empty">Bạn chưa có lịch hẹn nào. <a href="book.html" style="color:#232d21;font-weight:600;text-decoration:underline;">Đặt lịch ngay</a></div>';
        return;
      }
      listEl.innerHTML = items.map(function (b) {
        var st = CUST_ST[b.status] || CUST_ST.pending;
        var svNames = (b.services || []).map(function (id) {
          return hasOwn(serviceById, id) ? serviceById[id].name : id;
        }).join(', ');
        var canCancel = (b.status === 'pending' || b.status === 'confirmed') && !b.doneById;
        return '<div class="fmb-card">' +
          '<div class="fmb-top">' +
            '<strong>' + esc(b.ref) + '</strong>' +
            '<span class="fmb-badge" style="background:' + st.bg + ';color:' + st.fg + ';">' + st.label + '</span>' +
          '</div>' +
          '<div style="font-size:14px;">' + esc(svNames) + '</div>' +
          '<div class="fmb-meta">' + fmtDateShort(b.date) + ' · ' + esc(b.time) + ' · <strong>' + money(b.total || 0) + '</strong></div>' +
          '<div class="fmb-top" style="margin-top:4px;">' +
            (b.doneByName ? '<span class="fmb-meta" style="color:#6d4c5b;font-weight:500;">Đã thực hiện bởi: ' + esc(b.doneByName) + '</span>' : '<span></span>') +
            (canCancel ? '<button type="button" class="fmb-cancel" data-cancel-ref="' + esc(b.ref) + '">Hủy lịch</button>' : '') +
          '</div>' +
        '</div>';
      }).join('');
    }

    window.floraOpenMyBookings = function () {
      renderMyBookingsList();
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.open = true;
    };

    document.getElementById('flora-open-mybk').addEventListener('click', window.floraOpenMyBookings);
    document.getElementById('flora-close-mybk').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    dlg.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cancel-ref]');
      if (!btn) return;
      var ref = btn.dataset.cancelRef;
      if (!confirm('Bạn chắc chắn muốn hủy lịch hẹn ' + ref + '?')) return;
      var all = store.get(AUTH_KEYS.bookings);
      if (!Array.isArray(all)) return;
      var target = all.find(function (b) { return b.ref === ref; });
      if (target && !target.doneById && (target.userId === activeUser.id || (target.email && target.email.toLowerCase() === activeUser.email.toLowerCase()))) {
        target.status = 'cancelled';
        store.set(AUTH_KEYS.bookings, all);
        paintMyBookingsBadge();
        renderMyBookingsList();
      }
    });

    document.getElementById('flora-logout-btn').addEventListener('click', function () {
      store.remove(AUTH_KEYS.session);
      window.location.replace('login.html');
    });

    window.addEventListener('storage', function (e) {
      if (e.key === AUTH_KEYS.bookings) {
        paintMyBookingsBadge();
        if (dlg.open) renderMyBookingsList();
      } else if (e.key === AUTH_KEYS.session || e.key === AUTH_KEYS.users) {
        var check = getAuthSession();
        if (!check) window.location.replace('login.html');
        else if (check.role !== 'customer') window.location.replace('noibo.html');
      }
    });

    paintMyBookingsBadge();
    window._floraPaintMyBkBadge = paintMyBookingsBadge;
  }

  // Thanh điều hướng & menu di động
  var header = $('#site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = $('#menu-toggle'), menu = $('#mobile-menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      $('[data-icon-open]', menuBtn).classList.toggle('hidden', open);
      $('[data-icon-close]', menuBtn).classList.toggle('hidden', !open);
      if (header) header.classList.toggle('menu-open', open);
      document.body.classList.toggle('menu-is-open', open);
    };
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  // Hiệu ứng hiển thị khi cuộn trang
  var pending = $$('.reveal');
  function show(el) { el.classList.add('is-visible'); }
  if (reduceMotion || !('IntersectionObserver' in window)) {
    pending.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    pending.forEach(function (el, i) { el.style.transitionDelay = Math.min(i % 4, 3) * 80 + 'ms'; io.observe(el); });
    var revealQueued = false;
    window.addEventListener('scroll', function () {
      if (revealQueued) return;
      revealQueued = true;
      window.requestAnimationFrame(function () {
        revealQueued = false;
        var limit = window.innerHeight * 0.92;
        $$('.reveal:not(.is-visible)').forEach(function (el) {
          if (el.getBoundingClientRect().top < limit) { show(el); io.unobserve(el); }
        });
      });
    }, { passive: true });
  }

  // Trạng thái mở/đóng cửa & bảng giờ
  function openStatus(now) {
    var today = FLORA.hours[now.getDay()];
    var mins = now.getHours() * 60 + now.getMinutes();
    if (today && today.open && mins >= toMin(today.open) && mins < toMin(today.close)) {
      return { open: true, text: 'Đang mở cửa · đến ' + hhmm(toMin(today.close)) };
    }
    for (var i = 0; i < 8; i++) {
      var d = new Date(now); d.setDate(now.getDate() + i);
      var h = FLORA.hours[d.getDay()];
      if (!h || !h.open || (i === 0 && mins >= toMin(h.open))) continue;
      var when = i === 0 ? 'hôm nay' : i === 1 ? 'ngày mai' : DAY[d.getDay()];
      return { open: false, text: 'Đã đóng cửa · mở cửa ' + when + ' lúc ' + hhmm(toMin(h.open)) };
    }
    return { open: false, text: 'Đã đóng cửa' };
  }

  function paintOpen() {
    var status = openStatus(new Date());
    $$('[data-open-now]').forEach(function (el) {
      el.classList.toggle('is-closed', !status.open);
      var txt = $('[data-open-text]', el);
      if (txt) txt.textContent = status.text;
    });
    var today = new Date().getDay();
    $$('.hours-table tr').forEach(function (tr) {
      var isToday = +tr.getAttribute('data-day') === today;
      tr.classList.toggle('is-today', isToday);
      if (isToday) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }
  paintOpen();
  window.setInterval(paintOpen, 60000);

  // Thanh trượt so sánh trước/sau
  $$('[data-ba]').forEach(function (ba) {
    var range = $('[data-ba-range]', ba);
    if (!range) return;
    function update() {
      ba.style.setProperty('--pos', range.value + '%');
      range.setAttribute('aria-valuetext', 'Đang hiển thị ' + range.value + '% ảnh trước khi làm');
    }
    range.addEventListener('input', update);
    update();
    afterRestore(function () { range.value = range.defaultValue; update(); });
  });

  // Trang Dịch vụ
  var services = $('[data-services]');
  if (services) {
    var chips = $$('[data-filter]', services);
    chips.forEach(function (chip) {
      var cat = chip.getAttribute('data-filter');
      chip.hidden = cat !== 'all' && !FLORA.categories.some(function (c) { return c.id === cat; });
    });
    $$('a[href*="service="]', services).forEach(function (link) {
      var match = /[?&]service=([^&]+)/.exec(link.href);
      var service = match && serviceById[decodeURIComponent(match[1])];
      if (!service) return;
      var meta = link.closest('.service-meta');
      var values = meta && $$('span', meta);
      var price = values && values[1];
      if (price) price.textContent = money(service.price);
    });
    var setServiceFilter = function (cat) {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === cat)); });
      var count = 0;
      $$('[data-service-group]', services).forEach(function (g) {
        var group = g.getAttribute('data-service-group');
        var supported = FLORA.categories.some(function (c) { return c.id === group; });
        var match = supported && (cat === 'all' || group === cat);
        g.hidden = !match;
        if (match) { count += $$('li', g).length; show(g); }
      });
      var label = cat === 'all' ? '' : ' · ' + FLORA.categories.filter(function (c) { return c.id === cat; })[0].label;
      var countEl = $('[data-services-count]', services);
      if (countEl) countEl.textContent = count + ' dịch vụ' + label;
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { setServiceFilter(c.getAttribute('data-filter')); }); });
    var wanted = params.get('category');
    setServiceFilter(wanted && FLORA.categories.some(function (c) { return c.id === wanted; }) ? wanted : 'all');
  }

  // Trang Đội ngũ (nếu có bộ lọc)
  var teamWrap = $('[data-team]');
  if (teamWrap) {
    var teamChips = $$('[data-team-filter]', teamWrap);
    teamChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-team-filter');
        teamChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        var n = 0;
        $$('[data-team-member]', teamWrap).forEach(function (card) {
          var match = cat === 'all' || card.getAttribute('data-cats').split(' ').indexOf(cat) !== -1;
          card.hidden = !match;
          if (match) { n++; show(card); }
        });
        var teamCount = $('[data-team-count]', teamWrap);
        if (teamCount) teamCount.textContent = n + ' chuyên viên';
      });
    });
  }

  // Trang Thư viện mẫu
  var SAVED_KEY = 'flora-saved-looks';
  var lookIds = FLORA.looks.map(function (l) { return l.id; });
  function readSaved() {
    var raw = store.get(SAVED_KEY);
    var list = Array.isArray(raw) ? raw : [];
    var clean = list.filter(function (id, i) { return typeof id === 'string' && lookIds.indexOf(id) !== -1 && list.indexOf(id) === i; });
    if (raw !== null && JSON.stringify(clean) !== JSON.stringify(raw)) store.set(SAVED_KEY, clean);
    return clean;
  }

  var gallery = $('[data-gallery]');
  if (gallery) {
    var saved = readSaved();
    var galleryFilter = 'all', onlySaved = false;
    var items = $$('[data-look]', gallery);
    var dialog = $('[data-lightbox]', gallery);
    var current = 0, opener = null;

    var visibleItems = function () { return items.filter(function (li) { return !li.hidden; }); };
    var paintSaved = function () {
      $$('[data-save]', gallery).forEach(function (b) {
        var on = saved.indexOf(b.getAttribute('data-save')) !== -1;
        b.setAttribute('aria-pressed', String(on));
      });
      $('[data-saved-count]', gallery).textContent = saved.length;
    };
    var applyGallery = function () {
      items.forEach(function (li) {
        var match = (galleryFilter === 'all' || li.getAttribute('data-cat') === galleryFilter) &&
          (!onlySaved || saved.indexOf(li.getAttribute('data-look')) !== -1);
        li.hidden = !match;
        if (match) show(li);
      });
      var n = visibleItems().length;
      $('[data-gallery-count]', gallery).textContent = n + ' mẫu';
      $('[data-gallery-empty]', gallery).classList.toggle('hidden', !(onlySaved && n === 0));
    };

    $$('[data-look-filter]', gallery).forEach(function (chip, i, all) {
      chip.addEventListener('click', function () {
        galleryFilter = chip.getAttribute('data-look-filter');
        all.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        applyGallery();
      });
    });
    $('[data-saved-toggle]', gallery).addEventListener('click', function (e) {
      onlySaved = !onlySaved;
      e.currentTarget.setAttribute('aria-pressed', String(onlySaved));
      applyGallery();
    });
    $$('[data-save]', gallery).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-save');
        saved = saved.indexOf(id) === -1 ? saved.concat(id) : saved.filter(function (x) { return x !== id; });
        store.set(SAVED_KEY, saved);
        paintSaved();
        if (onlySaved) applyGallery();
      });
    });
    window.addEventListener('storage', function (e) {
      if (e.key === SAVED_KEY) { saved = readSaved(); paintSaved(); applyGallery(); }
    });

    if (dialog) {
      var showLook = function (i) {
        var list = visibleItems();
        if (!list.length) return;
        current = (i + list.length) % list.length;
        var card = list[current];
        var lookId = card.getAttribute('data-look');
        var look = FLORA.looks.filter(function (l) { return l.id === lookId; })[0];
        var cardImg = $('img', card);
        var img = $('[data-lightbox-img]', dialog);
        img.src = (cardImg && cardImg.getAttribute('src')) || (look && look.img) || '';
        img.alt = look ? look.title : '';
        $('[data-lightbox-title]', dialog).textContent = look ? look.title : '';
        var catObj = look && FLORA.lookCategories.filter(function (c) { return c.id === look.cat; })[0];
        $('[data-lightbox-cat]', dialog).textContent = catObj ? catObj.label : '';
        $('[data-lightbox-index]', dialog).textContent = current + 1;
        $('[data-lightbox-total]', dialog).textContent = list.length;
        var book = $('[data-lightbox-book]', dialog);
        var cardLink = $('a[href*="book.html"]', card);
        book.href = (cardLink && cardLink.getAttribute('href')) || (look && look.service ? 'book.html?service=' + encodeURIComponent(look.service) : 'book.html');
        book.textContent = 'Đặt lịch';
      };

      $$('[data-look-open]', gallery).forEach(function (btn) {
        btn.addEventListener('click', function () {
          opener = btn;
          showLook(visibleItems().indexOf(btn.closest('[data-look]')));
          dialog.showModal();
        });
      });
      $('[data-lightbox-prev]', dialog).addEventListener('click', function () { showLook(current - 1); });
      $('[data-lightbox-next]', dialog).addEventListener('click', function () { showLook(current + 1); });
      $('[data-lightbox-close]', dialog).addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); showLook(current - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); showLook(current + 1); }
      });
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', function () { if (opener) opener.focus(); });
    }

    paintSaved();
    applyGallery();
  }

  // Trang Đặt lịch (4 bước: 1 Dịch vụ -> 3 Ngày & giờ -> 4 Thông tin -> 5 Xác nhận)
  var booking = $('[data-booking]');
  if (booking) {
    var form = $('#booking-form', booking);
    var state = { step: 1, date: null, slot: null };
    var stepEls = $$('[data-step]', form);
    var back = $('[data-back]', form), next = $('[data-next]', form);
    var selected = function () {
      return $$('input[name="services"]:checked', form)
        .filter(function (i) { return hasOwn(serviceById, i.value); })
        .map(function (i) { return i.value; });
    };
    var totalMins = function () {
      return selected().reduce(function (s, id) { return s + serviceById[id].mins; }, 0);
    };

    $$('input[name="services"]', form).forEach(function (input) {
      var item = input.closest('li');
      var service = hasOwn(serviceById, input.value) ? serviceById[input.value] : null;
      if (!service) { if (item) item.hidden = true; return; }
      var price = item && $('.option-body .flex > .text-sm', item);
      if (price) price.textContent = money(service.price);
    });
    $$('fieldset', form).forEach(function (fieldset) {
      var inputs = $$('input[name="services"]', fieldset);
      if (inputs.length) fieldset.hidden = !inputs.some(function (input) { return hasOwn(serviceById, input.value); });
    });

    // Tự điền thông tin từ tài khoản đang đăng nhập
    function fillFromAccount() {
      if (!activeUser) return;
      if (form.elements.name) form.elements.name.value = activeUser.name || '';
      if (form.elements.email) form.elements.email.value = activeUser.email || '';
      if (form.elements.phone) form.elements.phone.value = activeUser.phone || '';
      if (form.elements.remember) {
        form.elements.remember.checked = false;
        var wrap = form.elements.remember.closest('label');
        if (wrap && wrap.querySelectorAll('input').length === 1) wrap.hidden = true;
      }
    }
    fillFromAccount();

    var setError = function (name, msg) {
      var el = $('[data-error="' + name + '"]', form);
      if (el) el.textContent = msg || '';
      var input = form.elements[name];
      if (input && input.setAttribute) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
    };

    var preService = params.get('service');
    if (preService && hasOwn(serviceById, preService)) {
      var escapedPre = (typeof CSS !== 'undefined' && CSS.escape)
        ? CSS.escape(preService)
        : preService.replace(/["\\]/g, '\\$&');
      var preInput = form.querySelector('input[value="' + escapedPre + '"]');
      if (preInput) {
        preInput.checked = true;
        var targetCard = preInput.closest('li') || preInput;
        window.requestAnimationFrame(function () {
          var headerH = header ? header.offsetHeight : 72;
          var y = targetCard.getBoundingClientRect().top + window.scrollY - headerH - 24;
          window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
          preInput.focus({ preventScroll: true });
        });
      }
    }

    var paintSummary = function () {
      var ids = selected();
      var list = $('[data-summary-items]', booking);
      list.innerHTML = ids.length ? ids.map(function (id) {
        var s = serviceById[id];
        return '<li class="flex justify-between gap-4"><span>' + esc(s.name) + '</span><span>' + money(s.price) + '</span></li>';
      }).join('') : '<li class="text-mute">Chưa chọn dịch vụ nào.</li>';
      $('[data-summary-when]', booking).textContent = state.date && state.slot !== null ? longDate(state.date) + ', ' + hhmm(state.slot) : 'Chưa chọn';
      $('[data-summary-duration]', booking).textContent = duration(totalMins());
      var total = ids.reduce(function (sum, id) { return sum + serviceById[id].price; }, 0);
      $('[data-summary-total]', booking).textContent = money(total);
    };

    var renderDates = function () {
      var ids = selected(), now = new Date();
      var list = $('[data-date-list]', form);
      var html = '', firstOpen = null;
      for (var i = 0; i < 21; i++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        var available = slotsFor(d, ids, now).length > 0;
        if (available && !firstOpen) firstOpen = d;
        var selectedDay = state.date && dateKey(state.date) === dateKey(d);
        html += '<button type="button" class="date-btn" data-date="' + dateKey(d) + '" aria-pressed="' + Boolean(selectedDay) + '"' + (available ? '' : ' disabled') +
          ' aria-label="' + longDate(d) + (available ? '' : ', không còn lịch trống') + '"><span class="text-xs uppercase tracking-[0.14em]">' + DAY[d.getDay()] +
          '</span><span class="font-display text-xl">' + d.getDate() + '</span><span class="text-xs">' + MONTH[d.getMonth()] + '</span></button>';
      }
      list.innerHTML = html;
      var curBtn = state.date ? $('[data-date="' + dateKey(state.date) + '"]', list) : null;
      if (!curBtn || curBtn.disabled) { state.date = firstOpen; state.slot = null; }
      $$('[data-date]', list).forEach(function (b) {
        b.setAttribute('aria-pressed', String(Boolean(state.date) && b.getAttribute('data-date') === dateKey(state.date)));
        b.addEventListener('click', function () {
          var p = b.getAttribute('data-date').split('-');
          state.date = new Date(+p[0], +p[1] - 1, +p[2]); state.slot = null;
          renderDates(); paintSummary();
        });
      });
      renderSlots();
    };

    var renderSlots = function () {
      var box = $('[data-slot-list]', form);
      var empty = $('[data-slot-empty]', form);
      if (!state.date) { box.innerHTML = ''; empty.hidden = false; return; }
      var slots = slotsFor(state.date, selected(), new Date());
      $('[data-slot-heading]', form).textContent = 'Giờ còn trống ngày ' + longDate(state.date);
      empty.hidden = slots.length > 0;
      box.innerHTML = slots.map(function (t) {
        return '<button type="button" class="slot" data-slot="' + t + '" aria-pressed="' + (state.slot === t) + '">' + hhmm(t) + '</button>';
      }).join('');
      $$('[data-slot]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          state.slot = +b.getAttribute('data-slot');
          $$('[data-slot]', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          setError('slot', '');
          paintSummary();
        });
      });
    };

    var renderReview = function () {
      var ids = selected();
      var rows = [
        ['Dịch vụ', ids.map(function (id) { return serviceById[id].name; }).join(', '), 1],
        ['Thời gian', longDate(state.date) + ' lúc ' + hhmm(state.slot) + ' (' + duration(totalMins()) + ')', 3],
        ['Thông tin của bạn', form.elements.name.value.trim() + ', ' + form.elements.email.value.trim() + ', ' + form.elements.phone.value.trim(), 4]
      ];
      $('[data-review]', form).innerHTML = rows.map(function (r) {
        return '<div class="grid gap-1 py-4 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-4"><dt class="text-sm text-mute">' + r[0] + '</dt><dd class="min-w-0 break-words">' +
          esc(r[1]) +
          '</dd><dd><button type="button" class="text-link text-sm" data-goto="' + r[2] + '">Thay đổi<span class="sr-only"> ' + r[0].toLowerCase() + '</span></button></dd></div>';
      }).join('');
      $$('[data-goto]', form).forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-goto')); }); });
    };

    var go = function (n) {
      if (n === 2) n = state.step < 2 ? 3 : 1;
      state.step = n;
      stepEls.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
      $$('[data-step-indicator]', booking).forEach(function (li) {
        var i = +li.getAttribute('data-step-indicator');
        if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
        li.classList.toggle('is-done', i < n);
      });
      back.hidden = n === 1;
      next.textContent = n === 5 ? 'Xác nhận đặt lịch' : 'Tiếp tục';
      if (n === 3) renderDates();
      if (n === 5) renderReview();
      var title = $('#step-' + n + '-title', form);
      var top = booking.getBoundingClientRect().top + window.scrollY - 100;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (title) title.focus({ preventScroll: true });
    };

    var validate = function (n) {
      if (n === 1) {
        var none = selected().length === 0;
        setError('services', none ? 'Vui lòng chọn ít nhất một dịch vụ để tiếp tục.' : '');
        return !none;
      }
      if (n === 3) {
        if (state.slot === null) { setError('slot', 'Vui lòng chọn giờ hẹn để tiếp tục.'); return false; }
        return true;
      }
      if (n === 4) {
        var f = form.elements, ok = true, first = null;
        var check = function (name, msg) { setError(name, msg); if (msg) { ok = false; first = first || f[name]; } };
        var name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.replace(/[\s()+-]/g, '');
        check('name', name.length < 2 ? 'Vui lòng nhập họ tên đầy đủ.' : '');
        check('email', !email ? 'Vui lòng nhập địa chỉ email.' : !EMAIL.test(email) ? 'Vui lòng nhập email hợp lệ, ví dụ ten@vidu.com.' : '');
        check('phone', !phone ? 'Vui lòng nhập số điện thoại.' : !/^\d{10,15}$/.test(phone) ? 'Vui lòng nhập số điện thoại hợp lệ gồm 10 đến 15 chữ số.' : '');
        check('policy', f.policy.checked ? '' : 'Vui lòng đồng ý với chính sách hủy lịch.');
        if (first) first.focus();
        return ok;
      }
      return true;
    };

    var confirm = function () {
      var f = form.elements;
      var ids = selected();
      var ref = makeRef(state.date);

      var savedBk = store.get(AUTH_KEYS.bookings);
      if (!Array.isArray(savedBk)) savedBk = [];
      savedBk.unshift({
        ref: ref,
        userId: activeUser ? activeUser.id : '',
        customer: f.name.value.trim(),
        phone: f.phone.value.trim(),
        email: f.email.value.trim(),
        services: ids,
        date: dateKey(state.date),
        time: hhmm(state.slot),
        mins: totalMins(),
        total: ids.reduce(function (sum, id) { return sum + serviceById[id].price; }, 0),
        status: 'pending',
        notes: f.notes ? f.notes.value.trim() : '',
        doneById: '',
        doneByName: '',
        doneAt: ''
      });
      store.set(AUTH_KEYS.bookings, savedBk);
      if (window._floraPaintMyBkBadge) window._floraPaintMyBkBadge();

      var done = $('[data-booking-done]', booking);
      $('[data-done-name]', done).textContent = f.name.value.trim().split(/\s+/).pop();
      $('[data-done-summary]', done).textContent = ids.map(function (id) { return serviceById[id].name; }).join(', ') + ' vào ' + longDate(state.date) + ' lúc ' + hhmm(state.slot) + '.';
      $('[data-done-ref]', done).textContent = ref;
      $('[data-done-email]', done).textContent = f.email.value.trim();

      if (!done.querySelector('[data-open-mybk-inline]')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'text-link text-sm';
        btn.style.marginTop = '12px';
        btn.setAttribute('data-open-mybk-inline', '1');
        btn.textContent = 'Xem trong Lịch của tôi';
        btn.addEventListener('click', function () {
          if (window.floraOpenMyBookings) window.floraOpenMyBookings();
        });
        done.appendChild(btn);
      }

      $('.steps', booking).hidden = true;
      $('[data-booking-main]', booking).hidden = true;
      done.hidden = false;
      done.focus();
    };

    form.addEventListener('change', function (e) {
      if (e.target.name === 'services') { setError('services', ''); state.slot = null; state.date = null; paintSummary(); }
    });
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) setError(e.target.name, ''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(state.step)) {
        if (state.step === 1) {
          var firstSvc = $('input[name="services"]', form);
          if (firstSvc) firstSvc.focus();
        }
        return;
      }
      if (state.step === 5) confirm(); else go(state.step + 1);
    });
    back.addEventListener('click', function () { go(state.step - 1); });
    $('[data-restart]', booking).addEventListener('click', function () {
      form.reset();
      fillFromAccount();
      state = { step: 1, date: null, slot: null };
      $('.steps', booking).hidden = false;
      $('[data-booking-main]', booking).hidden = false;
      $('[data-booking-done]', booking).hidden = true;
      paintSummary();
      go(1);
    });
    paintSummary();
    afterRestore(paintSummary);
  }

  // Đăng ký nhận bản tin (footer)
  $$('[data-newsletter]').forEach(function (nlForm) {
    nlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = nlForm.elements.email || $('input[name="email"]', nlForm);
      if (!input) return;
      var msg = $('[data-newsletter-msg], [data-newsletter-error], [data-newsletter-note]', nlForm) ||
        (nlForm.parentElement && $('[role="status"], [role="alert"]', nlForm.parentElement));
      var email = input.value.trim();
      if (!EMAIL.test(email)) {
        input.setAttribute('aria-invalid', 'true');
        if (msg) msg.textContent = 'Vui lòng nhập email hợp lệ.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      if (msg) msg.textContent = 'Cảm ơn bạn đã đăng ký nhận tin từ Flora Hair!';
      nlForm.reset();
    });
  });

  // Nút về đầu trang
  var topBtn = $('.back-to-top');
  if (topBtn) {
    var toggleTop = function () { topBtn.classList.toggle('is-visible', window.scrollY > 400); };
    window.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // Tự động cập nhật năm bản quyền
  var yearNow = String(new Date().getFullYear());
  $$('[data-year]').forEach(function (el) { el.textContent = yearNow; });

  // Gắn thanh tài khoản khách hàng (tên, Lịch của tôi, Đăng xuất)
  mountCustomerBar();
})();