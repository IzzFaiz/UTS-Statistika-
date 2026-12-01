/* chart.js (milik sendiri) - histogram & boxplot memakai pustaka Chart.js */
// Format tampilan dan penghubung
const Grafik = (() => {
  let hist = null, box = null;
  const fmt = x => Number(x.toFixed(2)).toLocaleString('id-ID');
  const warna = { teks: '#657087', grid: '#e3e8f0', ungu: '#3157c8', merah: '#b42318' };

  function hapus() { [hist, box].forEach(c => c && c.destroy()); hist = box = null; }

  function histogram(canvas, h) {
    const s = h.urut, n = s.length;
    // histogram dan boxplot
    const k = h.min === h.max ? 1 : Math.max(1, Math.ceil(1 + 3.322 * Math.log10(n))); // aturan Sturges
    const lebar = (h.max - h.min) / k || 1;
    const frek = new Array(k).fill(0), label = [];
    s.forEach(v => frek[Math.min(k - 1, Math.floor((v - h.min) / lebar))]++);
    for (let i = 0; i < k; i++) label.push(k === 1 ? fmt(h.min) : `${fmt(h.min + i * lebar)}–${fmt(h.min + (i + 1) * lebar)}`);
    if (hist) hist.destroy();
    hist = new Chart(canvas, {
      type: 'bar',
      data: { labels: label, datasets: [{ label: 'Frekuensi', data: frek, backgroundColor: warna.ungu, categoryPercentage: 1, barPercentage: 0.98 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: 'Rentang nilai', color: warna.teks }, ticks: { color: warna.teks }, grid: { color: warna.grid } },
          y: { beginAtZero: true, title: { display: true, text: 'Frekuensi', color: warna.teks }, ticks: { color: warna.teks, precision: 0 }, grid: { color: warna.grid } } } }
    });
  }

  function boxplot(canvas, h) {
    const normal = h.urut.filter(v => v >= h.batasBawah && v <= h.batasAtas);
    const wMin = normal[0], wMax = normal[normal.length - 1];
    const pad = (h.max - h.min) * 0.1 || 1;
    // Plugin: menggambar kotak, median, dan whisker di atas chart scatter
    const plugin = { id: 'kotak', afterDatasetsDraw(c) {
      const { ctx, scales: { x, y } } = c, yc = y.getPixelForValue(1), t = 32;
      const px = v => x.getPixelForValue(v);
      ctx.save(); ctx.strokeStyle = warna.ungu; ctx.fillStyle = 'rgba(49,87,200,.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px(wMin), yc); ctx.lineTo(px(h.q1), yc); ctx.moveTo(px(h.q3), yc); ctx.lineTo(px(wMax), yc);
      [wMin, wMax].forEach(v => { ctx.moveTo(px(v), yc - t / 2); ctx.lineTo(px(v), yc + t / 2); });
      ctx.stroke();
      ctx.fillRect(px(h.q1), yc - t, px(h.q3) - px(h.q1), t * 2); ctx.strokeRect(px(h.q1), yc - t, px(h.q3) - px(h.q1), t * 2);
      ctx.strokeStyle = '#172033'; ctx.beginPath(); ctx.moveTo(px(h.median), yc - t); ctx.lineTo(px(h.median), yc + t); ctx.stroke();
      ctx.restore();
    } };
    if (box) box.destroy();
    box = new Chart(canvas, {
      type: 'scatter',
      data: { datasets: [{ label: 'Outlier', data: h.outlier.map(v => ({ x: v, y: 1 })), backgroundColor: warna.merah, pointRadius: 6 }] },
      options: { maintainAspectRatio: false,
        plugins: { legend: { labels: { color: warna.teks } },
          tooltip: { callbacks: { label: c => 'Outlier: ' + fmt(c.parsed.x) } } },
        scales: {
          x: { min: h.min - pad, max: h.max + pad, title: { display: true, text: 'Nilai', color: warna.teks }, ticks: { color: warna.teks }, grid: { color: warna.grid } },
          y: { min: 0, max: 2, display: false } } },
      plugins: [plugin]
    });
  }
  return { histogram, boxplot, hapus, fmt };
})();
