/* Digital tea-region profile */
(async function () {
  TG.applyChartDefaults();
  const [regions, allInspections] = await Promise.all([TG.api('tea_regions'), TG.api('inspections')]);
  const id = TG.h.param('id') || regions[0].id;
  const r = regions.find((x) => x.id === id) || regions[0];
  const H = TG.h;
  // linked inspections for this region (fallback to a synthesized record)
  r.inspections = allInspections.filter((i) => i.subjectId === r.id).map((i) => ({ date: i.planDate, inspector: i.inspector, result: i.violation ? 'Cần khắc phục' : 'Đạt', score: i.score }));
  if (!r.inspections.length) r.inspections = [{ date: r.lastInspection, inspector: 'Đoàn kiểm tra liên ngành', result: 'Đạt', score: 92 }];

  const info = [
    ['Mã vùng trồng', r.id], ['Mã số vùng trồng', r.code || 'Chưa cấp'], ['Huyện / TP', r.district],
    ['Diện tích', r.area + ' ha'], ['Giống chè', r.variety], ['Loại đất', r.soil],
    ['Ngày trồng', r.plantDate], ['Năm trồng', r.plantYear], ['Cao độ', r.elevation + ' m'],
    ['Năng suất', r.yieldPerHa + ' tấn/ha'], ['Sản lượng/năm', H.n(r.annualYield) + ' tấn'], ['Tình trạng', r.status],
    ['Tọa độ tâm', r.center[0] + ', ' + r.center[1]], ['NDVI hiện tại', r.ndvi],
    ['Chủ sở hữu', r.owner], ['Kiểm tra gần nhất', r.lastInspection],
  ];

  document.getElementById('pf').innerHTML = `
    <a class="btn btn--ghost btn--sm" href="regions.html" style="margin-bottom:14px"><i class="fa-solid fa-arrow-left"></i> Danh sách vùng chè</a>

    <div class="profile-hero reveal">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;align-items:flex-start">
        <div>
          <div class="code">${r.id}${r.code ? ' · ' + r.code : ''}</div>
          <h1>${r.name}</h1>
          <div style="opacity:.92;margin-top:4px"><i class="fa-solid fa-location-dot"></i> ${r.district}, Thái Nguyên · ${r.variety}</div>
          <div class="badges">${H.certChips(r)}<span class="chip">${r.status}</span></div>
        </div>
        <div style="text-align:center;background:rgba(255,255,255,.14);padding:12px;border-radius:14px">
          <img src="${H.qr('TXNG-' + r.id, 120)}" style="width:96px;height:96px;border-radius:8px;background:#fff;padding:4px">
          <div style="font-size:11px;margin-top:6px">QR truy xuất</div>
        </div>
      </div>
    </div>

    <div class="detail-grid" style="margin-top:18px">
      <div class="grid" style="gap:18px">
        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-circle-info"></i> Thông tin chung</h3></div>
          <div class="card__body"><div class="info-list">${info.map((i) => `<div class="item"><span>${i[0]}</span><b>${i[1]}</b></div>`).join('')}</div></div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-helicopter"></i> Ảnh UAV / Drone — so sánh trước &amp; sau</h3></div>
          <div class="card__body">
            <div class="compare" id="cmp">
              <img class="before" src="${r.uav[0]}" alt="before">
              <img class="after" src="${r.uav[1]}" alt="after">
              <div class="handle" id="cmpH"></div>
              <span class="tag l">Vụ trước</span><span class="tag r">Hiện tại</span>
            </div>
            <div class="gallery" style="margin-top:12px">
              ${[r.uav[0], r.uav[1], r.satellite].map((u) => `<img src="${u}" onclick="window.open('${u}')">`).join('')}
            </div>
          </div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-chart-column"></i> Sản lượng nhiều năm</h3><span class="muted">tấn/năm</span></div>
          <div class="card__body"><canvas id="yieldChart" height="150"></canvas></div></div>
      </div>

      <div class="grid" style="gap:18px">
        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-map-location-dot"></i> Vị trí &amp; ranh giới</h3><a class="btn btn--ghost btn--sm" href="webgis.html?id=${r.id}">Mở WebGIS</a></div>
          <div class="card__body" style="padding:0"><div id="profileMap" style="height:240px"></div></div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-satellite"></i> Ảnh vệ tinh · NDVI</h3></div>
          <div class="card__body">
            <div style="position:relative;border-radius:12px;overflow:hidden">
              <img src="${r.satellite}" style="width:100%;aspect-ratio:16/10;object-fit:cover">
              <div style="position:absolute;bottom:10px;left:10px;background:rgba(6,20,14,.72);color:#fff;padding:6px 12px;border-radius:8px;font-size:12px">NDVI trung bình: <b>${r.ndvi}</b></div>
            </div>
            <div class="bar" style="margin-top:12px;height:12px"><i style="width:${r.ndvi * 100}%"></i></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-3);margin-top:4px"><span>0 · đất trống</span><span>1 · thực vật dày</span></div>
          </div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-clipboard-check"></i> Lịch sử kiểm tra</h3></div>
          <div class="card__body" style="padding-top:6px"><div class="table-wrap"><table class="data">
            <thead><tr><th>Ngày</th><th>Cán bộ</th><th>Kết quả</th><th>Điểm</th></tr></thead><tbody>
            ${r.inspections.map((i) => `<tr><td>${i.date}</td><td>${i.inspector}</td><td><span class="chip ${i.result === 'Đạt' ? '' : 'amber'}">${i.result}</span></td><td><b>${i.score}</b>/100</td></tr>`).join('')}
            </tbody></table></div></div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-clock-rotate-left"></i> Lịch sử cập nhật hồ sơ</h3></div>
          <div class="card__body"><div class="timeline">
            ${r.updates.map((u) => `<div class="tl"><b>${u.note}</b><div class="date">${u.date} · ${u.by}</div></div>`).join('')}
          </div></div></div>

        <div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-handshake"></i> Liên kết chuỗi</h3></div>
          <div class="card__body"><div class="info-list">
            <div class="item"><span>HTX quản lý</span><b>${r.htxName}</b></div>
            <div class="item"><span>DN thu mua</span><b>${r.companyName}</b></div>
          </div>
          <div style="display:flex;gap:10px;margin-top:12px">
            <a class="btn btn--primary btn--sm" href="traceability.html"><i class="fa-solid fa-qrcode"></i> Truy xuất</a>
            <button class="btn btn--ghost btn--sm" onclick="window.print()"><i class="fa-solid fa-print"></i> In hồ sơ</button>
          </div></div></div>
      </div>
    </div>`;

  TG.reveal();

  // yield chart
  const T = TG.chartTheme();
  new Chart('yieldChart', {
    type: 'bar',
    data: { labels: r.yieldHistory.map((y) => y.year), datasets: [{ data: r.yieldHistory.map((y) => y.value), backgroundColor: T.green, borderRadius: 6, maxBarThickness: 40 }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: T.grid } } } },
  });

  // map
  const map = L.map('profileMap', { zoomControl: false, attributionControl: false }).setView(r.center, 13);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(map);
  const poly = L.polygon(r.polygon, { color: '#16a34a', fillColor: '#22c55e', fillOpacity: .5, weight: 2 }).addTo(map);
  map.fitBounds(poly.getBounds(), { padding: [30, 30] });

  // compare slider
  const cmp = document.getElementById('cmp'), after = cmp.querySelector('.after'), handle = document.getElementById('cmpH');
  let drag = false;
  const move = (x) => { const rect = cmp.getBoundingClientRect(); let p = ((x - rect.left) / rect.width) * 100; p = Math.max(2, Math.min(98, p)); after.style.clipPath = `inset(0 0 0 ${p}%)`; handle.style.left = p + '%'; };
  handle.addEventListener('mousedown', () => drag = true);
  window.addEventListener('mouseup', () => drag = false);
  window.addEventListener('mousemove', (e) => drag && move(e.clientX));
  cmp.addEventListener('touchmove', (e) => move(e.touches[0].clientX));
  cmp.addEventListener('click', (e) => move(e.clientX));
})();
