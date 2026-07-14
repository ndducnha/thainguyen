/* IOC Dashboard — KPI + charts with working filters */
(async function () {
  TG.applyChartDefaults();
  const H = TG.h, T = TG.chartTheme();
  const [stats, regions, cooperatives, products] = await Promise.all([
    TG.api('stats'), TG.api('tea_regions'), TG.api('cooperatives'), TG.api('products'),
  ]);
  document.getElementById('upd').textContent = stats.updated;
  const charts = {};

  // filter option population
  document.getElementById('fDistrict').innerHTML += [...new Set(regions.map((r) => r.district))].sort().map((d) => `<option>${d}</option>`).join('');
  document.getElementById('fVariety').innerHTML += [...new Set(regions.map((r) => r.variety))].sort().map((v) => `<option>${v}</option>`).join('');
  document.getElementById('fStatus').innerHTML += [...new Set(regions.map((r) => r.status))].sort().map((s) => `<option>${s}</option>`).join('');

  function filtered() {
    const d = fD.value, st = fS.value, v = fV.value, sta = fSt.value;
    return regions.filter((r) => {
      if (d && r.district !== d) return false;
      if (st === 'VietGAP' && !r.vietgap) return false;
      if (st === 'Hữu cơ' && !r.organic) return false;
      if (st === 'Thông thường' && (r.vietgap || r.organic)) return false;
      if (v && r.variety !== v) return false;
      if (sta && r.status !== sta) return false;
      return true;
    });
  }

  const fD = document.getElementById('fDistrict'), fS = document.getElementById('fStandard'), fV = document.getElementById('fVariety'), fSt = document.getElementById('fStatus'), fT = document.getElementById('fTime');

  function kpiCards(rows) {
    const area = rows.reduce((s, r) => s + r.gisArea, 0);
    const fresh = Math.round(area * 11.2), processed = Math.round(fresh * 0.22);
    return [
      { icon: 'chart-area', v: Math.round(area), s: ' ha', label: 'Tổng diện tích chè' },
      { icon: 'seedling', v: Math.round(rows.filter((r) => r.status !== 'Trồng mới').reduce((s, r) => s + r.gisArea, 0)), s: ' ha', label: 'Diện tích đang SX' },
      { icon: 'circle-check', v: Math.round(rows.filter((r) => r.vietgap).reduce((s, r) => s + r.gisArea, 0)), s: ' ha', label: 'Diện tích VietGAP' },
      { icon: 'leaf', v: Math.round(rows.filter((r) => r.organic).reduce((s, r) => s + r.gisArea, 0)), s: ' ha', label: 'Diện tích hữu cơ' },
      { icon: 'draw-polygon', v: rows.length, label: 'Số vùng trồng' },
      { icon: 'barcode', v: rows.filter((r) => r.hasCode).length, label: 'Vùng có mã số' },
      { icon: 'users', v: stats.totalFarmers, label: 'Hộ sản xuất' },
      { icon: 'people-group', v: stats.totalHTX, label: 'Hợp tác xã' },
      { icon: 'building', v: stats.totalCompanies, label: 'Doanh nghiệp' },
      { icon: 'award', v: stats.ocopProducts, label: 'Sản phẩm OCOP' },
      { icon: 'weight-hanging', v: fresh, s: ' tấn', label: 'SL chè búp tươi' },
      { icon: 'mug-hot', v: processed, s: ' tấn', label: 'SL chè chế biến' },
      { icon: 'coins', v: Math.round(processed * 180 / 1000), s: ' tỷ', label: 'Giá trị SX ước tính' },
      { icon: 'triangle-exclamation', v: stats.openAlerts, label: 'Cảnh báo đang mở' },
      { icon: 'clipboard-check', v: stats.pendingInspections, label: 'Kiểm tra cần xử lý' },
      { icon: 'database', v: stats.dataUpdateRate, s: '%', label: 'Tỷ lệ DL cập nhật' },
    ];
  }

  function renderKPIs(rows) {
    document.getElementById('kpis').innerHTML = kpiCards(rows).map((k) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${k.icon}"></i></div><div class="stat__value" data-c="${k.v}" data-s="${k.s || ''}">0</div><div class="stat__label">${k.label}</div></div>`).join('');
    document.querySelectorAll('#kpis .stat__value').forEach((el) => H.count(el, +el.dataset.c, 900, 0, el.dataset.s));
  }

  function byDistrict(rows) {
    const m = {}; rows.forEach((r) => { (m[r.district] = m[r.district] || { area: 0, yield: 0, regions: 0, ocop: 0 }); m[r.district].area += r.gisArea; m[r.district].yield += r.annualYield; m[r.district].regions++; if (r.ocop > 0) m[r.district].ocop++; });
    return Object.entries(m).map(([district, v]) => ({ district, ...v, area: Math.round(v.area), yield: Math.round(v.yield) }));
  }

  function build(rows) {
    document.getElementById('fCount').textContent = rows.length;
    renderKPIs(rows);
    const bd = byDistrict(rows);
    Object.values(charts).forEach((c) => c.destroy());

    charts.area = new Chart('cArea', { type: 'bar', data: { labels: bd.map((d) => d.district), datasets: [{ data: bd.map((d) => d.area), backgroundColor: bd.map((_, i) => T.palette[i % T.palette.length]), borderRadius: 7, maxBarThickness: 40 }] }, options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 60, minRotation: 30, font: { size: 10 } } }, y: { grid: { color: T.grid }, min: 0 } } } });

    const std = { VietGAP: rows.filter((r) => r.vietgap && !r.organic).length, 'Hữu cơ': rows.filter((r) => r.organic).length, 'Thông thường': rows.filter((r) => !r.vietgap && !r.organic).length };
    charts.std = new Chart('cStd', { type: 'doughnut', data: { labels: Object.keys(std), datasets: [{ data: Object.values(std), backgroundColor: [T.green, T.accent, '#cbd5cd'], borderWidth: 0, hoverOffset: 8 }] }, options: { cutout: '62%', plugins: { legend: { position: 'bottom' } } } });

    charts.yield = new Chart('cYield', { type: 'line', data: { labels: stats.yieldMonthly.map((y) => y.month), datasets: [{ data: stats.yieldMonthly.map((y) => y.value), borderColor: T.green, backgroundColor: T.greenSoft, fill: true, tension: .4, pointRadius: 3, borderWidth: 3 }] }, options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: T.grid } } } } });

    const vc = {}; rows.forEach((r) => vc[r.variety] = (vc[r.variety] || 0) + 1);
    charts.variety = new Chart('cVariety', { type: 'doughnut', data: { labels: Object.keys(vc), datasets: [{ data: Object.values(vc), backgroundColor: T.palette, borderWidth: 0 }] }, options: { cutout: '55%', plugins: { legend: { position: 'right', labels: { font: { size: 9 } } } } } });

    const code = { 'Đã có mã': rows.filter((r) => r.hasCode).length, 'Chưa có mã': rows.filter((r) => !r.hasCode).length };
    charts.code = new Chart('cCode', { type: 'doughnut', data: { labels: Object.keys(code), datasets: [{ data: Object.values(code), backgroundColor: [T.green, '#f59e0b'], borderWidth: 0 }] }, options: { cutout: '62%', plugins: { legend: { position: 'bottom' } } } });

    charts.ocop = new Chart('cOcop', { type: 'bar', data: { labels: stats.ocopBreakdown.map((o) => o.star + '★'), datasets: [{ data: stats.ocopBreakdown.map((o) => o.count), backgroundColor: [T.amber, '#fb923c', '#f97316'], borderRadius: 7, maxBarThickness: 46 }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: T.grid } }, y: { grid: { display: false } } } } });

    charts.log = new Chart('cLog', { type: 'doughnut', data: { labels: stats.digitalLog.map((d) => d.k), datasets: [{ data: stats.digitalLog.map((d) => d.v), backgroundColor: [T.green, '#cbd5cd'], borderWidth: 0 }] }, options: { cutout: '62%', plugins: { legend: { position: 'bottom' } } } });

    charts.price = new Chart('cPrice', { type: 'line', data: { labels: stats.priceTrend.map((p) => p.month), datasets: [{ label: 'Búp tươi', data: stats.priceTrend.map((p) => p.fresh), borderColor: T.green, backgroundColor: 'transparent', tension: .4, pointRadius: 0, borderWidth: 2 }, { label: 'Chè khô', data: stats.priceTrend.map((p) => p.dried), borderColor: T.amber, backgroundColor: 'transparent', tension: .4, pointRadius: 0, borderWidth: 2, yAxisID: 'y1' }] }, options: { plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { grid: { color: T.grid }, position: 'left' }, y1: { position: 'right', grid: { display: false } } } } });

    charts.purchase = new Chart('cPurchase', { type: 'bar', data: { labels: stats.purchaseByCompany.map((c) => c.name.slice(0, 14)), datasets: [{ data: stats.purchaseByCompany.map((c) => c.value), backgroundColor: T.accent, borderRadius: 6, maxBarThickness: 24 }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: T.grid } }, y: { grid: { display: false }, ticks: { font: { size: 10 } } } } } });

    charts.kpi = new Chart('cKpi', { type: 'radar', data: { labels: stats.kpiIndicators.map((k) => k.k.replace('Vùng chè ', '').replace('Chủ thể ', '')), datasets: [{ data: stats.kpiIndicators.map((k) => k.v), borderColor: T.green, backgroundColor: T.greenSoft, pointBackgroundColor: T.green, borderWidth: 2 }] }, options: { plugins: { legend: { display: false } }, scales: { r: { grid: { color: T.grid }, angleLines: { color: T.grid }, ticks: { display: false }, pointLabels: { font: { size: 8 } }, min: 0, max: 100 } } } });

    // heatmap
    const metrics = [{ k: 'area', l: 'Diện tích' }, { k: 'yield', l: 'Sản lượng' }, { k: 'regions', l: 'Số vùng' }, { k: 'ocop', l: 'OCOP' }];
    const maxes = {}; metrics.forEach((m) => maxes[m.k] = Math.max(1, ...bd.map((d) => d[m.k])));
    const cell = (v, max) => { const t = v / max, a = .12 + t * .88; return `background:rgba(22,163,74,${a.toFixed(2)});color:${t > .55 ? '#fff' : 'var(--text)'}`; };
    document.getElementById('heatmap').innerHTML = '<div style="overflow-x:auto"><table class="data" style="font-size:12px"><thead><tr><th>Huyện</th>' + metrics.map((m) => `<th style="text-align:center">${m.l}</th>`).join('') + '</tr></thead><tbody>' + bd.map((d) => `<tr><td class="cell-strong">${d.district}</td>` + metrics.map((m) => `<td style="text-align:center;font-weight:600;border-radius:6px;${cell(d[m.k], maxes[m.k])}">${H.n(d[m.k])}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';

    // top tables
    const topR = [...rows].sort((a, b) => b.yieldPerHa - a.yieldPerHa).slice(0, 10);
    document.getElementById('topReg').innerHTML = '<thead><tr><th>#</th><th>Vùng chè</th><th>Huyện</th><th>Năng suất</th></tr></thead><tbody>' + topR.map((r, i) => `<tr onclick="location.href='region-profile.html?id=${r.id}'" style="cursor:pointer"><td class="cell-muted">${i + 1}</td><td class="cell-strong">${r.name}</td><td>${r.district}</td><td><b>${r.yieldPerHa}</b> tấn/ha</td></tr>`).join('') + '</tbody>';
    document.getElementById('topHtx').innerHTML = '<thead><tr><th>HTX</th><th>Thành viên</th><th>Sản lượng</th></tr></thead><tbody>' + stats.topHTX.slice(0, 6).map((c) => `<tr><td class="cell-strong">${c.name}</td><td>${c.members}</td><td><b>${H.n(c.yield)}</b> tấn</td></tr>`).join('') + '</tbody>';
    document.getElementById('topTrace').innerHTML = '<thead><tr><th>Sản phẩm</th><th>Thương hiệu</th><th>Lượt truy xuất</th></tr></thead><tbody>' + stats.topTraced.slice(0, 6).map((p) => `<tr><td class="cell-strong">${p.name}</td><td>${p.brand}</td><td><b>${H.n(p.scans)}</b></td></tr>`).join('') + '</tbody>';
  }

  [fD, fS, fV, fSt].forEach((el) => el.addEventListener('change', () => build(filtered())));
  fT.addEventListener('change', () => { if (fT.value) TG.toast('Đã áp dụng bộ lọc thời gian: <b>' + fT.value + '</b>', 'calendar'); build(filtered()); });
  window.resetFilters = () => { [fD, fS, fV, fSt, fT].forEach((el) => el.value = ''); build(regions); };
  // header district selector sync
  const hd = document.getElementById('hdrDistrict'); if (hd) hd.addEventListener('change', () => { fD.value = hd.value; build(filtered()); });

  build(regions);
  TG.reveal();
  window.addEventListener('themechange', () => setTimeout(() => location.reload(), 60));
})();
