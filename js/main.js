/* main.js - interaksi pengguna, input manual, CSV, dan penghubung antarmodul */
const $ = id => document.getElementById(id);
let dataCsv = null;       // data dari file CSV (jika ada)

const fmt = x => (x === null || x === undefined || !Number.isFinite(x)) ? '-' : Grafik.fmt(x);
const tipeVarians = () => document.querySelector('input[name="metode"]:checked').value;

function tampilPesan(teks, jenis) { const p = $('pesan'); p.textContent = teks; p.className = 'pesan ' + (jenis || ''); }

// Ubah token teks menjadi angka; kembalikan { angka, salah }
function ambilAngka(token) {
  const angka = [], salah = [];
  token.forEach(t => {
    t = String(t).trim(); if (!t) return;
    const v = Number(t);
    if (Number.isFinite(v)) angka.push(v); else salah.push(t);
  });
  return { angka, salah };
}

// ----- Upload CSV (PapaParse) -----
$('inputCsv').addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  Papa.parse(file, { skipEmptyLines: true, complete: res => {
    let baris = res.data;
    // Jika baris pertama semuanya bukan angka, anggap sebagai header
    if (baris.length && baris[0].every(c => c.trim() === '' || !Number.isFinite(Number(c)))) baris = baris.slice(1);
    const { angka, salah } = ambilAngka(baris.flat());
    if (salah.length) { dataCsv = null; $('infoFile').textContent = file.name + ' (gagal dibaca)'; return tampilPesan('File CSV memuat nilai non-numerik: ' + salah.slice(0, 5).join(', ') + (salah.length > 5 ? ', ...' : ''), 'err'); }
    if (!angka.length) { dataCsv = null; return tampilPesan('File CSV tidak berisi angka.', 'err'); }
    dataCsv = angka;
    $('infoFile').textContent = `${file.name} — ${angka.length} data terbaca`;
    tampilPesan('CSV berhasil dibaca. Klik "Proses Data". (Jika textarea terisi, textarea yang dipakai.)', 'ok');
  }, error: () => tampilPesan('Gagal membaca file CSV.', 'err') });
});

// ----- Proses data -----
function proses() {
  let data;
  const teks = $('inputManual').value.trim();
  if (teks) {
    const { angka, salah } = ambilAngka(teks.split(/[\s,;]+/));
    if (salah.length) return tampilPesan('Input bukan angka valid: ' + salah.slice(0, 5).join(', ') + '. Gunakan titik untuk desimal.', 'err');
    data = angka;
  } else if (dataCsv) data = dataCsv;
  else return tampilPesan('Data kosong. Isi angka atau unggah file CSV terlebih dahulu.', 'err');

  if (!data.length) return tampilPesan('Tidak ada angka yang dapat diproses.', 'err');
  tampilkan(Statistika.hitung(data, tipeVarians()));
  tampilPesan(data.length === 1 ? 'Hanya 1 data: beberapa ukuran tidak bermakna (mis. varians sampel).' : `Berhasil memproses ${data.length} data.`, 'ok');
}

function tampilkan(h) {
  const m = h.modus.nilai.length ? h.modus.nilai.map(fmt).join(', ') : 'Tidak ada modus';
  const nm = h.tipe === 'sampel' ? 'sampel' : 'populasi';
  const kartu = [['Jumlah Data', h.n], ['Total Nilai', fmt(h.total)], ['Mean', fmt(h.mean)], ['Median', fmt(h.median)], ['Modus', m], ['Minimum', fmt(h.min)], ['Maksimum', fmt(h.max)]];
  $('ringkasan').innerHTML = kartu.map(([l, v]) => `<div class="stat"><div class="lbl">${l}</div><div class="val">${v}</div></div>`).join('');

  const nA = h.tipe === 'sampel' ? 'n − 1' : 'n';
  const tdk = 'Tidak dapat dihitung (sampel butuh n ≥ 2)';
  const baris = [
    ['Jumlah Data (n)', 'Banyaknya data', h.n],
    ['Total Nilai (Σx)', 'Jumlah seluruh data', fmt(h.total)],
    ['Mean', 'Σx / n', fmt(h.mean)],
    ['Median', 'Nilai tengah data terurut', fmt(h.median)],
    ['Modus', `Nilai paling sering muncul${h.modus.nilai.length ? ' (frekuensi ' + h.modus.frek + ')' : ''}`, m],
    ['Nilai Minimum', 'Data terkecil', fmt(h.min)],
    ['Nilai Maksimum', 'Data terbesar', fmt(h.max)],
    ['Range', 'Maks − Min', fmt(h.range)],
    [`Varians (${nm})`, `Σ(x − mean)² / ${nA}`, h.varians === null ? tdk : fmt(h.varians)],
    [`Standar Deviasi (${nm})`, '√Varians', h.sd === null ? tdk : fmt(h.sd)],
    ['Kuartil 1 (Q1)', 'Median separuh bawah data', fmt(h.q1)],
    ['Kuartil 3 (Q3)', 'Median separuh atas data', fmt(h.q3)],
    ['IQR', 'Q3 − Q1', fmt(h.iqr)],
    ['Deteksi Outlier', 'x < Q1 − 1,5×IQR atau x > Q3 + 1,5×IQR', h.outlier.length + ' outlier']
  ];
  $('tabelBody').innerHTML = baris.map((b, i) => `<tr><td data-label="No">${i + 1}</td><td data-label="Ukuran">${b[0]}</td><td data-label="Keterangan">${b[1]}</td><td data-label="Hasil">${b[2]}</td></tr>`).join('');
  $('catatanMetode').textContent = `Metode: varians & standar deviasi ${nm} (pembagi ${nA}). Kuartil: median separuh bawah dan separuh atas data (median dikeluarkan bila n ganjil).`;

  $('outlier').innerHTML = `<p>Jumlah outlier: <b>${h.outlier.length}</b></p>
    <p>Batas bawah: <b>${fmt(h.batasBawah)}</b> &nbsp;|&nbsp; Batas atas: <b>${fmt(h.batasAtas)}</b></p>
    <p>${h.outlier.length ? h.outlier.map(v => `<span class="badge">${fmt(v)}</span>`).join('') : 'Tidak ada outlier terdeteksi.'}</p>`;

  Langkah.render(h, $('langkah'), $('btnLangkah'));
  $('hasil').hidden = false;
  Grafik.histogram($('histogram'), h);
  Grafik.boxplot($('boxplot'), h);
}

// ----- Reset: kembalikan semuanya ke kondisi awal -----
function reset() {
  $('inputManual').value = ''; $('inputCsv').value = ''; dataCsv = null;
  $('infoFile').textContent = 'Belum ada file';
  document.querySelector('input[value="populasi"]').checked = true;
  $('hasil').hidden = true; $('ringkasan').innerHTML = ''; $('tabelBody').innerHTML = ''; $('outlier').innerHTML = ''; $('langkah').innerHTML = '';
  Grafik.hapus(); tampilPesan('', '');
}

$('btnProses').addEventListener('click', proses);
$('btnReset').addEventListener('click', reset);
$('btnLangkah').addEventListener('click', () => Langkah.toggle($('btnLangkah'), $('langkah')));
$('btnContoh').addEventListener('click', () => { $('inputManual').value = '70, 80, 75, 90, 85, 80, 95, 75, 85, 90'; tampilPesan('Data contoh dimuat. Klik "Proses Data".', 'ok'); });
