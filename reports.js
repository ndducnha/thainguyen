/* Reports catalog + previews from stats */
(async function () {
  const H = TG.h;
  const stats = await TG.api('stats');
  document.getElementById('rDistrict').innerHTML += stats.byDistrict.map((d) => `<option>${d.district}</option>`).join('');

  const REPORTS = [
    { id: 'summary', t: 'Tổng hợp ngành chè', ic: 'chart-pie' },
    { id: 'area', t: 'Diện tích & vùng trồng', ic: 'draw-polygon' },
    { id: 'code', t: 'Mã số vùng trồng', ic: 'barcode' },
    { id: 'yield', t: 'Sản lượng & năng suất', ic: 'weight-hanging' },
    { id: 'cert', t: 'VietGAP, hữu cơ & OCOP', ic: 'award' },
    { id: 'kpi', t: 'Chỉ tiêu chuyển đổi số', ic: 'gauge-high' },
  ];
  document.getElementById('repList').innerHTML = REPORTS.map((r, i) => `<div class="ep ${i === 0 ? 'active' : ''}" data-id="${r.id}"><i class="fa-solid fa-${r.ic}" style="color:var(--green-600)"></i> <code style="font-family:inherit;font-size:13px">${r.t}</code></div>`).join('');

  const head = (title, sub) => `<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px"><div><div class="cell-muted" style="font-size:12px">SỞ NÔNG NGHIỆP &amp; MÔI TRƯỜNG TỈNH THÁI NGUYÊN</div><h2 style="border:none;padding:0">${title}</h2><p style="color:var(--text-2)">${sub}</p></div><div class="sidebar__logo" style="width:52px;height:52px;font-size:24px"><i class="fa-solid fa-leaf"></i></div></div>`;
  const tbl = (cols, rows) => `<div class="table-wrap"><table class="data"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i === 0 ? 'cell-strong' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const sign = () => `<p style="margin-top:26px;text-align:right;color:var(--text-2)"><i>Thái Nguyên, ngày 13 tháng 07 năm 2026</i><br><b>KT. GIÁM ĐỐC SỞ</b></p>`;

  const VIEWS = {
    summary: () => head('BÁO CÁO TỔNG HỢP NGÀNH CHÈ NĂM 2026', 'Nguồn: Thái Nguyên TeaGIS · dữ liệu mô phỏng') +
      tbl(['Chỉ tiêu', 'Giá trị'], [['Tổng diện tích chè', H.n(stats.totalArea) + ' ha'], ['Số vùng trồng', H.n(stats.totalRegions)], ['Vùng có mã số', H.n(stats.codedRegions)], ['Hộ sản xuất', H.n(stats.totalFarmers)], ['Hợp tác xã', H.n(stats.totalHTX)], ['Doanh nghiệp', H.n(stats.totalCompanies)], ['Cơ sở chế biến', H.n(stats.totalProcessors)], ['Sản lượng búp tươi', H.n(stats.freshYield) + ' tấn'], ['Sản lượng chế biến', H.n(stats.processedYield) + ' tấn'], ['Giá trị sản xuất', H.n(stats.productionValue) + ' tỷ đồng'], ['Sản phẩm OCOP', H.n(stats.ocopProducts)]]) + sign(),
    area: () => head('BÁO CÁO DIỆN TÍCH & VÙNG TRỒNG', 'Phân bổ theo địa phương') +
      tbl(['Huyện/TP', 'Diện tích (ha)', 'Số vùng', 'Có mã số'], stats.byDistrict.map((d) => [d.district, H.n(d.area), d.regions, d.coded])) + sign(),
    code: () => head('BÁO CÁO MÃ SỐ VÙNG TRỒNG', 'Tình hình cấp mã số vùng trồng chè') +
      `<div class="grid stats-grid" style="margin:16px 0">${stats.codeStatus.map((c) => `<div class="stat"><div class="stat__value">${H.n(c.v)}</div><div class="stat__label">${c.k}</div></div>`).join('')}</div>` +
      tbl(['Huyện/TP', 'Số vùng', 'Đã có mã', 'Tỷ lệ'], stats.byDistrict.map((d) => [d.district, d.regions, d.coded, Math.round(d.coded / d.regions * 100) + '%'])) + sign(),
    yield: () => head('BÁO CÁO SẢN LƯỢNG & NĂNG SUẤT', 'Sản lượng theo địa phương') +
      tbl(['Huyện/TP', 'Sản lượng (tấn)', 'Diện tích (ha)', 'Năng suất (tấn/ha)'], stats.byDistrict.map((d) => [d.district, H.n(d.yield), H.n(d.area), (d.yield / d.area).toFixed(1)])) + sign(),
    cert: () => head('BÁO CÁO VIETGAP, HỮU CƠ & OCOP', 'Tình hình chứng nhận & sản phẩm OCOP') +
      tbl(['Huyện/TP', 'VietGAP', 'Hữu cơ', 'Có OCOP'], stats.byDistrict.map((d) => [d.district, d.vietgap, d.organic, d.ocop])) +
      `<h3 style="margin:22px 0 10px">Sản phẩm OCOP theo hạng sao</h3>` + tbl(['Hạng', 'Số sản phẩm'], stats.ocopBreakdown.map((o) => [o.star + ' sao', o.count])) + sign(),
    kpi: () => head('BÁO CÁO CHỈ TIÊU CHUYỂN ĐỔI SỐ', 'Mức độ số hóa ngành chè') +
      tbl(['Chỉ tiêu', 'Tỷ lệ đạt'], stats.kpiIndicators.map((k) => [k.k, k.v + '%'])) + sign(),
  };

  function show(id) { document.querySelectorAll('#repList .ep').forEach((e) => e.classList.toggle('active', e.dataset.id === id)); document.getElementById('report').innerHTML = (VIEWS[id] || VIEWS.summary)(); }
  document.getElementById('repList').addEventListener('click', (e) => { const ep = e.target.closest('.ep'); if (ep) show(ep.dataset.id); });
  show('summary');

  if (H.param('demo') === 'leader') {
    document.getElementById('demoBanner').innerHTML = `<div class="card" style="border-left:4px solid var(--green-500);margin-bottom:16px"><div class="card__body" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><i class="fa-solid fa-file-lines" style="font-size:26px;color:var(--green-600)"></i><div style="flex:1"><b>Kịch bản 6 — Báo cáo lãnh đạo</b><div class="cell-muted" style="font-size:13px">Chọn địa bàn & thời gian ở thanh lọc → xem KPI & bản đồ trên Dashboard → hỏi Trợ lý AI để tạo bản tóm tắt → mô phỏng xuất PDF.</div></div><button class="btn btn--primary btn--sm" onclick="TG.toggleAI();setTimeout(()=>TG.aiAsk('Tóm tắt tình hình ngành chè'),500)"><i class="fa-solid fa-robot"></i> AI tóm tắt</button></div></div>`;
  }
})();
