/* Landing page logic: hero stats, feature grid, mini map */
(async function () {
  const stats = await TG.api('stats');
  const regions = await TG.api('tea_regions');

  // hero big numbers
  const heroCards = [
    { v: stats.totalArea, d: 0, suffix: ' ha', label: 'Tổng diện tích chè', },
    { v: stats.totalRegions, d: 0, label: 'Vùng chè số hóa' },
    { v: stats.totalFarmers, d: 0, label: 'Hộ dân trồng chè' },
    { v: stats.totalHTX, d: 0, label: 'Hợp tác xã' },
    { v: stats.totalCompanies, d: 0, label: 'Doanh nghiệp' },
    { v: stats.freshYield, d: 0, suffix: ' tấn', label: 'Sản lượng búp tươi/năm' },
  ];
  document.getElementById('heroStats').innerHTML = heroCards.map((c, i) => `
    <div class="hstat reveal" style="transition-delay:${i * 60}ms">
      <b data-count="${c.v}" data-d="${c.d}" data-suffix="${c.suffix || ''}">0</b>
      <span>${c.label}</span>
    </div>`).join('');
  document.getElementById('fbRegions').textContent = stats.totalRegions;

  const features = [
    { i: 'earth-asia', t: 'WebGIS đa lớp', d: 'Ranh giới tỉnh/huyện, polygon 100 vùng chè, marker HTX & doanh nghiệp với popup hồ sơ chi tiết.' },
    { i: 'qrcode', t: 'Truy xuất nguồn gốc', d: 'Mỗi lô chè gắn QR — hành trình sản phẩm từ nương chè tới tay người tiêu dùng.' },
    { i: 'helicopter', t: 'Ảnh UAV & Drone', d: 'Thư viện ảnh bay chụp, so sánh trước/sau, chỉ số NDVI theo từng vùng trồng.' },
    { i: 'satellite', t: 'Ảnh vệ tinh & NDVI', d: 'Lớp True Color, NDVI, Land Cover bật/tắt — giám sát sinh trưởng theo mùa vụ.' },
    { i: 'barcode', t: 'Mã vùng trồng', d: 'Bộ định danh chuẩn TN-2026-XXXX, sinh mã tự động, gắn với hồ sơ số vùng chè.' },
    { i: 'chart-pie', t: 'Dashboard như Power BI', d: 'Diện tích theo huyện, sản lượng, OCOP, VietGAP, Organic, heatmap & Top 10.' },
    { i: 'certificate', t: 'Chứng nhận & OCOP', d: 'Theo dõi VietGAP, hữu cơ, xếp hạng sản phẩm OCOP 3–5 sao toàn tỉnh.' },
    { i: 'file-export', t: 'Báo cáo số', d: 'Xuất PDF / Excel / Word, in dashboard phục vụ báo cáo lãnh đạo tức thì.' },
  ];
  document.getElementById('featureGrid').innerHTML = features.map((f, i) => `
    <div class="feature reveal" style="transition-delay:${i * 40}ms">
      <div class="feature__ic"><i class="fa-solid fa-${f.i}"></i></div>
      <h3>${f.t}</h3><p>${f.d}</p>
    </div>`).join('');

  TG.reveal();
  // animate counts when revealed, then append unit suffix
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('[data-count]').forEach((el) => {
        const target = +el.dataset.count, dec = +el.dataset.d, suf = el.dataset.suffix || '';
        const start = performance.now();
        (function step(t) {
          const p = Math.min(1, (t - start) / 1300);
          const val = target * (1 - Math.pow(1 - p, 3));
          el.textContent = TG.h.n(val, dec) + suf;
          if (p < 1) requestAnimationFrame(step); else el.textContent = TG.h.n(target, dec) + suf;
        })(start);
      });
      io.unobserve(e.target);
    }
  }), { threshold: .3 });
  document.querySelectorAll('#heroStats .hstat').forEach((el) => io.observe(el));

  // mini map
  const map = L.map('homeMap', { zoomControl: false, attributionControl: false, scrollWheelZoom: false, dragging: true }).setView([21.62, 105.82], 9);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map);
  const color = (r) => r.organic ? '#0ea5a4' : r.vietgap ? '#16a34a' : '#84cc16';
  regions.forEach((r) => {
    L.polygon(r.polygon, { color: color(r), weight: 1, fillOpacity: .55 }).addTo(map)
      .bindTooltip(`${r.name} · ${r.area} ha`, { direction: 'top' });
  });
})();
