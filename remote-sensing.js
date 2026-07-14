/* Remote sensing hub: UAV + Satellite + NDVI */
(async function () {
  TG.applyChartDefaults();
  const H = TG.h, T = TG.chartTheme();
  const [uav, satellite, ndvi] = await Promise.all([TG.api('uav'), TG.api('satellite'), TG.api('ndvi_monthly')]);

  // ---- UAV pane ----
  const paneUav = document.getElementById('paneUav');
  paneUav.innerHTML = `
    <div class="grid stats-grid" style="margin-bottom:18px">
      <div class="stat"><div class="stat__icon"><i class="fa-solid fa-helicopter"></i></div><div class="stat__value">${uav.length}</div><div class="stat__label">Chuyến bay UAV</div></div>
      <div class="stat"><div class="stat__icon"><i class="fa-solid fa-image"></i></div><div class="stat__value">${H.n(uav.reduce((s, u) => s + u.images, 0))}</div><div class="stat__label">Tổng ảnh</div></div>
      <div class="stat"><div class="stat__icon"><i class="fa-solid fa-chart-area"></i></div><div class="stat__value">${H.n(uav.reduce((s, u) => s + u.areaCovered, 0))}</div><div class="stat__label">Diện tích phủ (ha)</div></div>
      <div class="stat"><div class="stat__icon"><i class="fa-solid fa-seedling"></i></div><div class="stat__value">${H.n(uav.reduce((s, u) => s + u.ndvi, 0) / uav.length, 2)}</div><div class="stat__label">NDVI trung bình</div></div>
    </div>
    <div class="card reveal" style="margin-bottom:18px"><div class="card__head"><h3><i class="fa-solid fa-images"></i> So sánh trước / sau</h3><select class="select" id="fSel">${uav.map(u => `<option value="${u.id}">${u.regionName} · ${u.date}</option>`).join('')}</select></div>
      <div class="card__body"><div class="compare" id="cmp" style="aspect-ratio:16/8"><img class="before" id="iB"><img class="after" id="iA"><div class="handle" id="hd"></div><span class="tag l">Vụ trước</span><span class="tag r">Hiện tại</span></div>
      <div class="kv" id="fInfo" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"></div></div></div>
    <div class="card__head" style="padding:0 4px 12px"><h3>Tất cả chuyến bay</h3></div>
    <div class="gallery" id="fGrid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"></div>`;
  const iB = document.getElementById('iB'), iA = document.getElementById('iA');
  function loadFlight(u) {
    iB.src = u.before; iA.src = u.after;
    document.getElementById('fInfo').innerHTML = [['Vùng', u.regionName], ['Huyện', u.district], ['Ngày bay', u.date], ['Thiết bị', u.drone], ['Độ cao', u.altitude + ' m'], ['GSD', u.gsd + ' cm/px'], ['Độ phân giải', u.resolution], ['Số ảnh', H.n(u.images)], ['Trạng thái', u.status]].map(x => `<div class="item"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
  }
  loadFlight(uav[0]);
  document.getElementById('fSel').onchange = e => loadFlight(uav.find(u => u.id === e.target.value));
  document.getElementById('fGrid').innerHTML = uav.map(u => `<div class="card" style="padding:0;cursor:pointer" onclick="document.getElementById('fSel').value='${u.id}';document.getElementById('fSel').dispatchEvent(new Event('change'));window.scrollTo({top:0,behavior:'smooth'})"><div style="height:140px;background:url('${u.after}') center/cover;position:relative"><span class="chip" style="position:absolute;top:8px;left:8px;background:rgba(6,20,14,.7);color:#fff;border:none">NDVI ${u.ndvi}</span></div><div style="padding:12px"><b style="font-size:13px">${u.regionName}</b><div class="cell-muted" style="font-size:11px">${u.drone} · ${u.date}</div></div></div>`).join('');
  (function slider() { const c = document.getElementById('cmp'), hd = document.getElementById('hd'); let drag = false; const mv = x => { const r = c.getBoundingClientRect(); let p = Math.max(2, Math.min(98, (x - r.left) / r.width * 100)); iA.style.clipPath = `inset(0 0 0 ${p}%)`; hd.style.left = p + '%'; }; hd.onmousedown = () => drag = true; window.addEventListener('mouseup', () => drag = false); window.addEventListener('mousemove', e => drag && mv(e.clientX)); c.addEventListener('click', e => mv(e.clientX)); c.addEventListener('touchmove', e => mv(e.touches[0].clientX)); })();

  // ---- Satellite pane ----
  const paneSat = document.getElementById('paneSat');
  paneSat.innerHTML = `<div class="grid" style="grid-template-columns:300px 1fr">
    <div class="grid" style="gap:18px;align-content:start">
      <div class="card"><div class="card__head"><h3><i class="fa-solid fa-layer-group"></i> Lớp hiển thị</h3></div><div class="card__body">
        <div class="layer-toggle"><span><i class="fa-solid fa-image"></i> True Color</span><label class="switch"><input type="radio" name="sl" value="truecolor" checked><span class="slider"></span></label></div>
        <div class="layer-toggle"><span><i class="fa-solid fa-seedling"></i> NDVI</span><label class="switch"><input type="radio" name="sl" value="ndvi"><span class="slider"></span></label></div>
        <div class="layer-toggle"><span><i class="fa-solid fa-water"></i> NDWI</span><label class="switch"><input type="radio" name="sl" value="ndwi"><span class="slider"></span></label></div>
        <div class="layer-toggle"><span><i class="fa-solid fa-map"></i> Land Cover</span><label class="switch"><input type="radio" name="sl" value="landcover"><span class="slider"></span></label></div>
      </div></div>
      <div class="card"><div class="card__head"><h3>Cảnh theo huyện</h3></div><div class="card__body" style="padding-top:6px;max-height:300px;overflow:auto" id="sList"></div></div>
    </div>
    <div class="card"><div class="card__head"><h3 id="sTitle"></h3><span class="muted" id="sMeta"></span></div><div class="card__body">
      <div style="position:relative;border-radius:14px;overflow:hidden;aspect-ratio:16/10"><img id="sImg" style="width:100%;height:100%;object-fit:cover;transition:.3s"><div style="position:absolute;top:12px;left:12px;background:rgba(6,20,14,.72);color:#fff;padding:6px 12px;border-radius:8px;font-size:12px" id="sTag"></div></div>
    </div></div></div>`;
  let sCur = satellite[0], sLayer = 'truecolor';
  const sFilters = { truecolor: 'none', ndvi: 'saturate(1.3) hue-rotate(55deg) contrast(1.15)', ndwi: 'saturate(1.4) hue-rotate(150deg) contrast(1.1)', landcover: 'saturate(1.6) hue-rotate(-25deg) contrast(1.25)' };
  const sLabels = { truecolor: 'True Color', ndvi: 'NDVI', ndwi: 'NDWI (nước)', landcover: 'Land Cover' };
  document.getElementById('sList').innerHTML = satellite.map(s => `<div class="ep ${s.id === sCur.id ? 'active' : ''}" data-id="${s.id}" style="padding:10px 12px;border-radius:10px;cursor:pointer"><i class="fa-solid fa-satellite" style="color:var(--green-600)"></i> <div style="min-width:0"><b style="font-size:13px">${s.district}</b><div class="cell-muted" style="font-size:11px">${s.source} · mây ${s.cloud}%</div></div></div>`).join('');
  function drawSat() { const img = document.getElementById('sImg'); img.src = sCur.layers[sLayer] || sCur.layers.truecolor; img.style.filter = sFilters[sLayer]; document.getElementById('sTag').textContent = sLabels[sLayer]; document.getElementById('sTitle').textContent = 'Huyện ' + sCur.district; document.getElementById('sMeta').textContent = `${sCur.source} · ${sCur.date} · NDVI ${sCur.ndviMean} · NDWI ${sCur.ndwi} · mây ${sCur.cloud}%`; document.querySelectorAll('#sList .ep').forEach(e => e.classList.toggle('active', e.dataset.id === sCur.id)); }
  paneSat.querySelectorAll('input[name=sl]').forEach(r => r.onchange = e => { sLayer = e.target.value; drawSat(); });
  document.getElementById('sList').onclick = e => { const ep = e.target.closest('.ep'); if (ep) { sCur = satellite.find(s => s.id === ep.dataset.id); drawSat(); } };
  drawSat();

  // ---- NDVI pane ----
  const paneNdvi = document.getElementById('paneNdvi');
  paneNdvi.innerHTML = `<div class="card reveal"><div class="card__head"><h3><i class="fa-solid fa-chart-line"></i> Diễn biến NDVI 12 tháng theo huyện</h3></div><div class="card__body"><canvas id="ndviChart" height="130"></canvas></div></div>`;
  let ndviChart;
  function drawNdvi() {
    if (ndviChart) ndviChart.destroy();
    ndviChart = new Chart('ndviChart', { type: 'line', data: { labels: ndvi[0].series.map(s => 'T' + (+s.month)), datasets: ndvi.slice(0, 8).map((d, i) => ({ label: d.district, data: d.series.map(s => s.ndvi), borderColor: T.palette[i], backgroundColor: 'transparent', tension: .4, pointRadius: 0, borderWidth: 2 })) }, options: { plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { grid: { color: T.grid }, min: 0.2, max: 0.9 } } } });
  }

  // ---- tabs ----
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
    paneUav.style.display = t.dataset.tab === 'uav' ? '' : 'none';
    paneSat.style.display = t.dataset.tab === 'sat' ? '' : 'none';
    paneNdvi.style.display = t.dataset.tab === 'ndvi' ? '' : 'none';
    if (t.dataset.tab === 'ndvi') drawNdvi();
  });
})();
