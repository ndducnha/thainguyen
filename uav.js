/* UAV imagery library + compare slider */
(async function () {
  const uav = await TG.api('uav');
  document.getElementById('miniStats').innerHTML = [
    { i: 'helicopter', v: uav.length, l: 'Chuyến bay UAV' },
    { i: 'image', v: uav.reduce((s, u) => s + u.images, 0), l: 'Tổng ảnh chụp' },
    { i: 'chart-area', v: uav.reduce((s, u) => s + u.areaCovered, 0).toFixed(0), l: 'Diện tích phủ (ha)' },
    { i: 'seedling', v: (uav.reduce((s, u) => s + u.ndvi, 0) / uav.length).toFixed(2), l: 'NDVI trung bình' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.i}"></i></div><div class="stat__value">${TG.h.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  const sel = document.getElementById('flightSel');
  sel.innerHTML = uav.map((u) => `<option value="${u.id}">${u.regionName} · ${u.date}</option>`).join('');
  const imgB = document.getElementById('imgB'), imgA = document.getElementById('imgA'), info = document.getElementById('flightInfo');
  function load(u) {
    imgB.src = u.before; imgA.src = u.after;
    info.innerHTML = [
      ['Vùng chè', u.regionName], ['Huyện', u.district], ['Ngày bay', u.date], ['Thiết bị', u.drone],
      ['Độ cao bay', u.altitude + ' m'], ['GSD', u.gsd + ' cm/px'], ['Diện tích', u.areaCovered + ' ha'], ['Số ảnh', TG.h.n(u.images)], ['NDVI', u.ndvi],
    ].map((i) => `<div class="item"><span>${i[0]}</span><b>${i[1]}</b></div>`).join('');
  }
  load(uav[0]);
  sel.addEventListener('change', () => load(uav.find((u) => u.id === sel.value)));

  document.getElementById('cnt').textContent = uav.length + ' chuyến bay';
  document.getElementById('grid').innerHTML = uav.map((u, i) => `
    <div class="card reveal in" style="padding:0;cursor:pointer" onclick="document.getElementById('flightSel').value='${u.id}';document.getElementById('flightSel').dispatchEvent(new Event('change'));window.scrollTo({top:0,behavior:'smooth'})">
      <div style="height:150px;background:url('${u.after}') center/cover;position:relative">
        <span class="chip" style="position:absolute;top:8px;left:8px;background:rgba(6,20,14,.7);color:#fff;border:none">NDVI ${u.ndvi}</span>
      </div>
      <div style="padding:12px 14px">
        <b style="font-size:13.5px">${u.regionName}</b>
        <div class="cell-muted" style="font-size:12px"><i class="fa-solid fa-helicopter"></i> ${u.drone} · ${u.date}</div>
      </div>
    </div>`).join('');

  // slider
  const cmp = document.getElementById('cmp'), after = document.getElementById('imgA'), handle = document.getElementById('cmpH');
  let drag = false;
  const move = (x) => { const r = cmp.getBoundingClientRect(); let p = Math.max(2, Math.min(98, ((x - r.left) / r.width) * 100)); after.style.clipPath = `inset(0 0 0 ${p}%)`; handle.style.left = p + '%'; };
  handle.addEventListener('mousedown', () => drag = true);
  window.addEventListener('mouseup', () => drag = false);
  window.addEventListener('mousemove', (e) => drag && move(e.clientX));
  cmp.addEventListener('touchmove', (e) => move(e.touches[0].clientX));
  cmp.addEventListener('click', (e) => move(e.clientX));
})();
