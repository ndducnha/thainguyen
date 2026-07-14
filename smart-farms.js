/* Smart farms IoT dashboard + drought simulation */
(async function () {
  TG.applyChartDefaults();
  const H = TG.h, T = TG.chartTheme();
  const [farms, sensors] = await Promise.all([TG.api('smart_farms'), TG.api('sensors')]);
  let farmIdx = 0, range = '24', chart, map, sensorLayer;
  const ICON = { soil_moisture: 'droplet', soil_ph: 'flask', air_temp: 'temperature-half', air_humidity: 'water', rainfall: 'cloud-rain', light: 'sun' };

  document.getElementById('farmSel').innerHTML = farms.map((f, i) => `<option value="${i}">${f.name}</option>`).join('');
  document.getElementById('farmSel').addEventListener('change', (e) => { farmIdx = +e.target.value; render(); });

  function farmSensors() { return farms[farmIdx].sensors.map((id) => sensors.find((s) => s.id === id)).filter(Boolean); }

  function render() {
    const fs = farmSensors();
    document.getElementById('gauges').innerHTML = fs.map((s) => `<div class="gauge ${s.status === 'Vượt ngưỡng' ? 'warn' : ''}"><div class="ic"><i class="fa-solid fa-${ICON[s.type] || 'gauge'}"></i></div><div class="val">${s.value}<span style="font-size:14px">${s.unit}</span></div><div class="lbl">${s.label}</div><div class="st">${s.status === 'Vượt ngưỡng' ? '<span class="chip red">Vượt ngưỡng</span>' : '<span class="chip">Bình thường</span>'}</div><div class="cell-muted" style="font-size:10px;margin-top:4px">Tối ưu: ${s.optLow}–${s.optHigh}${s.unit}</div></div>`).join('');
    drawChart();
    // device table
    document.getElementById('devTbl').innerHTML = '<thead><tr><th>Mã</th><th>Cảm biến</th><th>Kết nối</th><th>Pin</th><th>Cập nhật</th></tr></thead><tbody>' +
      fs.map((s) => `<tr><td class="mono">${s.id}</td><td>${s.label}</td><td>${s.online ? '<span class="chip">Online</span>' : '<span class="chip red">Mất kết nối</span>'}</td><td><div style="display:flex;align-items:center;gap:6px"><div class="bar" style="width:50px"><i style="width:${s.battery}%;background:${s.battery < 25 ? 'var(--red)' : 'var(--grad)'}"></i></div>${s.battery}%</div></td><td class="cell-muted">${s.lastUpdate}</td></tr>`).join('') + '</tbody>';
    document.getElementById('maint').innerHTML = farms[farmIdx].maintenance.map((m) => `<div class="tl"><b>${m.item}</b><div class="date">${m.date} · ${m.by}</div></div>`).join('');
    // map
    if (!map) { map = L.map('farmMap', { zoomControl: false, attributionControl: false }).setView(farms[farmIdx].center, 15); L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}').addTo(map); sensorLayer = L.layerGroup().addTo(map); }
    map.setView(farms[farmIdx].center, 15);
    sensorLayer.clearLayers();
    fs.forEach((s) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: `<div class="marker-pin" style="background:${s.status === 'Vượt ngưỡng' ? '#f59e0b' : '#16a34a'}"><i class="fa-solid fa-${ICON[s.type]}"></i></div>`, iconSize: [26, 26], iconAnchor: [13, 26] }) }).addTo(sensorLayer).bindTooltip(`${s.label}: ${s.value}${s.unit}`));
    L.marker(farms[farmIdx].center, { icon: L.divIcon({ className: '', html: `<div class="marker-pin" style="background:#0ea5a4"><i class="fa-solid fa-video"></i></div>`, iconSize: [26, 26], iconAnchor: [13, 26] }) }).addTo(sensorLayer).bindPopup(`<img src="${farms[farmIdx].camera}" style="width:220px;border-radius:8px">`);
  }

  function drawChart() {
    const fs = farmSensors();
    document.getElementById('chartTitle').textContent = range === '24' ? 'Biểu đồ 24 giờ' : 'Biểu đồ 7 ngày';
    document.getElementById('b24').className = 'btn btn--' + (range === '24' ? 'primary' : 'ghost') + ' btn--sm';
    document.getElementById('b7').className = 'btn btn--' + (range === '7' ? 'primary' : 'ghost') + ' btn--sm';
    const labels = range === '24' ? Array.from({ length: 24 }, (_, i) => i + 'h') : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const ds = fs.slice(0, 4).map((s, i) => ({ label: s.label, data: range === '24' ? s.series24 : s.series7, borderColor: T.palette[i], backgroundColor: 'transparent', tension: .4, pointRadius: 0, borderWidth: 2 }));
    if (chart) chart.destroy();
    chart = new Chart('chIoT', { type: 'line', data: { labels, datasets: ds }, options: { plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { grid: { color: T.grid } } } } });
  }
  window.setRange = (r) => { range = r; drawChart(); };

  window.simulateDrought = function () {
    // find soil moisture sensor of farm 0 (Tân Cương seeded low)
    document.getElementById('farmSel').value = '0'; farmIdx = 0;
    const sm = sensors.find((s) => s.farmIndex === 0 && s.type === 'soil_moisture');
    let v = sm.value; const target = 22;
    document.getElementById('banner').innerHTML = `<div class="card" id="droughtCard" style="border-left:4px solid var(--red);margin-bottom:16px"><div class="card__body"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><i class="fa-solid fa-droplet-slash" style="font-size:26px;color:var(--red)"></i><div style="flex:1;min-width:220px"><b>Kịch bản 2 — Cảnh báo vùng chè thiếu nước</b><div id="droughtStep" class="cell-muted" style="font-size:13px">Đang mô phỏng độ ẩm đất giảm…</div></div><div id="droughtActions"></div></div></div></div>`;
    render();
    const iv = setInterval(() => {
      v -= 4; if (v <= target) { v = target; clearInterval(iv); step2(); }
      sm.value = v; sm.status = 'Vượt ngưỡng';
      document.getElementById('droughtStep').innerHTML = `Cảm biến <b class="mono">${sm.id}</b> báo độ ẩm đất: <b style="color:var(--red)">${v}%</b> (ngưỡng tối ưu ${sm.optLow}–${sm.optHigh}%)`;
      render();
    }, 250);
    function step2() {
      document.getElementById('droughtStep').innerHTML = `⚠️ <b>Cảnh báo hạn</b> tại Tân Cương Smart Tea Farm. <b>AI đề xuất:</b> tưới 25 m³/ha trong 2 giờ tới.`;
      document.getElementById('droughtActions').innerHTML = `<button class="btn btn--primary btn--sm" id="createTask"><i class="fa-solid fa-list-check"></i> Cán bộ tạo nhiệm vụ</button>`;
      TG.toast('🤖 AI đề xuất tưới bổ sung cho Tân Cương Smart Tea Farm', 'robot');
      document.getElementById('createTask').onclick = () => {
        document.getElementById('droughtStep').innerHTML = `Đã tạo nhiệm vụ tưới <b class="mono">TN-TASK-0031</b>, phân công HTX Tân Cương Hoàng Bình xử lý.`;
        document.getElementById('droughtActions').innerHTML = `<button class="btn btn--primary btn--sm" id="confirmWater"><i class="fa-solid fa-check"></i> HTX xác nhận đã tưới</button>`;
        document.getElementById('createTask').remove?.();
        document.getElementById('confirmWater').onclick = () => {
          let restore = setInterval(() => { v += 5; if (v >= 58) { v = 58; clearInterval(restore); finish(); } sm.value = v; sm.status = v >= sm.optLow ? 'Bình thường' : 'Vượt ngưỡng'; document.getElementById('droughtStep').innerHTML = `HTX đã tưới — độ ẩm đất phục hồi: <b style="color:var(--green-600)">${v}%</b>`; render(); }, 200);
        };
      };
    }
    function finish() {
      document.getElementById('droughtCard').style.borderLeftColor = 'var(--green-500)';
      document.getElementById('droughtStep').innerHTML = `✅ Chỉ số trở về bình thường (58%). <b>Cảnh báo đã được đóng.</b> Toàn bộ quy trình được ghi nhật ký & truy vết.`;
      document.getElementById('droughtActions').innerHTML = `<span class="chip"><i class="fa-solid fa-circle-check"></i> Hoàn tất</span>`;
      TG.toast('✅ Cảnh báo hạn đã được xử lý & đóng', 'circle-check');
    }
  };

  render();
  if (H.param('demo') === 'drought') setTimeout(window.simulateDrought, 500);
})();
