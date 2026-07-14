/* Cooperatives (HTX) — card grid */
(async function () {
  const htx = await TG.api('cooperatives');
  const districts = [...new Set(htx.map((c) => c.district))].sort();
  document.getElementById('fDistrict').innerHTML += districts.map((d) => `<option>${d}</option>`).join('');

  document.getElementById('miniStats').innerHTML = [
    { i: 'people-group', v: htx.length, l: 'Tổng số HTX' },
    { i: 'users', v: htx.reduce((s, c) => s + c.members, 0), l: 'Tổng thành viên' },
    { i: 'chart-area', v: htx.reduce((s, c) => s + c.manageArea, 0).toFixed(0), l: 'Diện tích quản lý (ha)' },
    { i: 'weight-hanging', v: htx.reduce((s, c) => s + c.yield, 0).toFixed(0), l: 'Tổng sản lượng (tấn)' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.i}"></i></div><div class="stat__value">${TG.h.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  const q = document.getElementById('q'), fd = document.getElementById('fDistrict'), sort = document.getElementById('sort'), cnt = document.getElementById('cnt'), wrap = document.getElementById('cards');
  function render() {
    const s = q.value.trim().toLowerCase();
    let rows = htx.filter((c) => (!s || c.name.toLowerCase().includes(s) || c.representative.toLowerCase().includes(s)) && (!fd.value || c.district === fd.value));
    const so = sort.value;
    rows.sort((a, b) => so === 'name' ? a.name.localeCompare(b.name) : b[so] - a[so]);
    cnt.textContent = rows.length;
    wrap.innerHTML = rows.map((c) => `
      <div class="card reveal in" style="padding:0">
        <div style="display:flex;gap:14px;align-items:center;padding:18px 18px 0">
          <div class="stat__icon" style="margin:0;flex:none"><i class="fa-solid fa-people-group"></i></div>
          <div style="min-width:0"><h3 style="font-size:16px">${c.name}</h3>
            <div class="cell-muted" style="font-size:12.5px"><i class="fa-solid fa-location-dot"></i> ${c.address}</div></div>
        </div>
        <div class="card__body">
          ${c.ocop ? TG.h.ocopChip(c.ocop) : '<span class="chip gray">Thành lập ' + c.founded + '</span>'}
          <div class="info-list" style="grid-template-columns:1fr 1fr;margin-top:12px">
            <div class="item"><span>Thành viên</span><b>${c.members}</b></div>
            <div class="item"><span>Diện tích</span><b>${c.manageArea} ha</b></div>
            <div class="item"><span>Sản lượng</span><b>${TG.h.n(c.yield)} tấn</b></div>
            <div class="item"><span>Đại diện</span><b>${c.representative}</b></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;font-size:12.5px;color:var(--text-2)"><i class="fa-solid fa-phone" style="color:var(--green-600)"></i> ${c.phone}</div>
        </div>
      </div>`).join('');
  }
  [q, fd, sort].forEach((e) => e.addEventListener('input', render));
  render();
})();
