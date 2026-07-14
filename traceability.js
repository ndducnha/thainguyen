/* Traceability — QR grid + product journey modal */
(async function () {
  const trace = await TG.api('traceability');
  const q = document.getElementById('q'), cnt = document.getElementById('cnt'), grid = document.getElementById('grid');

  function render() {
    const s = q.value.trim().toLowerCase();
    const rows = trace.filter((t) => !s || t.product.toLowerCase().includes(s) || t.code.toLowerCase().includes(s) || t.regionName.toLowerCase().includes(s));
    cnt.textContent = rows.length;
    grid.innerHTML = rows.map((t) => `
      <div class="qr-card" data-id="${t.id}">
        <img src="${TG.h.qr(t.code, 150)}" alt="QR">
        <b>${t.product}</b>
        <span>${t.weight} · ${t.district}</span>
        <div style="margin-top:8px">${t.certs.map((c) => `<span class="chip" style="margin:1px;font-size:10px">${c}</span>`).join('') || '<span class="chip gray" style="font-size:10px">Đang chứng nhận</span>'}</div>
      </div>`).join('');
  }
  render();
  q.addEventListener('input', render);

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.qr-card'); if (!card) return;
    const t = trace.find((x) => x.id === card.dataset.id);
    openModal(t);
  });

  function openModal(t) {
    document.getElementById('modalBody').innerHTML = `
      <div style="text-align:center;margin-bottom:16px">
        <img src="${TG.h.qr(t.code, 130)}" style="width:110px;height:110px;margin:0 auto 10px">
        <h2 style="font-size:20px">${t.product}</h2>
        <div class="mono cell-muted" style="font-size:12px">${t.code}</div>
        <div style="margin-top:8px">${t.certs.map((c) => `<span class="chip amber" style="margin:2px">${c}</span>`).join('')}</div>
      </div>
      <div class="info-list" style="grid-template-columns:1fr 1fr;margin-bottom:16px">
        <div class="item"><span>Vùng chè</span><b>${t.regionName}</b></div>
        <div class="item"><span>Xuất xứ</span><b>${t.district}, Thái Nguyên</b></div>
        <div class="item"><span>Giống chè</span><b>${t.variety}</b></div>
        <div class="item"><span>Ngày thu hoạch</span><b>${t.harvestDate}</b></div>
        <div class="item"><span>HTX</span><b>${t.htxName}</b></div>
        <div class="item"><span>Cơ sở chế biến</span><b>${t.processorName}</b></div>
      </div>
      <h4 style="margin-bottom:12px;font-size:14px"><i class="fa-solid fa-route" style="color:var(--green-600)"></i> Hành trình sản phẩm</h4>
      <div class="timeline">
        ${t.journey.map((j) => `<div class="tl"><b>${j.step}</b><div class="date">${j.date} · ${j.place}</div><p><i class="fa-solid fa-${j.icon}" style="color:var(--green-600)"></i> ${j.actor}</p></div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <a class="btn btn--primary btn--sm" style="flex:1;justify-content:center" href="trace-public.html?code=${t.code}"><i class="fa-solid fa-mobile-screen"></i> Trang truy xuất công khai</a>
        <a class="btn btn--ghost btn--sm" style="flex:1;justify-content:center" href="genealogy.html?product=${t.productId}"><i class="fa-solid fa-sitemap"></i> Truy xuất chuỗi</a>
      </div>`;
    document.getElementById('modal').classList.add('open');
  }
})();
