/* Genealogy — 2-way traceability chain */
(async function () {
  const H = TG.h;
  const [products, batches, materialLots, harvestLots, regions, qc, logs] = await Promise.all([
    TG.api('products'), TG.api('batches'), TG.api('material_lots'), TG.api('harvest_lots'), TG.api('tea_regions'), TG.api('qc_samples'), TG.api('cultivation_logs'),
  ]);
  const find = (arr, id) => arr.find((x) => x.id === id);
  let miniMap;

  function resolve(code) {
    // determine entity type and build product-centric chain
    let product = find(products, code) || products.find((p) => 'TXNG-' + p.id === code);
    let batch = find(batches, code);
    let ml = find(materialLots, code);
    if (!product && batch) product = products.find((p) => p.batchId === batch.id);
    if (!product && ml) { batch = batches.find((b) => b.materialLotIds.includes(ml.id)); product = batch && products.find((p) => p.batchId === batch.id); }
    if (!product) { const hl = find(harvestLots, code); if (hl && hl.materialLotId) { ml = find(materialLots, hl.materialLotId); batch = ml && batches.find((b) => b.materialLotIds.includes(ml.id)); product = batch && products.find((p) => p.batchId === batch.id); } }
    return product;
  }

  function render(code) {
    const product = resolve(code);
    if (!product) { document.getElementById('out').innerHTML = H.empty('Không tìm thấy mã "' + H.esc(code) + '" trong chuỗi dữ liệu'); return; }
    const batch = find(batches, product.batchId);
    const mls = batch ? batch.materialLotIds.map((id) => find(materialLots, id)).filter(Boolean) : [];
    const hls = mls.flatMap((m) => m.harvestLotIds.map((id) => find(harvestLots, id)).filter(Boolean));
    const region = find(regions, product.regionId);
    const qcSample = qc.find((q) => q.batchId === product.batchId);
    const regionLogs = logs.filter((l) => l.regionId === product.regionId).slice(0, 4);

    const node = (lvl, icon, title, sub, id, href) => `<div class="tree-node" ${href ? `onclick="location.href='${href}'"` : ''}><div class="lvl"><i class="fa-solid fa-${icon}"></i> ${lvl}</div><b>${title}</b><div class="cell-muted mono" style="font-size:11px">${id}</div>${sub ? `<div class="cell-muted" style="font-size:12px;margin-top:2px">${sub}</div>` : ''}</div>`;
    const conn = '<div class="tree-connector"><i class="fa-solid fa-arrow-up-long"></i></div>';

    document.getElementById('out').innerHTML = `
      <div class="grid" style="grid-template-columns:1.1fr .9fr;gap:18px;align-items:start">
        <div class="card reveal in"><div class="card__head"><h3><i class="fa-solid fa-arrow-up-wide-short"></i> Truy ngược (Sản phẩm → Vùng trồng)</h3></div>
          <div class="card__body"><div class="tree">
            ${node('Sản phẩm', 'mug-hot', product.name, product.brand + ' · OCOP ' + (product.ocop || '—') + '★', product.id, 'trace-public.html?code=TXNG-' + product.id)}
            ${conn}${node('Lô đóng gói / Mẻ chế biến', 'industry', batch ? batch.product : '—', batch ? batch.processorName + ' · ' + batch.date : '', product.batchId, 'batches.html?id=' + product.batchId)}
            ${conn}${mls.map((m) => node('Lô nguyên liệu', 'boxes-stacked', 'Lô ' + m.qtyIn + ' kg', m.regionName, m.id, 'harvest.html')).join(conn)}
            ${conn}${hls.slice(0, 3).map((h) => node('Lô thu hoạch', 'wheat-awn', h.qty + ' kg · ' + h.quality, h.date.split(' ')[0] + ' · ' + h.harvester, h.id)).join(conn)}
            ${conn}${node('Vùng trồng', 'draw-polygon', region ? region.name : '—', region ? region.district + ' · ' + region.variety : '', product.regionId, 'region-profile.html?id=' + product.regionId)}
            ${conn}${node('Hộ sản xuất', 'user', region ? region.owner : '—', region ? 'HTX: ' + region.htxName : '', region ? region.htxId : '')}
          </div></div>
        </div>
        <div class="grid" style="gap:18px;align-content:start">
          <div class="card reveal in"><div class="card__head"><h3><i class="fa-solid fa-map-location-dot"></i> Vùng nguyên liệu</h3></div><div class="card__body" style="padding:0"><div id="mini" style="height:200px"></div></div></div>
          <div class="card reveal in"><div class="card__head"><h3><i class="fa-solid fa-vial"></i> Kiểm nghiệm</h3></div><div class="card__body">
            ${qcSample ? `<div class="badges" style="margin-bottom:10px">${H.statusChip(qcSample.status)}<span class="chip gray">${qcSample.lab}</span></div><div class="table-wrap"><table class="data"><tbody>${qcSample.results.slice(0, 4).map((r) => `<tr><td class="cell-strong">${r.metric}</td><td>${r.value} ${r.unit}</td><td>${r.pass ? '<span class="chip">Đạt</span>' : '<span class="chip red">Không đạt</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="cell-muted">Chưa có phiếu kiểm nghiệm</div>'}
          </div></div>
          <div class="card reveal in"><div class="card__head"><h3><i class="fa-solid fa-book"></i> Nhật ký canh tác (gần nhất)</h3></div><div class="card__body"><div class="timeline">
            ${regionLogs.map((l) => `<div class="tl"><b>${l.activity}</b><div class="date">${l.datetime} · ${l.performer}</div></div>`).join('') || '<div class="cell-muted">Chưa có nhật ký</div>'}
          </div></div></div>
        </div>
      </div>
      <div class="card reveal in" style="margin-top:18px"><div class="card__head"><h3><i class="fa-solid fa-arrow-down-wide-short"></i> Truy xuôi — Từ vùng trồng ${region ? region.name : ''} tạo ra</h3></div>
        <div class="card__body"><div class="flow">
          <div class="flow-step done"><div class="flow-ic"><i class="fa-solid fa-draw-polygon"></i></div><b>${region ? region.district : ''}</b><span>${hls.length || '—'} lô thu hoạch</span></div>
          <div class="flow-step done"><div class="flow-ic"><i class="fa-solid fa-hand-holding"></i></div><b>Thu hoạch</b><span>${hls.reduce((s, h) => s + h.qty, 0)} kg búp tươi</span></div>
          <div class="flow-step done"><div class="flow-ic"><i class="fa-solid fa-industry"></i></div><b>${mls.length} lô NL</b><span>→ ${batch ? '1 mẻ' : ''}</span></div>
          <div class="flow-step done"><div class="flow-ic"><i class="fa-solid fa-box"></i></div><b>${batch ? batch.qtyOut : '—'} kg</b><span>thành phẩm</span></div>
          <div class="flow-step done"><div class="flow-ic"><i class="fa-solid fa-mug-hot"></i></div><b>${product.name}</b><span>${product.scans} lượt truy xuất</span></div>
        </div></div>
      </div>`;

    // mini map
    if (region) { const el = document.getElementById('mini'); miniMap = L.map(el, { zoomControl: false, attributionControl: false }).setView(region.center, 13); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(miniMap); const p = L.polygon(region.polygon, { color: '#16a34a', fillColor: '#22c55e', fillOpacity: .5, weight: 2 }).addTo(miniMap); miniMap.fitBounds(p.getBounds(), { padding: [20, 20] }); }
  }

  document.getElementById('go').onclick = () => render(document.getElementById('q').value.trim());
  document.getElementById('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') render(e.target.value.trim()); });

  // initial: from params or scenario
  const p = H.param('product') || H.param('code'), b = H.param('batch'), l = H.param('lot');
  const initial = p || b || l || (H.param('demo') ? products[0].id : products[0].id);
  document.getElementById('q').value = (b || l || p) ? (b || l || p) : products[0].id;
  render(document.getElementById('q').value);
})();
