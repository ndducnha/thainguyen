/* WebGIS — Leaflet map with polygons, markers, popups, layer control */
(async function () {
  const [regions, cooperatives, companies] = await Promise.all([
    TG.api('tea_regions'), TG.api('cooperatives'), TG.api('companies'),
  ]);

  const map = L.map('map', { zoomControl: true, attributionControl: true }).setView([21.62, 105.82], 10);
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  const streets = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, attribution: '© CARTO © OpenStreetMap' }).addTo(map);
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: '© Esri' });

  // ---------- colour schemes ----------
  const DISTRICT_COLORS = {};
  const palette = ['#16a34a', '#0ea5a4', '#84cc16', '#f59e0b', '#3b82f6', '#14b8a6', '#a3e635', '#eab308', '#22c55e', '#10b981', '#65a30d'];
  [...new Set(regions.map((r) => r.district))].forEach((d, i) => DISTRICT_COLORS[d] = palette[i % palette.length]);
  const ndviColor = (v) => v > .75 ? '#14532d' : v > .65 ? '#16a34a' : v > .55 ? '#65a30d' : v > .45 ? '#eab308' : '#f97316';
  const colorFns = {
    cert: (r) => r.organic ? '#0ea5a4' : r.vietgap ? '#16a34a' : '#a3a3a3',
    ndvi: (r) => ndviColor(r.ndvi),
    ocop: (r) => r.ocop === 5 ? '#f97316' : r.ocop === 4 ? '#f59e0b' : r.ocop === 3 ? '#fbbf24' : '#cbd5cd',
    district: (r) => DISTRICT_COLORS[r.district],
  };
  const legends = {
    cert: [['#0ea5a4', 'Hữu cơ (Organic)'], ['#16a34a', 'VietGAP'], ['#a3a3a3', 'Thông thường']],
    ndvi: [['#14532d', 'NDVI > 0.75 (rất tốt)'], ['#16a34a', '0.65 – 0.75'], ['#65a30d', '0.55 – 0.65'], ['#eab308', '0.45 – 0.55'], ['#f97316', '< 0.45']],
    ocop: [['#f97316', 'OCOP 5★'], ['#f59e0b', 'OCOP 4★'], ['#fbbf24', 'OCOP 3★'], ['#cbd5cd', 'Chưa xếp hạng']],
    district: Object.entries(DISTRICT_COLORS).map(([d, c]) => [c, d]),
  };

  // ---------- popup ----------
  const badge = (r) => TG.h.certChips(r);
  function popupHtml(r) {
    return `<div class="popup">
      <div class="popup__img" style="background-image:url('${r.uav[0]}')">
        <span class="code">${r.id}</span>
      </div>
      <div class="popup__body">
        <h4>${r.name}</h4>
        <div class="cell-muted" style="font-size:12px"><i class="fa-solid fa-location-dot"></i> ${r.district} · ${r.variety}</div>
        <div class="popup__badges">${badge(r)}</div>
        <div class="popup__meta">
          <div><span>Diện tích</span><b>${r.area} ha</b></div>
          <div><span>Sản lượng</span><b>${TG.h.n(r.annualYield)} tấn</b></div>
          <div><span>Ngày trồng</span><b>${r.plantDate}</b></div>
          <div><span>NDVI</span><b>${r.ndvi}</b></div>
          <div><span>Chủ sở hữu</span><b>${r.owner}</b></div>
          <div><span>Trạng thái</span><b>${r.status}</b></div>
          <div style="grid-column:1/3"><span>HTX</span><b>${r.htxName}</b></div>
          <div style="grid-column:1/3"><span>DN thu mua</span><b>${r.companyName}</b></div>
        </div>
        <div class="popup__qr">
          <img src="${TG.h.qr('TXNG-' + r.id, 100)}" alt="QR">
          <div style="font-size:11px;color:var(--text-2)">Quét để truy xuất nguồn gốc<br><b class="mono">${r.code || 'Chưa cấp mã'}</b></div>
        </div>
        <a class="btn btn--primary btn--sm" style="width:100%;justify-content:center" href="region-profile.html?id=${r.id}"><i class="fa-solid fa-folder-open"></i> Xem hồ sơ số</a>
      </div>
    </div>`;
  }

  // ---------- polygons ----------
  let colorMode = 'cert';
  const regionLayer = L.layerGroup().addTo(map);
  const polyRefs = [];
  function drawPolygons() {
    regionLayer.clearLayers(); polyRefs.length = 0;
    const fn = colorFns[colorMode];
    regions.forEach((r) => {
      const p = L.polygon(r.polygon, { color: fn(r), weight: 1.4, fillColor: fn(r), fillOpacity: .5, opacity: .9 });
      p.on('mouseover', () => p.setStyle({ weight: 3, fillOpacity: .7 }));
      p.on('mouseout', () => p.setStyle({ weight: 1.4, fillOpacity: .5 }));
      p.bindPopup(popupHtml(r), { maxWidth: 300, minWidth: 300 });
      p.bindTooltip(`${r.name} · ${r.area} ha`, { direction: 'top', sticky: true });
      p._region = r;
      p.addTo(regionLayer); polyRefs.push(p);
    });
  }
  drawPolygons();

  // ---------- markers ----------
  function pin(color, icon) {
    return L.divIcon({ className: '', html: `<div class="marker-pin" style="background:${color}"><i class="fa-solid fa-${icon}"></i></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
  }
  const htxLayer = L.layerGroup().addTo(map);
  cooperatives.forEach((c) => {
    L.marker([c.lat, c.lng], { icon: pin('#16a34a', 'people-group') }).addTo(htxLayer)
      .bindPopup(`<div class="popup"><div class="popup__body"><h4>${c.name}</h4>
        <div class="cell-muted" style="font-size:12px"><i class="fa-solid fa-location-dot"></i> ${c.address}</div>
        <div class="popup__meta"><div><span>Thành viên</span><b>${c.members}</b></div><div><span>Diện tích</span><b>${c.manageArea} ha</b></div>
        <div><span>Sản lượng</span><b>${TG.h.n(c.yield)} tấn</b></div><div><span>Đại diện</span><b>${c.representative}</b></div></div>
        <a class="btn btn--ghost btn--sm" style="width:100%;justify-content:center" href="cooperatives.html"><i class="fa-solid fa-people-group"></i> Danh sách HTX</a></div></div>`);
  });
  const coLayer = L.layerGroup().addTo(map);
  companies.forEach((c) => {
    L.marker([c.lat, c.lng], { icon: pin('#0ea5a4', 'building') }).addTo(coLayer)
      .bindPopup(`<div class="popup"><div class="popup__body"><h4>${c.name}</h4>
        <div class="cell-muted" style="font-size:12px"><i class="fa-solid fa-location-dot"></i> ${c.address}</div>
        <div class="popup__meta"><div><span>Thu mua</span><b>${TG.h.n(c.purchaseVolume)} tấn</b></div><div><span>HTX liên kết</span><b>${c.linkedHTX}</b></div>
        <div style="grid-column:1/3"><span>Website</span><b>${c.website}</b></div></div>
        <a class="btn btn--ghost btn--sm" style="width:100%;justify-content:center" href="companies.html"><i class="fa-solid fa-building"></i> Danh sách DN</a></div></div>`);
  });

  // ---------- district boundaries (approx circles as stand-in) ----------
  const districtLayer = L.layerGroup().addTo(map);
  const centers = {};
  regions.forEach((r) => { (centers[r.district] = centers[r.district] || []).push(r.center); });
  Object.entries(centers).forEach(([d, pts]) => {
    const lat = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const lng = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    L.circle([lat, lng], { radius: 6500, color: '#15803d', weight: 1.5, dashArray: '6 6', fill: false, opacity: .5 }).addTo(districtLayer);
    L.marker([lat, lng], { icon: L.divIcon({ className: '', html: `<div style="font-weight:700;color:#15803d;font-size:12px;text-shadow:0 1px 3px #fff,0 0 4px #fff;white-space:nowrap">${d}</div>`, iconSize: [80, 16] }) }).addTo(districtLayer);
  });

  // ---------- legend ----------
  function drawLegend() {
    const items = legends[colorMode];
    document.getElementById('legend').innerHTML = `<h4>Chú giải · ${({ cert: 'Chứng nhận', ndvi: 'NDVI', ocop: 'OCOP', district: 'Huyện' })[colorMode]}</h4>` +
      items.map(([c, l]) => `<div class="row"><span class="dot" style="background:${c}"></span>${l}</div>`).join('') +
      `<div class="row" style="margin-top:8px"><span class="marker-pin" style="width:16px;height:16px;background:#16a34a"></span> HTX &nbsp; <span class="marker-pin" style="width:16px;height:16px;background:#0ea5a4"></span> Doanh nghiệp</div>`;
  }
  drawLegend();

  document.getElementById('panelCount').innerHTML = `<b>${regions.length}</b> vùng · <b>${cooperatives.length}</b> HTX · <b>${companies.length}</b> DN`;

  // ---------- controls ----------
  const bind = (id, layer) => document.getElementById(id).addEventListener('change', (e) => e.target.checked ? map.addLayer(layer) : map.removeLayer(layer));
  bind('lyRegions', regionLayer); bind('lyHtx', htxLayer); bind('lyCo', coLayer); bind('lyDistrict', districtLayer);
  document.getElementById('lySat').addEventListener('change', (e) => { if (e.target.checked) { map.removeLayer(streets); sat.addTo(map); } else { map.removeLayer(sat); streets.addTo(map); } });
  document.getElementById('colorMode').addEventListener('change', (e) => { colorMode = e.target.value; drawPolygons(); drawLegend(); });

  // ---------- search ----------
  const doSearch = TG.h.debounce((q) => {
    q = q.trim().toLowerCase();
    if (!q) return;
    const hit = regions.find((r) => r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || (r.code || '').toLowerCase().includes(q));
    if (hit) {
      map.fitBounds(L.polygon(hit.polygon).getBounds(), { maxZoom: 14, padding: [40, 40] });
      const ref = polyRefs.find((p) => p._region.id === hit.id);
      if (ref) setTimeout(() => ref.openPopup(), 350);
    } else TG.toast('Không tìm thấy vùng chè phù hợp', 'circle-exclamation');
  }, 500);
  document.getElementById('mapSearch').addEventListener('input', (e) => doSearch(e.target.value));

  // deep-link ?id=
  const id = TG.h.param('id');
  if (id) {
    const hit = regions.find((r) => r.id === id);
    if (hit) { map.fitBounds(L.polygon(hit.polygon).getBounds(), { maxZoom: 14 }); const ref = polyRefs.find((p) => p._region.id === id); if (ref) setTimeout(() => ref.openPopup(), 400); }
  }
})();
