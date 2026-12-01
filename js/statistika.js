/* statistika.js - seluruh rumus statistik deskriptif (tanpa DOM) */
/* total dan mean */
const Statistika = (() => {
  const urutkan = a => [...a].sort((x, y) => x - y);
  const jumlah  = a => a.reduce((s, v) => s + v, 0);
  const rata    = a => jumlah(a) / a.length;

  // Median dari array yang SUDAH terurut
  // Median dan modus
  function medianUrut(s) {
    const n = s.length, m = Math.floor(n / 2);
    return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  // Modus: semua nilai dengan frekuensi tertinggi; kosong bila semua frekuensi = 1
  function modus(a) {
    const f = new Map();
    a.forEach(v => f.set(v, (f.get(v) || 0) + 1));
    let maks = 0;
    f.forEach(c => { if (c > maks) maks = c; });
    if (maks === 1) return { nilai: [], frek: 1 };
    const nilai = [...f].filter(([, c]) => c === maks).map(([v]) => v).sort((x, y) => x - y);
    return { nilai, frek: maks };
  }

  // Kuartil: median separuh bawah & separuh atas (median dibuang bila n ganjil)
  // Kuartil dan outlier
  function kuartil(s) {
    const n = s.length;
    if (n === 1) return { q1: s[0], q3: s[0] };
    const h = Math.floor(n / 2);
    return { q1: medianUrut(s.slice(0, h)), q3: medianUrut(s.slice(n % 2 ? h + 1 : h)) };
  }

  // Varians: tipe 'populasi' (÷n) atau 'sampel' (÷n-1). null bila sampel dengan n<2
  // Varians dan SD
  function varians(a, tipe) {
    const n = a.length;
    if (tipe === 'sampel' && n < 2) return null;
    const m = rata(a);
    return a.reduce((s, v) => s + (v - m) ** 2, 0) / (tipe === 'sampel' ? n - 1 : n);
  }

  // Fungsi utama: mengembalikan semua 14 ukuran
  function hitung(data, tipe) {
    const s = urutkan(data), n = s.length;
    const { q1, q3 } = kuartil(s);
    const iqr = q3 - q1, batasBawah = q1 - 1.5 * iqr, batasAtas = q3 + 1.5 * iqr;
    const v = varians(data, tipe);
    return {
      urut: s, n, total: jumlah(s), mean: rata(s), median: medianUrut(s), modus: modus(s),
      min: s[0], max: s[n - 1], range: s[n - 1] - s[0],
      varians: v, sd: v === null ? null : Math.sqrt(v),
      q1, q3, iqr, batasBawah, batasAtas,
      outlier: s.filter(x => x < batasBawah || x > batasAtas), tipe
    };
  }
  return { hitung };
})();
if (typeof module !== 'undefined') module.exports = Statistika; // untuk pengujian di Node
