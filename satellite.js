/* Satellite viewer with layer switching (simulated) */
(async function () {
  const scenes = await TG.api('satellite');
  let current = scenes[0], layer = 'truecolor';
  const labels = { truecolor: 'True Color', ndvi: 'NDVI (chỉ số thực vật)', landcover: 'Land Cover (lớp phủ)' };
  // NDVI/landcover are simulated with a CSS filter over the base image
  const filters = { truecolor: 'none', ndvi: 'saturate(1.3) hue-rotate(55deg) contrast(1.15) brightness(.95)', landcover: 'saturate(1.6) hue-rotate(-25deg) contrast(1.25)' };
  const legends = {
    truecolor: [['#2e7d32', 'Rừng / chè'], ['#a1887f', 'Đất trống'], ['#64b5f6', 'Mặt nước']],
    ndvi: [['#14532d', 'Sinh khối cao'], ['#65a30d', 'Trung bình'], ['#eab308', 'Thấp'], ['#f97316', 'Đất trống']],
    landcover: [['#16a34a', 'Cây chè'], ['#a3e635', 'Cây trồng khác'], ['#f59e0b', 'Khu dân cư'], ['#3b82f6', 'Sông hồ']],
  };

  document.getElementById('sceneList').innerHTML = scenes.map((s) => `
    <div class="api-list"><div class="ep ${s.id === current.id ? 'active' : ''}" data-id="${s.id}">
      <i class="fa-solid fa-satellite" style="color:var(--green-600)"></i>
      <div style="min-width:0"><b style="font-size:13px">${s.district}</b><div class="cell-muted" style="font-size:11px">${s.source} · mây ${s.cloud}%</div></div>
    </div></div>`).join('');

  function draw() {
    const img = document.getElementById('satImg');
    img.src = current.layers[layer];
    img.style.filter = filters[layer];
    document.getElementById('layerTag').textContent = labels[layer];
    document.getElementById('sceneTitle').textContent = 'Huyện ' + current.district;
    document.getElementById('sceneMeta').textContent = `${current.source} · ${current.date} · NDVI ${current.ndviMean} · mây ${current.cloud}%`;
    document.getElementById('satLegend').innerHTML = `<h4>Chú giải · ${labels[layer]}</h4>` + legends[layer].map(([c, l]) => `<div class="row"><span class="dot" style="background:${c}"></span>${l}</div>`).join('');
    document.querySelectorAll('#sceneList .ep').forEach((e) => e.classList.toggle('active', e.dataset.id === current.id));
  }
  draw();

  document.querySelectorAll('input[name=ly]').forEach((r) => r.addEventListener('change', (e) => { layer = e.target.value; draw(); }));
  document.getElementById('op').addEventListener('input', (e) => document.getElementById('satImg').style.opacity = e.target.value / 100);
  document.getElementById('sceneList').addEventListener('click', (e) => { const ep = e.target.closest('.ep'); if (ep) { current = scenes.find((s) => s.id === ep.dataset.id); draw(); } });
})();
