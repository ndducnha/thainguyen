/* Farmers registry */
(async function () {
  const farmers = await TG.api('farmers');
  const districts = [...new Set(farmers.map((f) => f.district))].sort();
  document.getElementById('fDistrict').innerHTML += districts.map((d) => `<option>${d}</option>`).join('');

  const totalArea = farmers.reduce((s, f) => s + f.area, 0);
  document.getElementById('miniStats').innerHTML = [
    { i: 'users', v: farmers.length, l: 'Tổng số hộ' },
    { i: 'chart-area', v: totalArea.toFixed(0), l: 'Diện tích canh tác (ha)' },
    { i: 'circle-check', v: farmers.filter((f) => f.vietgap).length, l: 'Hộ đạt VietGAP' },
    { i: 'leaf', v: farmers.filter((f) => f.organic).length, l: 'Hộ canh tác hữu cơ' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.i}"></i></div><div class="stat__value">${TG.h.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  const q = document.getElementById('q'), fd = document.getElementById('fDistrict'), sort = document.getElementById('sort'), cnt = document.getElementById('cnt'), tbl = document.getElementById('tbl');
  function render() {
    const s = q.value.trim().toLowerCase();
    let rows = farmers.filter((f) => (!s || f.name.toLowerCase().includes(s) || f.id.toLowerCase().includes(s) || f.phone.includes(s)) && (!fd.value || f.district === fd.value));
    const so = sort.value;
    rows.sort((a, b) => so === 'name' ? a.name.localeCompare(b.name) : so === 'joined' ? b.joined - a.joined : b.area - a.area);
    cnt.textContent = rows.length;
    tbl.innerHTML = '<thead><tr><th>Mã hộ</th><th>Họ tên</th><th>Địa chỉ</th><th>SĐT</th><th>Diện tích</th><th>Số vùng</th><th>Giống chè</th><th>HTX</th><th>QR</th></tr></thead><tbody>' +
      rows.slice(0, 200).map((f) => `<tr>
        <td class="mono">${f.id}</td>
        <td class="cell-strong">${f.name}</td>
        <td class="cell-muted">${f.address}</td>
        <td>${f.phone}</td>
        <td><b>${f.area}</b> ha</td>
        <td><span class="chip gray">${f.regionCount}</span></td>
        <td>${f.variety}</td>
        <td class="cell-muted" style="font-size:12px">${f.htxName}</td>
        <td><img src="${TG.h.qr(f.id, 60)}" style="width:34px;height:34px" title="QR ${f.id}"></td></tr>`).join('') + '</tbody>' +
      (rows.length > 200 ? `<tfoot><tr><td colspan="9" class="cell-muted" style="text-align:center;padding:12px">Hiển thị 200/${rows.length} kết quả</td></tr></tfoot>` : '');
  }
  [q, fd, sort].forEach((e) => e.addEventListener('input', render));
  render();
})();
