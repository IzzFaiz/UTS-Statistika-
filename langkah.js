/* langkah.js - menyusun langkah pengerjaan 14 ukuran dari hasil Statistika.hitung() (tanpa DOM global, tanpa mengubah rumus) */
const Langkah = (() => {
  const f = x => Grafik.fmt(x);                 // format angka (sama dengan tabel hasil)
  const p = x => x < 0 ? '(' + f(x) + ')' : f(x); // angka negatif diberi kurung dalam operasi
  const MAKS = 10;                              // batas banyaknya angka/baris yang ditampilkan

  // Gabungkan angka dengan pemisah; data panjang diringkas dengan "…"
  const daftar = (a, sep) => a.length > MAKS
    ? a.slice(0, MAKS - 3).map(f).join(sep) + sep + '…' + sep + a.slice(-3).map(f).join(sep)
    : a.map(f).join(sep);

  // Median array terurut beserta penjelasannya
  function medianTeks(s, separuh) {
    const n = s.length, m = Math.floor(n / 2);
    const awal = separuh ? `Separuh ini berisi ${n} data` : `n = ${n}`;
    if (n % 2) return { nilai: s[m], teks: `${awal} (ganjil) → ambil data ke-${m + 1}: ${f(s[m])}` };
    const v = (s[m - 1] + s[m]) / 2;
    return { nilai: v, teks: `${awal} (genap) → rata-rata data ke-${m} dan ke-${m + 1}: (${f(s[m - 1])} + ${f(s[m])}) / 2 = ${f(v)}` };
  }

  // Satu langkah = satu <details> yang bisa dibuka/tutup
  const langkah = (no, judul, rumus, isi, hasil) =>
    `<details class="lk"><summary><span class="lk-no">${no}</span><span class="lk-j">${judul}</span><span class="lk-h">${hasil}</span></summary>` +
    `<div class="lk-isi"><p class="muted">Rumus: ${rumus}</p>${isi}</div></details>`;

  const hasilBox = t => `<span class="lk-hasil">${t}</span>`;

  function susun(h) {
    const s = h.urut, n = h.n;
    const nama = h.tipe === 'sampel' ? 'sampel' : 'populasi';
    const bagi = h.tipe === 'sampel' ? n - 1 : n;
    const modusTeks = h.modus.nilai.length ? h.modus.nilai.map(f).join(', ') : 'Tidak ada modus';
    const out = [];

    // 1-2. Jumlah data dan total
    out.push(langkah(1, 'Jumlah Data (n)', 'banyaknya data',
      `<p>Data terurut: ${daftar(s, ', ')}</p><p>Banyak data = ${hasilBox(n)}</p>`, n));
    out.push(langkah(2, 'Total Nilai (Σx)', 'jumlah seluruh data',
      `<p>${daftar(s, ' + ')} = ${hasilBox(f(h.total))}</p>`, f(h.total)));

    // 3. Mean
    out.push(langkah(3, 'Mean', 'Σx / n',
      `<p>${f(h.total)} / ${n} = ${hasilBox(f(h.mean))}</p>`, f(h.mean)));

    // 4. Median
    out.push(langkah(4, 'Median', 'nilai tengah data terurut',
      `<p>${medianTeks(s).teks}</p><p>Median = ${hasilBox(f(h.median))}</p>`, f(h.median)));

    // 5. Modus
    const frek = new Map();
    s.forEach(v => frek.set(v, (frek.get(v) || 0) + 1));
    const pasangan = [...frek].map(([v, c]) => `${f(v)} → ${c} kali`);
    const daftarFrek = pasangan.length > MAKS ? pasangan.slice(0, MAKS).join('; ') + '; …' : pasangan.join('; ');
    out.push(langkah(5, 'Modus', 'nilai yang paling sering muncul',
      `<p>Frekuensi: ${daftarFrek}</p>` +
      (h.modus.nilai.length
        ? `<p>Frekuensi tertinggi = ${h.modus.frek}, jadi modus = ${hasilBox(modusTeks)}</p>`
        : `<p>Semua nilai hanya muncul 1 kali → ${hasilBox('Tidak ada modus')}</p>`), modusTeks));

    // 6-8. Minimum, maksimum, range
    out.push(langkah(6, 'Nilai Minimum', 'data terkecil', `<p>Data terkecil = ${hasilBox(f(h.min))}</p>`, f(h.min)));
    out.push(langkah(7, 'Nilai Maksimum', 'data terbesar', `<p>Data terbesar = ${hasilBox(f(h.max))}</p>`, f(h.max)));
    out.push(langkah(8, 'Range', 'Maks − Min',
      `<p>${f(h.max)} − ${p(h.min)} = ${hasilBox(f(h.range))}</p>`, f(h.range)));

    // 9. Varians
    if (h.varians === null) {
      out.push(langkah(9, `Varians (${nama})`, `Σ(x − mean)² / ${h.tipe === 'sampel' ? 'n − 1' : 'n'}`,
        `<p>Varians sampel butuh minimal 2 data (n ≥ 2), jadi tidak dapat dihitung.</p>`, '-'));
    } else {
      const ss = s.reduce((a, v) => a + (v - h.mean) ** 2, 0);
      const baris = s.slice(0, MAKS).map(v => `<li>(${f(v)} − ${p(h.mean)})² = ${f((v - h.mean) ** 2)}</li>`).join('');
      const sisa = n > MAKS ? `<li>… (${n - MAKS} data lainnya dihitung dengan cara yang sama)</li>` : '';
      out.push(langkah(9, `Varians (${nama})`, `Σ(x − mean)² / ${h.tipe === 'sampel' ? 'n − 1' : 'n'}`,
        `<p>Mean = ${f(h.mean)}. Kuadratkan selisih tiap data dari mean:</p><ul>${baris}${sisa}</ul>` +
        `<p>Jumlah kuadrat selisih = ${f(ss)}</p>` +
        `<p>Dibagi ${h.tipe === 'sampel' ? `n − 1 = ${bagi}` : `n = ${bagi}`}: ${f(ss)} / ${bagi} = ${hasilBox(f(h.varians))}</p>`, f(h.varians)));
    }

    // 10. Standar deviasi
    out.push(langkah(10, `Standar Deviasi (${nama})`, '√Varians',
      h.sd === null ? `<p>Tidak dapat dihitung karena varians sampel butuh n ≥ 2.</p>`
                    : `<p>√${f(h.varians)} = ${hasilBox(f(h.sd))}</p>`, h.sd === null ? '-' : f(h.sd)));

    // 11-12. Kuartil (median separuh bawah dan separuh atas)
    let bawah, atas, catatan;
    if (n === 1) { bawah = atas = [s[0]]; catatan = 'Hanya 1 data, jadi Q1 = Q3 = nilai itu.'; }
    else {
      const k = Math.floor(n / 2);
      bawah = s.slice(0, k); atas = s.slice(n % 2 ? k + 1 : k);
      catatan = n % 2 ? `n ganjil → median (${f(h.median)}) dibuang dulu, lalu data dibelah dua.` : 'n genap → data langsung dibelah dua.';
    }
    out.push(langkah(11, 'Kuartil 1 (Q1)', 'median separuh bawah data',
      `<p>${catatan}</p><p>Separuh bawah: ${daftar(bawah, ', ')}</p><p>${medianTeks(bawah, true).teks}</p><p>Q1 = ${hasilBox(f(h.q1))}</p>`, f(h.q1)));
    out.push(langkah(12, 'Kuartil 3 (Q3)', 'median separuh atas data',
      `<p>Separuh atas: ${daftar(atas, ', ')}</p><p>${medianTeks(atas, true).teks}</p><p>Q3 = ${hasilBox(f(h.q3))}</p>`, f(h.q3)));

    // 13. IQR
    out.push(langkah(13, 'IQR', 'Q3 − Q1',
      `<p>${f(h.q3)} − ${p(h.q1)} = ${hasilBox(f(h.iqr))}</p>`, f(h.iqr)));

    // 14. Outlier
    const tol = 1.5 * h.iqr;
    const daftarOut = h.outlier.length ? h.outlier.map(f).join(', ') : '';
    out.push(langkah(14, 'Deteksi Outlier', 'x &lt; Q1 − 1,5×IQR atau x &gt; Q3 + 1,5×IQR',
      `<ul><li>Jarak toleransi = 1,5 × ${f(h.iqr)} = ${f(tol)}</li>` +
      `<li>Batas bawah = ${f(h.q1)} − ${p(tol)} = <b>${f(h.batasBawah)}</b></li>` +
      `<li>Batas atas = ${f(h.q3)} + ${p(tol)} = <b>${f(h.batasAtas)}</b></li>` +
      `<li>Data terkecil ${f(h.min)} ${h.min >= h.batasBawah ? '≥' : '&lt;'} ${f(h.batasBawah)} dan data terbesar ${f(h.max)} ${h.max <= h.batasAtas ? '≤' : '&gt;'} ${f(h.batasAtas)}</li></ul>` +
      (h.outlier.length ? `<p>Data di luar batas (outlier): ${hasilBox(daftarOut)}</p>` : `<p>Tidak ada data di luar batas → ${hasilBox('0 outlier')}</p>`),
      h.outlier.length + ' outlier'));

    return out.join('');
  }

  function render(h, el, btn) {
    el.innerHTML = susun(h);
    if (btn) btn.textContent = 'Buka semua langkah';
  }

  // Buka atau tutup semua langkah sekaligus
  function toggle(btn, el) {
    const d = [...el.querySelectorAll('details')];
    const buka = d.some(x => !x.open);
    d.forEach(x => { x.open = buka; });
    btn.textContent = buka ? 'Tutup semua langkah' : 'Buka semua langkah';
  }

  return { susun, render, toggle };
})();
if (typeof module !== 'undefined') module.exports = Langkah; // untuk pengujian di Node
