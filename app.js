/* =====================================================================
   Thai Nguyen TeaGIS — platform core
   Shell (20 modules), i18n VI/EN, roles, notifications, AI assistant,
   demo scenarios, fake-API loader, generic collection engine, helpers.
   ===================================================================== */
(function () {
  'use strict';
  const TG = window.TG = window.TG || {};

  // ---------- Theme ----------
  document.documentElement.setAttribute('data-theme', localStorage.getItem('tg-theme') || 'light');
  window.toggleTheme = function () {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('tg-theme', next);
    document.querySelectorAll('[data-theme-icon]').forEach((el) => el.className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon');
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  };

  // ---------- i18n ----------
  const DICT = {
    en: {
      'Tổng quan điều hành': 'Executive Overview', 'Bản đồ ngành chè': 'Tea Sector Map', 'Vùng trồng': 'Tea Regions',
      'Chủ thể sản xuất': 'Production Actors', 'HTX và doanh nghiệp': 'Coops & Companies', 'Nhật ký canh tác': 'Cultivation Logs',
      'Thu hoạch & lô nguyên liệu': 'Harvest & Material Lots', 'Vùng chè thông minh': 'Smart Tea Farms', 'Cơ sở chế biến': 'Processing Facilities',
      'Lô & mẻ sản xuất': 'Lots & Batches', 'Kho & đơn hàng': 'Warehouse & Orders', 'Kiểm soát chất lượng': 'Quality Control',
      'Truy xuất nguồn gốc': 'Traceability', 'OCOP & chứng nhận': 'OCOP & Certificates', 'UAV & vệ tinh': 'UAV & Satellite',
      'Cảnh báo rủi ro': 'Risk Alerts', 'Kiểm tra & giám sát': 'Field Inspection', 'Báo cáo thống kê': 'Reports & Statistics',
      'Trung tâm dữ liệu & API': 'Data Hub & API', 'Quản trị hệ thống': 'System Admin', 'Bộ mã định danh': 'ID Registry',
      'Truy xuất chuỗi': 'Genealogy', 'Trợ lý AI ngành chè': 'Tea AI Assistant', 'Kịch bản demo': 'Demo Scenarios',
      'Kiến trúc nền tảng': 'Architecture', 'Lộ trình 2026–2030': 'Roadmap 2026–2030', 'Đánh giá hiệu quả': 'Impact',
      'AI nhận diện sâu bệnh': 'AI Pest Detection', 'Kênh phản ánh': 'Feedback Channel',
      'Điều hành': 'Command', 'Sản xuất': 'Production', 'Chất lượng & truy xuất': 'Quality & Trace', 'Giám sát': 'Monitoring', 'Hệ thống': 'System',
      'Tìm kiếm toàn hệ thống…': 'Search everything…', 'Tất cả địa bàn': 'All districts', 'Toàn thời gian': 'All time',
    },
  };
  TG.lang = localStorage.getItem('tg-lang') || 'vi';
  TG.t = function (s) { return TG.lang === 'en' && DICT.en[s] ? DICT.en[s] : s; };
  window.toggleLang = function () {
    TG.lang = TG.lang === 'vi' ? 'en' : 'vi'; localStorage.setItem('tg-lang', TG.lang);
    document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = TG.t(el.getAttribute('data-i18n')));
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => el.placeholder = TG.t(el.getAttribute('data-i18n-ph')));
    document.querySelectorAll('[data-lang-label]').forEach((el) => el.textContent = TG.lang.toUpperCase());
    TG.toast(TG.lang === 'en' ? 'Language switched to English' : 'Đã chuyển sang Tiếng Việt', 'language');
  };

  // ---------- Roles ----------
  TG.roles = [
    { id: 'admin', name: 'Quản trị hệ thống', icon: 'user-gear' }, { id: 'leader', name: 'Lãnh đạo tỉnh', icon: 'user-tie' },
    { id: 'nnmt', name: 'Sở Nông nghiệp & MT', icon: 'building-columns' }, { id: 'khcn', name: 'Sở Khoa học & CN', icon: 'flask' },
    { id: 'congthuong', name: 'Sở Công Thương', icon: 'industry' }, { id: 'xa', name: 'UBND xã/phường', icon: 'building' },
    { id: 'canbo', name: 'Cán bộ kiểm tra', icon: 'clipboard-check' }, { id: 'htx', name: 'Hợp tác xã', icon: 'people-group' },
    { id: 'dn', name: 'Doanh nghiệp', icon: 'building-user' }, { id: 'ho', name: 'Hộ sản xuất', icon: 'user' },
    { id: 'consumer', name: 'Người tiêu dùng', icon: 'basket-shopping' },
  ];
  TG.role = localStorage.getItem('tg-role') || 'leader';
  TG.setRole = function (id) { TG.role = id; localStorage.setItem('tg-role', id); const r = TG.roles.find((x) => x.id === id); TG.toast(`Đang xem với vai trò: <b>${r.name}</b>`, r.icon); const badge = document.getElementById('roleBadge'); if (badge) badge.innerHTML = `<i class="fa-solid fa-${r.icon}"></i> ${r.name}`; };

  // ---------- fake API ----------
  const cache = {}, base = window.__DATA_BASE__ || '';
  TG.api = async function (name) { if (cache[name]) return cache[name]; const res = await fetch(base + name + '.json'); if (!res.ok) throw new Error('API ' + name + ' ' + res.status); const j = await res.json(); cache[name] = j; return j; };
  TG.endpoints = { '/api/v1/tea-regions': 'tea_regions', '/api/v1/actors': 'actors', '/api/v1/farms': 'smart_farms', '/api/v1/cultivation-logs': 'cultivation_logs', '/api/v1/harvest-lots': 'harvest_lots', '/api/v1/material-lots': 'material_lots', '/api/v1/processing-batches': 'batches', '/api/v1/products': 'products', '/api/v1/qc-samples': 'qc_samples', '/api/v1/iot/sensors': 'sensors', '/api/v1/alerts': 'alerts', '/api/v1/inspections': 'inspections', '/api/v1/certifications': 'certifications', '/api/v1/trace': 'traceability', '/api/v1/stats': 'stats' };

  // ---------- helpers ----------
  const H = TG.h = {
    n(x, d = 0) { return Number(x).toLocaleString('vi-VN', { maximumFractionDigits: d }); },
    money(x) { return Number(x).toLocaleString('vi-VN'); },
    stars(n) { return n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '—'; },
    qr(text, size = 120) { return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&color=15803d&bgcolor=ffffff&qzone=1`; },
    param(k) { return new URLSearchParams(location.search).get(k); },
    esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
    debounce(fn, ms = 200) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; },
    ocopChip(n) { return n >= 3 ? `<span class="chip amber"><i class="fa-solid fa-award"></i>OCOP ${n}★</span>` : ''; },
    levelChip(l) { const m = { 'Khẩn cấp': 'red', 'Cao': 'red', 'Trung bình': 'amber', 'Thấp': 'blue', 'Thông tin': 'gray' }; return `<span class="chip ${m[l] || 'gray'}">${l}</span>`; },
    statusChip(s) { const ok = /Đạt|Hoàn thành|Đã xử lý|Còn hiệu lực|Bình thường|Đang hoạt động|Đúng hạn|Đã phản hồi|Đã đóng/.test(s); const bad = /Không đạt|Hết hạn|Khóa|Tạm giữ|Vượt ngưỡng|Tạm ngưng|Đã hủy|Chưa đạt/.test(s); const warn = /Sắp hết hạn|Đang xử lý|Chờ|Đang giao|Chậm|Mới|Trồng mới|Cải tạo/.test(s); return `<span class="chip ${bad ? 'red' : ok ? '' : warn ? 'amber' : 'gray'}">${s}</span>`; },
    certChips(r) { let s = ''; if (r.vietgap) s += '<span class="chip"><i class="fa-solid fa-circle-check"></i>VietGAP</span>'; if (r.organic) s += '<span class="chip"><i class="fa-solid fa-leaf"></i>Hữu cơ</span>'; s += H.ocopChip(r.ocop); return s || '<span class="chip gray">Đang đánh giá</span>'; },
    count(el, target, dur = 1100, d = 0, suf = '') { const st = performance.now(); (function s(t) { const p = Math.min(1, (t - st) / dur); el.textContent = H.n(target * (1 - Math.pow(1 - p, 3)), d) + suf; if (p < 1) requestAnimationFrame(s); else el.textContent = H.n(target, d) + suf; })(st); },
    skeleton(rows = 5) { return `<div style="padding:8px">${Array.from({ length: rows }, () => '<div class="skeleton" style="height:40px;margin:8px 0"></div>').join('')}</div>`; },
    empty(msg = 'Không có dữ liệu phù hợp') { return `<div class="loader" style="flex-direction:column;gap:12px"><i class="fa-solid fa-inbox" style="font-size:38px;opacity:.4"></i><div>${msg}</div></div>`; },
  };

  // ---------- Toast / confirm / modal ----------
  TG.toast = function (msg, icon = 'circle-check') {
    let wrap = document.querySelector('.toast-wrap'); if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<i class="fa-solid fa-${icon}"></i><div>${msg}</div>`; wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(30px)'; t.style.transition = '.3s'; setTimeout(() => t.remove(), 300); }, 3400);
  };
  TG.confirm = function (msg, onOk, okLabel = 'Xác nhận') {
    const b = document.createElement('div'); b.className = 'modal-backdrop open';
    b.innerHTML = `<div class="modal" style="max-width:400px"><div class="modal__head"><b><i class="fa-solid fa-circle-question" style="color:var(--amber)"></i> Xác nhận</b></div><div class="modal__body"><p style="color:var(--text-2)">${msg}</p><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><button class="btn btn--ghost btn--sm" data-no>Hủy</button><button class="btn btn--primary btn--sm" data-yes>${okLabel}</button></div></div></div>`;
    document.body.appendChild(b);
    b.querySelector('[data-no]').onclick = () => b.remove();
    b.querySelector('[data-yes]').onclick = () => { b.remove(); onOk && onOk(); };
    b.onclick = (e) => { if (e.target === b) b.remove(); };
  };
  TG.modal = function (title, bodyHtml, opts = {}) {
    let b = document.getElementById('tgModal');
    if (!b) { b = document.createElement('div'); b.id = 'tgModal'; b.className = 'modal-backdrop'; document.body.appendChild(b); b.onclick = (e) => { if (e.target === b) b.classList.remove('open'); }; }
    b.innerHTML = `<div class="modal" style="max-width:${opts.width || 560}px"><div class="modal__head"><div style="display:flex;align-items:center;gap:10px"><div class="sidebar__logo" style="width:34px;height:34px;font-size:15px"><i class="fa-solid fa-${opts.icon || 'file-lines'}"></i></div><b>${title}</b></div><button class="icon-btn" onclick="document.getElementById('tgModal').classList.remove('open')"><i class="fa-solid fa-xmark"></i></button></div><div class="modal__body" style="max-height:78vh;overflow:auto">${bodyHtml}</div></div>`;
    b.classList.add('open');
  };

  // ---------- Navigation (20 modules, grouped) ----------
  const NAV = [
    { group: 'Điều hành', items: [
      { id: 'dashboard', label: 'Tổng quan điều hành', icon: 'gauge-high', href: 'dashboard.html' },
      { id: 'webgis', label: 'Bản đồ ngành chè', icon: 'earth-asia', href: 'webgis.html' },
      { id: 'alerts', label: 'Cảnh báo rủi ro', icon: 'triangle-exclamation', href: 'alerts.html' },
    ]},
    { group: 'Sản xuất', items: [
      { id: 'regions', label: 'Vùng trồng', icon: 'draw-polygon', href: 'regions.html' },
      { id: 'actors', label: 'Chủ thể sản xuất', icon: 'users-gear', href: 'actors.html' },
      { id: 'cooperatives', label: 'HTX và doanh nghiệp', icon: 'people-group', href: 'cooperatives.html' },
      { id: 'cultivation', label: 'Nhật ký canh tác', icon: 'book-open', href: 'cultivation.html' },
      { id: 'harvest', label: 'Thu hoạch & lô nguyên liệu', icon: 'wheat-awn', href: 'harvest.html' },
      { id: 'smart', label: 'Vùng chè thông minh', icon: 'microchip', href: 'smart-farms.html' },
    ]},
    { group: 'Chế biến & Chất lượng', items: [
      { id: 'processing', label: 'Cơ sở chế biến', icon: 'industry', href: 'processing.html' },
      { id: 'batches', label: 'Lô & mẻ sản xuất', icon: 'boxes-stacked', href: 'batches.html' },
      { id: 'quality', label: 'Kiểm soát chất lượng', icon: 'vial-circle-check', href: 'quality.html' },
      { id: 'warehouse', label: 'Kho & đơn hàng', icon: 'warehouse', href: 'warehouse.html' },
    ]},
    { group: 'Truy xuất & Chứng nhận', items: [
      { id: 'traceability', label: 'Truy xuất nguồn gốc', icon: 'qrcode', href: 'traceability.html' },
      { id: 'genealogy', label: 'Truy xuất chuỗi', icon: 'sitemap', href: 'genealogy.html' },
      { id: 'ocop', label: 'OCOP & chứng nhận', icon: 'award', href: 'ocop.html' },
      { id: 'ids', label: 'Bộ mã định danh', icon: 'barcode', href: 'id-registry.html' },
    ]},
    { group: 'Giám sát', items: [
      { id: 'remote', label: 'UAV & vệ tinh', icon: 'satellite-dish', href: 'remote-sensing.html' },
      { id: 'aipest', label: 'AI nhận diện sâu bệnh', icon: 'robot', href: 'ai-pest.html' },
      { id: 'inspections', label: 'Kiểm tra & giám sát', icon: 'clipboard-check', href: 'inspections.html' },
      { id: 'feedback', label: 'Kênh phản ánh', icon: 'comments', href: 'feedback.html' },
    ]},
    { group: 'Hệ thống', items: [
      { id: 'reports', label: 'Báo cáo thống kê', icon: 'file-export', href: 'reports.html' },
      { id: 'data', label: 'Trung tâm dữ liệu & API', icon: 'database', href: 'data-catalog.html' },
      { id: 'admin', label: 'Quản trị hệ thống', icon: 'user-shield', href: 'admin.html' },
    ]},
    { group: 'Trình bày', items: [
      { id: 'architecture', label: 'Kiến trúc nền tảng', icon: 'diagram-project', href: 'architecture.html' },
      { id: 'roadmap', label: 'Lộ trình 2026–2030', icon: 'road', href: 'roadmap.html' },
      { id: 'impact', label: 'Đánh giá hiệu quả', icon: 'chart-line', href: 'impact.html' },
    ]},
  ];
  TG.NAV = NAV;

  // ---------- Shell ----------
  TG.shell = function (activeId, title, subtitle, breadcrumb) {
    const theme = document.documentElement.getAttribute('data-theme');
    const role = TG.roles.find((r) => r.id === TG.role) || TG.roles[0];
    const navHtml = NAV.map((g) => `<div class="nav-group"><div class="nav-group__label" data-i18n="${g.group}">${TG.t(g.group)}</div>${g.items.map((it) => `<a class="nav-link ${it.id === activeId ? 'active' : ''}" href="${it.href}"><i class="fa-solid fa-${it.icon}"></i><span data-i18n="${it.label}">${TG.t(it.label)}</span></a>`).join('')}</div>`).join('');
    const bc = breadcrumb || [{ label: title }];
    return {
      sidebar: `<aside class="sidebar" id="sidebar"><a class="sidebar__brand" href="dashboard.html"><div class="sidebar__logo"><i class="fa-solid fa-leaf"></i></div><div class="sidebar__title">Thái Nguyên TeaGIS<span>Digital Tea Platform</span></div></a><nav class="sidebar__nav">${navHtml}</nav><div class="sidebar__foot"><i class="fa-solid fa-circle-dot" style="color:var(--green-500)"></i> Demo Mode · v2.0</div></aside><div class="backdrop" id="backdrop" onclick="TG.closeSidebar()"></div>`,
      topbar: `<header class="topbar">
        <button class="icon-btn mobile-toggle" onclick="TG.openSidebar()"><i class="fa-solid fa-bars"></i></button>
        <div class="topbar__title">${title}${subtitle ? `<small>${subtitle}</small>` : ''}</div>
        <div class="topbar__spacer"></div>
        <div class="search-box topbar-search"><i class="fa-solid fa-magnifying-glass"></i><input id="globalSearch" data-i18n-ph="Tìm kiếm toàn hệ thống…" placeholder="${TG.t('Tìm kiếm toàn hệ thống…')}"></div>
        <select class="select hide-sm" id="hdrDistrict"><option value="">${TG.t('Tất cả địa bàn')}</option></select>
        <select class="select hide-sm" id="hdrTime"><option value="">${TG.t('Toàn thời gian')}</option><option>Tháng này</option><option>Quý này</option><option>Năm 2026</option></select>
        <button class="icon-btn" onclick="TG.openScenarios()" title="Kịch bản demo"><i class="fa-solid fa-clapperboard"></i></button>
        <button class="icon-btn notif-btn" onclick="TG.toggleNotif()" title="Thông báo"><i class="fa-solid fa-bell"></i><span class="notif-dot" id="notifDot"></span></button>
        <button class="icon-btn" onclick="TG.toggleAI()" title="Trợ lý AI"><i class="fa-solid fa-robot"></i></button>
        <button class="icon-btn hide-sm" onclick="toggleLang()" title="Ngôn ngữ"><span data-lang-label style="font-weight:700;font-size:12px">${TG.lang.toUpperCase()}</span></button>
        <button class="icon-btn" onclick="toggleTheme()"><i data-theme-icon class="${theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}"></i></button>
        <div class="user-chip" onclick="TG.openRoles()"><div class="avatar">TN</div><div class="hide-sm"><b id="roleBadge"><i class="fa-solid fa-${role.icon}"></i> ${role.name}</b><span>Thái Nguyên IOC</span></div></div>
      </header>
      <div class="breadcrumb"><a href="dashboard.html"><i class="fa-solid fa-house"></i></a>${bc.map((b, i) => `<i class="fa-solid fa-chevron-right sep"></i>${b.href ? `<a href="${b.href}">${b.label}</a>` : `<span>${b.label}</span>`}`).join('')}</div>`,
    };
  };

  TG.mount = function (activeId, title, subtitle, breadcrumb) {
    const s = TG.shell(activeId, title, subtitle, breadcrumb);
    const app = document.getElementById('app'); const content = app.innerHTML;
    app.innerHTML = `${s.sidebar}<div class="main">${s.topbar}${content}</div>`;
    const gs = document.getElementById('globalSearch'); if (gs) gs.addEventListener('keydown', (e) => { if (e.key === 'Enter' && gs.value.trim()) TG.globalSearch(gs.value.trim()); });
    // populate district selector
    TG.api('stats').then((st) => { const sel = document.getElementById('hdrDistrict'); if (sel) sel.innerHTML += st.byDistrict.map((d) => `<option>${d.district}</option>`).join(''); });
    TG.initNotif(); TG.initAI();
  };
  TG.openSidebar = () => { document.getElementById('sidebar').classList.add('open'); document.getElementById('backdrop').classList.add('show'); };
  TG.closeSidebar = () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('backdrop').classList.remove('show'); };

  // ---------- Global search ----------
  TG.globalSearch = async function (q) {
    const [regions, actors, products] = await Promise.all([TG.api('tea_regions'), TG.api('actors'), TG.api('products')]);
    const ql = q.toLowerCase();
    const reg = regions.filter((r) => (r.name + r.id + (r.code || '')).toLowerCase().includes(ql)).slice(0, 6);
    const act = actors.filter((a) => (a.name + a.id).toLowerCase().includes(ql)).slice(0, 5);
    const prd = products.filter((p) => (p.name + p.id + p.brand).toLowerCase().includes(ql)).slice(0, 5);
    const sec = (t, arr, fmt) => arr.length ? `<div class="gs-sec"><h4>${t}</h4>${arr.map(fmt).join('')}</div>` : '';
    TG.modal('Kết quả tìm kiếm: "' + H.esc(q) + '"', (reg.length + act.length + prd.length) ? (
      sec('Vùng trồng', reg, (r) => `<a class="gs-item" href="region-profile.html?id=${r.id}"><i class="fa-solid fa-draw-polygon"></i><div><b>${r.name}</b><span class="mono">${r.id}</span></div></a>`) +
      sec('Chủ thể', act, (a) => `<a class="gs-item" href="actors.html?id=${a.id}"><i class="fa-solid fa-user"></i><div><b>${a.name}</b><span class="mono">${a.id} · ${a.type}</span></div></a>`) +
      sec('Sản phẩm', prd, (p) => `<a class="gs-item" href="trace-public.html?code=TXNG-${p.id}"><i class="fa-solid fa-mug-hot"></i><div><b>${p.name}</b><span class="mono">${p.id}</span></div></a>`)
    ) : H.empty('Không tìm thấy kết quả'), { icon: 'magnifying-glass', width: 520 });
  };

  // ---------- Notifications (from alerts) ----------
  TG.initNotif = async function () {
    try { const alerts = await TG.api('alerts'); const open = alerts.filter((a) => a.status !== 'Đã xử lý'); const dot = document.getElementById('notifDot'); if (dot) dot.style.display = open.length ? 'block' : 'none'; TG._alerts = alerts; } catch (e) {}
  };
  TG.toggleNotif = function () {
    let p = document.getElementById('notifPanel');
    if (p) { p.remove(); return; }
    const alerts = (TG._alerts || []).slice().sort((a, b) => (b.level === 'Khẩn cấp') - (a.level === 'Khẩn cấp')).slice(0, 8);
    p = document.createElement('div'); p.id = 'notifPanel'; p.className = 'flyout';
    p.innerHTML = `<div class="flyout__head"><b><i class="fa-solid fa-bell"></i> Trung tâm thông báo</b><a href="alerts.html" class="btn btn--ghost btn--sm">Xem tất cả</a></div><div class="flyout__body">${alerts.map((a) => `<a class="notif-item" href="alerts.html?id=${a.id}"><span class="notif-ic ${a.level === 'Khẩn cấp' || a.level === 'Cao' ? 'hi' : a.level === 'Trung bình' ? 'mid' : 'lo'}"><i class="fa-solid fa-${a.icon}"></i></span><div><b>${a.type}</b><span>${a.subjectName} · ${a.location}</span><small>${a.time}</small></div>${H.levelChip(a.level)}</a>`).join('') || H.empty('Không có thông báo')}</div>`;
    document.body.appendChild(p);
    setTimeout(() => document.addEventListener('click', function h(e) { if (!p.contains(e.target) && !e.target.closest('.notif-btn')) { p.remove(); document.removeEventListener('click', h); } }), 50);
  };

  // ---------- AI Assistant (rule-based over JSON) ----------
  TG.initAI = function () { /* lazy */ };
  TG.toggleAI = function () {
    let panel = document.getElementById('aiPanel');
    if (panel) { panel.classList.toggle('open'); return; }
    panel = document.createElement('div'); panel.id = 'aiPanel'; panel.className = 'ai-panel open';
    panel.innerHTML = `
      <div class="ai-head"><div style="display:flex;align-items:center;gap:10px"><div class="sidebar__logo" style="width:34px;height:34px"><i class="fa-solid fa-robot"></i></div><div><b>Trợ lý AI ngành chè</b><span style="display:block;font-size:11px;color:var(--amber)">AI Assistant · Demo Mode</span></div></div><button class="icon-btn" onclick="document.getElementById('aiPanel').classList.remove('open')"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="ai-body" id="aiBody"></div>
      <div class="ai-suggest" id="aiSuggest"></div>
      <div class="ai-input"><input id="aiInput" placeholder="Hỏi về ngành chè Thái Nguyên…"><button class="btn btn--primary btn--sm" onclick="TG.aiAsk()"><i class="fa-solid fa-paper-plane"></i></button></div>`;
    document.body.appendChild(panel);
    const suggestions = ['Huyện nào có diện tích chè lớn nhất?', 'Có bao nhiêu vùng đạt VietGAP?', 'Chứng nhận nào sắp hết hạn?', 'HTX nào có sản lượng cao nhất?', 'Mẻ chế biến nào không đạt?', 'Tóm tắt tình hình ngành chè'];
    document.getElementById('aiSuggest').innerHTML = suggestions.map((s) => `<button class="ai-chip" onclick="TG.aiAsk('${s.replace(/'/g, "\\'")}')">${s}</button>`).join('');
    TG.aiSay('bot', 'Xin chào 👋 Tôi là trợ lý AI ngành chè Thái Nguyên (demo). Hãy hỏi tôi về diện tích, chứng nhận, HTX, cảnh báo, chất lượng… hoặc chọn gợi ý bên dưới.');
    document.getElementById('aiInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') TG.aiAsk(); });
  };
  TG.aiSay = function (who, html) { const b = document.getElementById('aiBody'); const d = document.createElement('div'); d.className = 'ai-msg ' + who; d.innerHTML = who === 'bot' ? `<div class="ai-av"><i class="fa-solid fa-robot"></i></div><div class="ai-bubble">${html}</div>` : `<div class="ai-bubble">${html}</div>`; b.appendChild(d); b.scrollTop = b.scrollHeight; };
  TG.aiAsk = async function (preset) {
    const inp = document.getElementById('aiInput'); const q = preset || inp.value.trim(); if (!q) return; inp.value = '';
    TG.aiSay('user', H.esc(q));
    const typing = document.createElement('div'); typing.className = 'ai-msg bot'; typing.innerHTML = `<div class="ai-av"><i class="fa-solid fa-robot"></i></div><div class="ai-bubble"><span class="ai-typing"><i></i><i></i><i></i></span></div>`; document.getElementById('aiBody').appendChild(typing); document.getElementById('aiBody').scrollTop = 1e9;
    const ans = await TG.aiAnswer(q);
    typing.remove(); TG.aiSay('bot', ans);
  };
  TG.aiAnswer = async function (q) {
    const ql = q.toLowerCase();
    const [stats, regions, coops, certs, batches, alerts, products] = await Promise.all([TG.api('stats'), TG.api('tea_regions'), TG.api('cooperatives'), TG.api('certifications'), TG.api('batches'), TG.api('alerts'), TG.api('products')]);
    const tbl = (head, rows) => `<table class="ai-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (/diện tích.*lớn|lớn nhất.*diện|huyện nào/.test(ql)) { const top = [...stats.byDistrict].sort((a, b) => b.area - a.area).slice(0, 5); return `Top huyện theo diện tích chè:${tbl(['Huyện', 'Diện tích (ha)', 'Số vùng'], top.map((d) => [d.district, H.n(d.area), d.regions]))}<b>${top[0].district}</b> dẫn đầu với <b>${H.n(top[0].area)} ha</b>.`; }
    if (/vietgap/.test(ql)) { const v = regions.filter((r) => r.vietgap).length; return `Toàn tỉnh có <b>${v}/${regions.length}</b> vùng chè đạt <b>VietGAP</b> (${H.n(stats.vietgapArea)} ha). Diện tích hữu cơ: <b>${H.n(stats.organicArea)} ha</b>.`; }
    if (/hết hạn|chứng nhận/.test(ql)) { const ex = certs.filter((c) => c.status === 'Sắp hết hạn' || c.status === 'Hết hạn').slice(0, 6); return `Có <b>${certs.filter((c) => c.status !== 'Còn hiệu lực').length}</b> chứng nhận cần chú ý:${tbl(['Loại', 'Chủ thể', 'Hết hạn', 'TT'], ex.map((c) => [c.type, c.subjectName.slice(0, 18), c.expiry, c.status]))}<a href="ocop.html">→ Mở quản lý chứng nhận</a>`; }
    if (/htx.*(cao|lớn|sản lượng)|sản lượng.*htx/.test(ql)) { const t = stats.topHTX.slice(0, 5); return `Top HTX theo sản lượng:${tbl(['HTX', 'Thành viên', 'Sản lượng (tấn)'], t.map((c) => [c.name.replace('HTX Chè ', ''), c.members, H.n(c.yield)]))}`; }
    if (/mẻ.*(không đạt|đạt)|chất lượng.*mẻ/.test(ql)) { const bad = batches.filter((b) => b.qcStatus === 'Không đạt'); return `Có <b>${bad.length}</b> mẻ chế biến <b>không đạt</b> chất lượng (đang tạm giữ). Tỷ lệ đạt toàn hệ thống: <b>${stats.qcPassRate}%</b>.<br><a href="quality.html">→ Mở kiểm soát chất lượng</a>`; }
    if (/độ ẩm|thiếu nước|hạn/.test(ql)) { const dry = regions.filter((r) => r.soilMoisture < 40).slice(0, 5); return `Có <b>${regions.filter((r) => r.soilMoisture < 40).length}</b> vùng có độ ẩm đất thấp (<40%):${tbl(['Vùng', 'Huyện', 'Độ ẩm'], dry.map((r) => [r.name.slice(0, 20), r.district, r.soilMoisture + '%']))}<a href="alerts.html">→ Xem cảnh báo</a>`; }
    if (/cảnh báo.*(cao|khẩn|bản đồ)/.test(ql)) { const hi = alerts.filter((a) => a.level === 'Cao' || a.level === 'Khẩn cấp'); return `Có <b>${hi.length}</b> cảnh báo mức Cao/Khẩn cấp đang mở. <a href="alerts.html">→ Mở War Room cảnh báo</a> để xem trên bản đồ.`; }
    if (/truy xuất|chưa đủ điều kiện/.test(ql)) { return `Hiện có <b>${products.length}</b> sản phẩm gắn truy xuất, <b>${stats.kpiIndicators.find((k) => /truy xuất/.test(k.k)).v}%</b> lô đạt truy xuất đầy đủ. <a href="genealogy.html">→ Xem cây truy xuất chuỗi</a>`; }
    if (/tân cương|báo cáo.*vùng/.test(ql)) { const tc = regions.filter((r) => r.district === 'Tân Cương'); const area = tc.reduce((s, r) => s + r.gisArea, 0); return `<b>Vùng chè Tân Cương</b>: ${tc.length} vùng trồng · ${H.n(area)} ha · ${tc.filter((r) => r.vietgap).length} vùng VietGAP · ${tc.filter((r) => r.organic).length} vùng hữu cơ. NDVI TB: ${H.n(tc.reduce((s, r) => s + r.ndvi, 0) / tc.length, 2)}. <a href="webgis.html">→ Xem trên bản đồ</a>`; }
    if (/tóm tắt|tình hình|summary/.test(ql)) { return `<b>Tóm tắt ngành chè Thái Nguyên (07/2026):</b><br>• Diện tích: <b>${H.n(stats.totalArea)} ha</b> · ${stats.totalRegions} vùng trồng (${stats.codedRegions} có mã số)<br>• Chủ thể: ${stats.totalFarmers} hộ · ${stats.totalHTX} HTX · ${stats.totalCompanies} DN · ${stats.totalProcessors} cơ sở CB<br>• OCOP: ${stats.ocopProducts} sản phẩm · VietGAP ${H.n(stats.vietgapArea)} ha · Hữu cơ ${H.n(stats.organicArea)} ha<br>• Sản lượng búp tươi: ${H.n(stats.freshYield)} tấn · Giá trị SX ~${H.n(stats.productionValue)} tỷ đồng<br>• ⚠️ ${stats.openAlerts} cảnh báo mở · ${stats.pendingInspections} kiểm tra chờ xử lý<br><i>Đề xuất: ưu tiên xử lý cảnh báo mức cao và gia hạn ${stats.certExpiring} chứng nhận sắp hết hạn.</i>`; }
    return `Tôi đã ghi nhận câu hỏi. Với dữ liệu demo hiện có, bạn có thể hỏi về: diện tích theo huyện, VietGAP/hữu cơ, chứng nhận sắp hết hạn, HTX sản lượng cao, mẻ không đạt, độ ẩm đất, cảnh báo, truy xuất, hoặc "tóm tắt tình hình ngành chè". <br><i>(AI Assistant – Demo Mode, trả lời dựa trên JSON)</i>`;
  };

  // ---------- Roles panel ----------
  TG.openRoles = function () {
    TG.modal('Chuyển vai trò người dùng (Switch Role)', `<p style="color:var(--text-2);margin-bottom:14px">Trình diễn nhanh giao diện & quyền theo từng vai trò. Vai trò hiện tại được đánh dấu.</p><div class="role-grid">${TG.roles.map((r) => `<button class="role-card ${r.id === TG.role ? 'active' : ''}" onclick="TG.setRole('${r.id}');document.getElementById('tgModal').classList.remove('open')"><i class="fa-solid fa-${r.icon}"></i><b>${r.name}</b></button>`).join('')}</div><div style="margin-top:14px"><a class="btn btn--ghost btn--sm" href="trace-public.html">Mở trang truy xuất cho người tiêu dùng →</a></div>`, { icon: 'user-shield', width: 560 });
  };

  // ---------- Demo scenarios ----------
  TG.scenarios = [
    { id: 1, t: 'Truy xuất một sản phẩm chè', d: 'QR → mẻ → lô NL → vùng trồng → nhật ký → kiểm nghiệm', icon: 'qrcode', run: () => location.href = 'genealogy.html?demo=1' },
    { id: 2, t: 'Cảnh báo vùng chè thiếu nước', d: 'Cảm biến báo độ ẩm thấp → AI đề xuất tưới → tạo nhiệm vụ → đóng cảnh báo', icon: 'droplet-slash', run: () => location.href = 'smart-farms.html?demo=drought' },
    { id: 3, t: 'Phát hiện lô không đạt chất lượng', d: 'Kiểm nghiệm không đạt → tạm giữ → truy tìm sản phẩm → kiểm nghiệm lại', icon: 'vial-circle-check', run: () => location.href = 'quality.html?demo=fail' },
    { id: 4, t: 'Chứng nhận sắp hết hạn', d: 'Cảnh báo dashboard → hồ sơ → vùng ảnh hưởng → nhiệm vụ gia hạn', icon: 'certificate', run: () => location.href = 'ocop.html?demo=expiring' },
    { id: 5, t: 'Kiểm tra hiện trường', d: 'Kế hoạch → checklist → ảnh + GPS → biên bản → khắc phục', icon: 'clipboard-check', run: () => location.href = 'inspections.html?demo=new' },
    { id: 6, t: 'Báo cáo lãnh đạo', d: 'Chọn địa bàn/thời gian → KPI → bản đồ → AI tóm tắt → xuất PDF', icon: 'file-lines', run: () => location.href = 'reports.html?demo=leader' },
  ];
  TG.openScenarios = function () {
    TG.modal('Kịch bản trình diễn (Demo Scenarios)', `<p style="color:var(--text-2);margin-bottom:14px">Chạy tự động các luồng nghiệp vụ end-to-end.</p><div class="grid" style="gap:10px">${TG.scenarios.map((s) => `<button class="scenario-card" onclick="document.getElementById('tgModal').classList.remove('open');(${s.run.toString()})()"><div class="scenario-ic"><i class="fa-solid fa-${s.icon}"></i></div><div style="text-align:left"><b>Kịch bản ${s.id}: ${s.t}</b><span>${s.d}</span></div><i class="fa-solid fa-play"></i></button>`).join('')}</div>`, { icon: 'clapperboard', width: 620 });
  };

  // ---------- Chart theme ----------
  TG.chartTheme = function () { const dark = document.documentElement.getAttribute('data-theme') === 'dark'; return { grid: dark ? 'rgba(255,255,255,.06)' : 'rgba(16,36,27,.06)', text: dark ? '#9db3a7' : '#52655b', green: '#16a34a', greenSoft: 'rgba(22,163,74,.15)', accent: '#0ea5a4', amber: '#f59e0b', blue: '#3b82f6', red: '#ef4444', palette: ['#16a34a', '#0ea5a4', '#4ade80', '#f59e0b', '#3b82f6', '#84cc16', '#14b8a6', '#a3e635', '#22c55e', '#eab308', '#10b981', '#f97316', '#06b6d4', '#65a30d'] }; };
  TG.applyChartDefaults = function () { if (!window.Chart) return; const t = TG.chartTheme(); Chart.defaults.font.family = "'Be Vietnam Pro', sans-serif"; Chart.defaults.color = t.text; Chart.defaults.plugins.legend.labels.usePointStyle = true; Chart.defaults.plugins.legend.labels.boxWidth = 8; };

  // ---------- Reveal ----------
  TG.reveal = function () { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }); document.querySelectorAll('.reveal').forEach((el) => io.observe(el)); };
  document.addEventListener('DOMContentLoaded', () => TG.reveal());

  // ---------- Generic collection engine ----------
  TG.collection = async function (mountSel, cfg) {
    const host = document.querySelector(mountSel);
    host.innerHTML = `<div class="grid stats-grid" id="colKpi" style="margin-bottom:18px"></div><div class="toolbar" id="colBar"></div><div class="card"><div class="card__body" style="padding-top:8px" id="colBody">${H.skeleton(6)}</div></div>`;
    const data = await TG.api(cfg.data);
    const rows0 = cfg.prefilter ? data.filter(cfg.prefilter) : data;
    // KPIs
    if (cfg.kpis) document.getElementById('colKpi').innerHTML = cfg.kpis.map((k) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${k.icon}"></i></div><div class="stat__value">${H.n(k.calc(rows0), k.d || 0)}${k.suf || ''}</div><div class="stat__label">${k.label}</div></div>`).join('');
    // toolbar
    const filters = cfg.filters || [];
    filters.forEach((f) => { if (!f.options) f.options = [...new Set(rows0.map((r) => r[f.key]).filter((v) => v != null))].sort(); });
    document.getElementById('colBar').innerHTML =
      `<div class="search-box"><i class="fa-solid fa-magnifying-glass"></i><input id="colSearch" placeholder="${cfg.searchPlaceholder || 'Tìm kiếm…'}"></div>` +
      filters.map((f, i) => `<select class="select" data-fi="${i}"><option value="">${f.label}</option>${f.options.map((o) => `<option>${o}</option>`).join('')}</select>`).join('') +
      (cfg.sort ? `<select class="select" id="colSort">${cfg.sort.map((s, i) => `<option value="${i}">${s.label}</option>`).join('')}</select>` : '') +
      `<span class="count-pill">Hiển thị <b id="colCount">0</b></span>`;
    let page = 1; const pageSize = cfg.pageSize || 12;
    const state = { q: '', f: filters.map(() => ''), sort: 0 };
    function apply() {
      let rows = rows0.filter((r) => {
        if (state.q) { const hay = (cfg.search || Object.keys(r)).map((k) => r[k]).join(' ').toLowerCase(); if (!hay.includes(state.q)) return false; }
        for (let i = 0; i < filters.length; i++) { if (state.f[i] && String(r[filters[i].key]) !== state.f[i]) return false; }
        return true;
      });
      if (cfg.sort) { const s = cfg.sort[state.sort]; rows.sort((a, b) => s.dir === 'asc' ? String(a[s.key]).localeCompare(String(b[s.key])) : (b[s.key] - a[s.key]) || String(b[s.key]).localeCompare(String(a[s.key]))); }
      document.getElementById('colCount').textContent = rows.length;
      const pages = Math.max(1, Math.ceil(rows.length / pageSize)); page = Math.min(page, pages);
      const slice = rows.slice((page - 1) * pageSize, page * pageSize);
      const body = document.getElementById('colBody');
      if (!rows.length) { body.innerHTML = H.empty(); return; }
      body.innerHTML = `<div class="table-wrap"><table class="data"><thead><tr>${cfg.columns.map((c) => `<th>${c.label}</th>`).join('')}</tr></thead><tbody>${slice.map((r, idx) => `<tr data-i="${(page - 1) * pageSize + idx}" ${cfg.detail ? 'style="cursor:pointer"' : ''}>${cfg.columns.map((c) => `<td class="${c.cls || ''}">${c.render(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` +
        (pages > 1 ? `<div class="pager"><button class="btn btn--ghost btn--sm" ${page === 1 ? 'disabled' : ''} data-pg="prev"><i class="fa-solid fa-chevron-left"></i></button><span>Trang ${page}/${pages}</span><button class="btn btn--ghost btn--sm" ${page === pages ? 'disabled' : ''} data-pg="next"><i class="fa-solid fa-chevron-right"></i></button></div>` : '');
      body.querySelectorAll('tbody tr').forEach((tr) => { if (cfg.detail) tr.onclick = () => { const row = rows0[+tr.dataset.i]; TG.modal(cfg.detailTitle ? cfg.detailTitle(row) : 'Chi tiết', cfg.detail(row, data), { icon: cfg.icon || 'file-lines', width: cfg.detailWidth || 620 }); }; });
      body.querySelectorAll('[data-pg]').forEach((b) => b.onclick = () => { page += b.dataset.pg === 'next' ? 1 : -1; apply(); });
    }
    document.getElementById('colSearch').addEventListener('input', H.debounce((e) => { state.q = e.target.value.trim().toLowerCase(); page = 1; apply(); }, 180));
    document.querySelectorAll('#colBar [data-fi]').forEach((s) => s.addEventListener('change', (e) => { state.f[+e.target.dataset.fi] = e.target.value; page = 1; apply(); }));
    const ss = document.getElementById('colSort'); if (ss) ss.addEventListener('change', (e) => { state.sort = +e.target.value; apply(); });
    // deep-link ?id
    const id = H.param('id'); if (id && cfg.detail) { const row = rows0.find((r) => r.id === id); if (row) setTimeout(() => TG.modal(cfg.detailTitle ? cfg.detailTitle(row) : 'Chi tiết', cfg.detail(row, data), { icon: cfg.icon, width: cfg.detailWidth || 620 }), 300); }
    apply();
    return { refresh: apply };
  };
})();
