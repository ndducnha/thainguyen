/* Alerts War Room */
(async function () {
  TG.applyChartDefaults();
  const H = TG.h, T = TG.chartTheme();
  const alerts = await TG.api('alerts');
  const open = alerts.filter((a) => a.status !== 'Đã xử lý');
  const resolved = alerts.filter((a) => a.status === 'Đã xử lý');
  const avgTime = Math.round(resolved.reduce((s, a) => s + (a.resolveTime || 0), 0) / (resolved.length || 1));

  document.getElementById('kpi').innerHTML = [
    { icon: 'triangle-exclamation', v: open.length, l: 'Cảnh báo đang mở', cls: '' },
    { icon: 'fire', v: alerts.filter((a) => a.level === 'Khẩn cấp' || a.level === 'Cao').length, l: 'Mức Cao / Khẩn cấp' },
    { icon: 'circle-check', v: Math.round(resolved.length / alerts.length * 100), l: 'Tỷ lệ đã xử lý (%)' },
    { icon: 'stopwatch', v: avgTime, l: 'Thời gian xử lý TB (giờ)' },
  ].map((s) => `<div class="stat"><div class="stat__icon"><i class="fa-solid fa-${s.icon}"></i></div><div class="stat__value">${H.n(s.v)}</div><div class="stat__label">${s.l}</div></div>`).join('');

  // map
  const map = L.map('alertMap', { zoomControl: true, attributionControl: false }).setView([21.62, 105.82], 9);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(map);
  const colOf = (l) => l === 'Khẩn cấp' ? '#dc2626' : l === 'Cao' ? '#f97316' : l === 'Trung bình' ? '#f59e0b' : l === 'Thấp' ? '#3b82f6' : '#94a3b8';
  alerts.forEach((a) => {
    const m = L.circleMarker(a.center, { radius: a.level === 'Khẩn cấp' ? 11 : a.level === 'Cao' ? 9 : 7, color: '#fff', weight: 1.5, fillColor: colOf(a.level), fillOpacity: .85 }).addTo(map);
    m.bindPopup(`<div class="popup"><div class="popup__body"><h4>${a.type}</h4><div class="cell-muted" style="font-size:12px"><i class="fa-solid fa-location-dot"></i> ${a.subjectName}, ${a.location}</div><div class="popup__badges">${H.levelChip(a.level)}${H.statusChip(a.status)}</div><p style="font-size:12px;color:var(--text-2)">${a.desc}</p><div class="chip gray" style="font-size:11px"><i class="fa-solid fa-lightbulb"></i> ${a.recommendation}</div></div></div>`, { minWidth: 260 });
    if (a.level === 'Khẩn cấp') { const ring = L.circleMarker(a.center, { radius: 11, color: colOf(a.level), weight: 2, fill: false, opacity: .6 }).addTo(map); let r = 11; setInterval(() => { r = r >= 26 ? 11 : r + 1; ring.setRadius(r); ring.setStyle({ opacity: .6 * (1 - (r - 11) / 15) }); }, 60); }
  });

  const byLevel = {}; ['Khẩn cấp', 'Cao', 'Trung bình', 'Thấp', 'Thông tin'].forEach((l) => byLevel[l] = alerts.filter((a) => a.level === l).length);
  new Chart('chLevel', { type: 'bar', data: { labels: Object.keys(byLevel), datasets: [{ data: Object.values(byLevel), backgroundColor: ['#dc2626', '#f97316', '#f59e0b', '#3b82f6', '#94a3b8'], borderRadius: 6, maxBarThickness: 30 }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: T.grid } }, y: { grid: { display: false } } } } });
  const byType = {}; alerts.forEach((a) => byType[a.type] = (byType[a.type] || 0) + 1);
  const topTypes = Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 6);
  new Chart('chType', { type: 'doughnut', data: { labels: topTypes.map((t) => t[0]), datasets: [{ data: topTypes.map((t) => t[1]), backgroundColor: T.palette, borderWidth: 0 }] }, options: { cutout: '58%', plugins: { legend: { position: 'right', labels: { font: { size: 9 } } } } } });

  function renderTable(level) {
    let rows = [...alerts].sort((a, b) => (['Thông tin', 'Thấp', 'Trung bình', 'Cao', 'Khẩn cấp'].indexOf(b.level)) - (['Thông tin', 'Thấp', 'Trung bình', 'Cao', 'Khẩn cấp'].indexOf(a.level)));
    if (level) rows = rows.filter((a) => a.level === level);
    document.getElementById('tbl').innerHTML = '<thead><tr><th>Mã</th><th>Loại</th><th>Đối tượng</th><th>Mức độ</th><th>Thời gian</th><th>Người xử lý</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
      rows.map((a) => `<tr>
        <td class="mono">${a.id}</td>
        <td><span class="cell-strong"><i class="fa-solid fa-${a.icon}" style="color:${colOf(a.level)};width:16px"></i> ${a.type}</span></td>
        <td>${a.subjectName}<div class="cell-muted" style="font-size:11px">${a.location}</div></td>
        <td>${H.levelChip(a.level)}</td>
        <td class="cell-muted">${a.time}</td>
        <td>${a.handler || '<span class="cell-muted">Chưa phân công</span>'}</td>
        <td>${H.statusChip(a.status)}</td>
        <td><button class="btn btn--ghost btn--sm" onclick='showAlert(${JSON.stringify(a).replace(/'/g, "&#39;")})'>Xử lý</button></td></tr>`).join('') + '</tbody>';
  }
  window.showAlert = (a) => {
    TG.modal(a.type + ' · ' + a.id, `<div class="badges" style="margin-bottom:12px">${H.levelChip(a.level)}${H.statusChip(a.status)}</div>
      <div class="kv"><div class="item"><span>Đối tượng</span><b>${a.subjectName}</b></div><div class="item"><span>Vị trí</span><b>${a.location}</b></div>
      <div class="item"><span>Thời gian</span><b>${a.time}</b></div><div class="item"><span>Hạn xử lý</span><b>${a.deadline}</b></div>
      <div class="item"><span>Người xử lý</span><b>${a.handler || 'Chưa phân công'}</b></div><div class="item"><span>Trạng thái</span><b>${a.status}</b></div></div>
      <div class="item"><span>Mô tả</span><b style="font-weight:500">${a.desc}</b></div>
      <div class="chip gray" style="margin:10px 0"><i class="fa-solid fa-lightbulb"></i> Khuyến nghị: ${a.recommendation}</div>
      <div style="display:flex;gap:8px"><button class="btn btn--primary btn--sm" onclick="TG.toast('Đã phân công &amp; tạo nhiệm vụ xử lý cảnh báo ${a.id}','user-plus');document.getElementById('tgModal').classList.remove('open')"><i class="fa-solid fa-user-plus"></i> Phân công xử lý</button>
      <button class="btn btn--ghost btn--sm" onclick="TG.toast('Đã đóng cảnh báo ${a.id}','circle-check');document.getElementById('tgModal').classList.remove('open')"><i class="fa-solid fa-check"></i> Đóng cảnh báo</button></div>`, { icon: a.icon, width: 520 });
  };
  document.getElementById('fLevel').addEventListener('change', (e) => renderTable(e.target.value));
  renderTable('');

  // deep-link ?id
  const id = H.param('id'); if (id) { const a = alerts.find((x) => x.id === id); if (a) { map.setView(a.center, 12); setTimeout(() => window.showAlert(a), 400); } }
})();
