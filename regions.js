/* Tea regions registry — filter / sort / search / generate ID */
(async function () {
  const regions = await TG.api('tea_regions');
  const districts = [...new Set(regions.map((r) => r.district))].sort();
  document.getElementById('fDistrict').innerHTML += districts.map((d) => `<option>${d}</option>`).join('');

  // mini stats
  const totalArea = regions.reduce((s, r) => s + r.area, 0);
  const vg = regions.filter((r) => r.vietgap).length, org = regions.filter((r) => r.organic).length, ocop = regions.filter((r) => r.ocop >= 3).length;
  document.getElementById('miniStats').innerHTML = [
    { i: 'draw-polygon', v: regions.length, l: 'Tổng số vùng' },
    { i: 'chart-area', v: Math.round(totalArea), l: 'Tổng diện tích (ha)' },
    { i: 'circle-check', v: vg, l: 'Đạt VietGAP' },
    { i: 'award', v: ocop, l: 'Có hạng OCOP' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.i}"></i></div><div class="stat__value">${TG.h.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  const els = { q: document.getElementById('q'), d: document.getElementById('fDistrict'), c: document.getElementById('fCert'), s: document.getElementById('sort'), cnt: document.getElementById('cnt'), tbl: document.getElementById('tbl') };
  els.q.value = TG.h.param('q') || '';

  function render() {
    const q = els.q.value.trim().toLowerCase();
    let rows = regions.filter((r) => {
      if (q && !(r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || (r.code || '').toLowerCase().includes(q) || r.owner.toLowerCase().includes(q))) return false;
      if (els.d.value && r.district !== els.d.value) return false;
      if (els.c.value === 'vietgap' && !r.vietgap) return false;
      if (els.c.value === 'organic' && !r.organic) return false;
      if (els.c.value === 'ocop' && r.ocop < 3) return false;
      return true;
    });
    const s = els.s.value;
    rows.sort((a, b) => s === 'name' ? a.name.localeCompare(b.name) : (b[s === 'yield' ? 'annualYield' : s] - a[s === 'yield' ? 'annualYield' : s]));
    els.cnt.textContent = rows.length;
    els.tbl.innerHTML =
      '<thead><tr><th>Mã vùng</th><th>Tên vùng chè</th><th>Huyện</th><th>Giống</th><th>Diện tích</th><th>Sản lượng</th><th>NDVI</th><th>Chứng nhận</th><th></th></tr></thead><tbody>' +
      rows.slice(0, 200).map((r) => `<tr onclick="location.href='region-profile.html?id=${r.id}'" style="cursor:pointer">
        <td class="mono">${r.id}</td>
        <td class="cell-strong">${r.name}<div class="cell-muted" style="font-size:11px">${r.owner}</div></td>
        <td>${r.district}</td>
        <td>${r.variety}</td>
        <td><b>${TG.h.n(r.area, 1)}</b> ha</td>
        <td>${TG.h.n(r.annualYield)} tấn</td>
        <td><span class="chip ${r.ndvi > .65 ? '' : r.ndvi > .5 ? 'amber' : 'red'}">${r.ndvi}</span></td>
        <td>${TG.h.certChips(r)}</td>
        <td><i class="fa-solid fa-chevron-right cell-muted"></i></td></tr>`).join('') + '</tbody>';
    if (rows.length > 200) els.tbl.innerHTML += `<tfoot><tr><td colspan="9" class="cell-muted" style="text-align:center;padding:12px">Hiển thị 200/${rows.length} kết quả đầu tiên</td></tr></tfoot>`;
  }

  [els.q, els.d, els.c, els.s].forEach((e) => e.addEventListener('input', render));
  render();

  // Generate ID demo
  document.getElementById('genId').addEventListener('click', () => {
    const max = Math.max(...regions.map((r) => +r.id.split('-').pop()));
    const next = `TN-TEA-REG-2026-${String(max + 1).padStart(5, '0')}`;
    TG.toast(`Đã cấp mã vùng trồng mới: <b class="mono">${next}</b>`, 'wand-magic-sparkles');
  });
})();
