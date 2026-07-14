/* API demo — endpoint browser with syntax-highlighted JSON preview */
(function () {
  const eps = TG.endpoints;
  const meta = {
    '/api/tea-regions': 'draw-polygon', '/api/farmers': 'users', '/api/cooperatives': 'people-group',
    '/api/companies': 'building', '/api/uav': 'helicopter', '/api/satellite': 'satellite',
    '/api/traceability': 'qrcode', '/api/stats': 'chart-pie',
  };
  document.getElementById('epList').innerHTML = Object.keys(eps).map((u, i) => `
    <div class="ep ${i === 0 ? 'active' : ''}" data-url="${u}">
      <span class="method">GET</span><i class="fa-solid fa-${meta[u]}" style="color:var(--green-600)"></i><code>${u}</code>
    </div>`).join('');

  function highlight(obj, limit) {
    let arr = Array.isArray(obj);
    let data = arr ? obj.slice(0, limit) : obj;
    let str = JSON.stringify(data, null, 2);
    str = str.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
      .replace(/"([^"]+)":/g, '<span class="k">"$1"</span>:')
      .replace(/: "([^"]*)"/g, ': <span class="s">"$1"</span>')
      .replace(/: (-?\d+\.?\d*)/g, ': <span class="n">$1</span>')
      .replace(/: (true|false|null)/g, ': <span class="b">$1</span>');
    if (arr && obj.length > limit) str += `\n\n<span class="b">// … ${obj.length - limit} bản ghi khác (tổng ${obj.length})</span>`;
    return str;
  }

  let raw = null;
  async function load(url) {
    document.getElementById('curUrl').textContent = url;
    document.getElementById('status').textContent = '…';
    document.getElementById('json').innerHTML = '<span class="b">// đang tải…</span>';
    const t0 = performance.now();
    const data = await TG.api(eps[url]);
    raw = data;
    const ms = Math.max(3, Math.round(performance.now() - t0));
    document.getElementById('status').textContent = '200 OK';
    document.getElementById('status').className = 'chip';
    const count = Array.isArray(data) ? data.length + ' bản ghi' : Object.keys(data).length + ' khóa';
    document.getElementById('meta').innerHTML = `${count} · ${ms} ms · <b>${(JSON.stringify(data).length / 1024).toFixed(1)} KB</b>`;
    document.getElementById('json').innerHTML = highlight(data, 3);
  }
  load('/api/tea-regions');

  document.getElementById('epList').addEventListener('click', (e) => {
    const ep = e.target.closest('.ep'); if (!ep) return;
    document.querySelectorAll('#epList .ep').forEach((x) => x.classList.remove('active'));
    ep.classList.add('active');
    load(ep.dataset.url);
  });
  document.getElementById('copyBtn').addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(raw, null, 2));
    TG.toast('Đã sao chép JSON vào clipboard', 'copy');
  });
})();
