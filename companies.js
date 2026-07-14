/* Companies registry */
(async function () {
  const companies = await TG.api('companies');
  document.getElementById('miniStats').innerHTML = [
    { i: 'building', v: companies.length, l: 'Tổng doanh nghiệp' },
    { i: 'weight-hanging', v: companies.reduce((s, c) => s + c.purchaseVolume, 0), l: 'Sản lượng thu mua (tấn)' },
    { i: 'link', v: companies.reduce((s, c) => s + c.linkedHTX, 0), l: 'Lượt liên kết HTX' },
    { i: 'earth-americas', v: [...new Set(companies.flatMap((c) => c.exportMarkets))].length, l: 'Thị trường xuất khẩu' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.i}"></i></div><div class="stat__value">${TG.h.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  const q = document.getElementById('q'), sort = document.getElementById('sort'), cnt = document.getElementById('cnt'), tbl = document.getElementById('tbl');
  function render() {
    const s = q.value.trim().toLowerCase();
    let rows = companies.filter((c) => !s || c.name.toLowerCase().includes(s) || c.representative.toLowerCase().includes(s));
    const so = sort.value;
    rows.sort((a, b) => so === 'name' ? a.name.localeCompare(b.name) : b[so] - a[so]);
    cnt.textContent = rows.length;
    tbl.innerHTML = '<thead><tr><th>Doanh nghiệp</th><th>Địa chỉ</th><th>Website</th><th>Đại diện</th><th>Thu mua</th><th>HTX LK</th><th>Thị trường</th><th>OCOP</th></tr></thead><tbody>' +
      rows.map((c) => `<tr>
        <td class="cell-strong">${c.name}<div class="cell-muted mono" style="font-size:11px">${c.id}</div></td>
        <td class="cell-muted">${c.address}</td>
        <td><a href="#" style="color:var(--green-600)"><i class="fa-solid fa-globe"></i> ${c.website}</a></td>
        <td>${c.representative}</td>
        <td><b>${TG.h.n(c.purchaseVolume)}</b> tấn</td>
        <td><span class="chip gray">${c.linkedHTX}</span></td>
        <td>${c.exportMarkets.map((m) => `<span class="chip blue" style="margin:1px">${m}</span>`).join('')}</td>
        <td>${TG.h.ocopChip(c.ocop)}</td></tr>`).join('') + '</tbody>';
  }
  [q, sort].forEach((e) => e.addEventListener('input', render));
  render();
})();
