// Label kotak untuk printer ESC/POS 58 mm (384 titik, kertas menerus)
{
const $ = i => document.getElementById(i), W = 384, TEPI = 10;
const FONT = '"Noto Sans",Arial,sans-serif';
const baca = () => { try { return JSON.parse(localStorage.kotak || '{}') } catch { return {} } };
const awal = { kategori: 'Vape', judul: 'Prebuild Coil', isi: '', lokasi: '', tgl: false, qr: '' };
const s = Object.assign({ kini: awal, simpan: [], arah: 'lebar', panjang: 80, geser: 0, salin: 1, cara: '', format: 'raster' }, baca());
const tulis = () => { try { localStorage.kotak = JSON.stringify(s) } catch {} };
const kata = (t, buruk) => { $('k-msg').textContent = t; $('k-msg').className = buruk ? 'bad' : '' };
let hasil = [];

function gambar(d) {
  const panjang = s.arah == 'panjang', c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const lebar = panjang ? Math.min(200, Math.max(30, +s.panjang || 80)) * 8 : W;
  c.width = lebar; c.height = panjang ? W : 3000;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  const font = (z, b) => g.font = `${b ? 700 : 400} ${z}px ${FONT}`;
  const bungkus = (t, z, w, b) => {
    font(z, b); const out = [];
    for (const p of t.split('\n')) {
      let l = '';
      for (let q of p.trim().split(/\s+/)) {
        while (g.measureText(q).width > w && q.length > 1) { let n = q.length; while (n > 1 && g.measureText(q.slice(0, n)).width > w) n--; if (l) { out.push(l); l = '' } out.push(q.slice(0, n)); q = q.slice(n) }
        const x = l ? l + ' ' + q : q;
        if (l && g.measureText(x).width > w) { out.push(l); l = q } else l = x;
      }
      out.push(l);
    }
    return out;
  };
  const muat = (t, z, w, b) => { font(z, b); return t.split(/\s+/).every(q => g.measureText(q).width <= w) };
  const pas = (t, w, h, maks, min, b, baris = 99) => { let z = maks, l; while ((!muat(t, z, w, b) || (l = bungkus(t, z, w, b)).length * z * 1.25 > h || l.length > baris) && z > min) z -= 2; l = bungkus(t, z, w, b); font(z, b); return { z, b, l, h: l.length * z * 1.25 } };
  const tulisi = (p, x, y, tengah) => { font(p.z, p.b); g.textAlign = tengah ? 'center' : 'left'; p.l.forEach((t, i) => g.fillText(t, tengah ? x + tengah / 2 : x, y + p.z * .98 + i * p.z * 1.25)); g.textAlign = 'left' };
  let kode = null;
  if (d.qr.trim()) try { qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; kode = qrcode(0, 'M'); kode.addData(d.qr.trim()); kode.make() } catch { kode = null }
  const qr = (x, y, maks) => { const n = kode.getModuleCount(), m = Math.max(3, Math.floor(maks / n)); for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (kode.isDark(r, k)) g.fillRect(x + k * m, y + r * m, m, m); return n * m };
  const isi = d.isi.trim(), kat = (d.kategori || '').trim(), kaki = [d.lokasi.trim(), d.tgl ? new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : ''];
  const adaKaki = kaki[0] || kaki[1];
  const barisKaki = (y, w) => {               // lokasi putih di atas hitam, tanggal di kanan
    let kiri = TEPI;
    if (kaki[0]) { const p = pas(kaki[0], w - (kaki[1] ? 176 : 24), 40, 30, 14, 1, 1), t = p.l[0]; const u = g.measureText(t).width; g.fillRect(TEPI, y, u + 24, 42); g.fillStyle = '#fff'; g.fillText(t, TEPI + 12, y + 21 + p.z * .36); g.fillStyle = '#000'; kiri += u }
    if (kaki[1]) { font(24); g.textAlign = 'right'; g.fillText(kaki[1], TEPI + w, y + 30); g.textAlign = 'left' }
  };
  let tinggi = W;
  if (panjang) {
    const sisi = kode ? 220 : 0, w = lebar - 2 * TEPI - sisi, dasar = W - TEPI - (adaKaki ? 54 : 0);
    const t = kat && !isi ? pas(kat, w, 60, 48, 20, 0, 1) : null, th = t ? t.h : 0;
    const j = pas(d.judul.trim(), w, isi ? 150 : dasar - TEPI - th, isi ? 110 : 180, 26, 1, isi ? 2 : 3), atas = isi ? 4 : Math.max(0, (dasar - j.h - th) / 2);
    if (t) tulisi(t, TEPI, atas, w);
    tulisi(j, TEPI, atas + th, isi ? 0 : w);
    if (isi) { const y = 4 + j.h + 14; g.fillRect(TEPI, y - 4, w, 4); tulisi(pas(isi, w, dasar - y - 4, 44, 16), TEPI, y + 4) }
    if (kode) qr(lebar - TEPI - 204, 40, 204);
    if (adaKaki) barisKaki(W - TEPI - 42, w);
  } else {
    const w = W - 2 * TEPI, nama = d.judul.trim(), tengah = isi ? 0 : w;
    // muat satu baris: pakai; kalau tidak, turun per kata (garis bawah dianggap spasi) dan huruf tetap besar
    const satu = pas(nama, w, 400, 72, 48, 1, 1), j = satu.l.length == 1 && muat(nama, satu.z, w, 1) ? satu : pas(nama.replace(/_+/g, ' ').trim(), w, 1200, 60, 18, 1), t = kat ? pas(kat, w, 40, 28, 16, 0, 1) : null;
    let y = 6;
    if (!isi && !kode && !adaKaki) y = Math.max(10, (144 - (t ? t.h : 0) - (nama ? j.h : 0)) / 2);     // label ringkas: isi di tengah, tinggi 18 mm
    if (t) { tulisi(t, TEPI, y, tengah); y += t.h }
    if (nama) { tulisi(j, TEPI, y, tengah); y += j.h + 10 }
    if (isi) { g.fillRect(TEPI, y, w, 4); y += 10; const p = pas(isi, w, 1900, 32, 32); tulisi(p, TEPI, y); y += p.h + 12 }
    if (kode) { const n = kode.getModuleCount(), m = Math.max(3, Math.floor(200 / n)); y += 14; y += qr((W - n * m) >> 1, y, 200) + 20 }
    if (adaKaki) { y += 4; barisKaki(y, w); y += 50 }
    tinggi = Math.min(3000, Math.ceil(Math.max(144, y) / 8) * 8);
  }
  const p = g.getImageData(0, 0, lebar, tinggi).data, hitam = (x, y) => p[4 * (y * lebar + x)] < 140 ? 1 : 0;
  const w = W, h = panjang ? lebar : tinggi, bits = new Uint8Array(w * h), dx = Math.round(s.geser * 8);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = panjang ? hitam(y, W - 1 - x) : hitam(x, y), X = x + dx; if (v && X >= 0 && X < w) bits[y * w + X] = 1 }
  return { bits, w, h, mmW: w / 8, mmH: h / 8, layar: { lebar, tinggi, hitam } };
}

function escpos(ls) {                         // GS v 0, dipotong per 96 baris supaya buffer printer kecil tidak penuh
  const o = [0x1b, 0x40, 0x1b, 0x61, 0];
  const kolom = (b, h) => {                   // ESC * 33: cara lama, 24 baris per lajur, untuk printer yang tidak kenal GS v 0
    o.push(0x1b, 0x33, 24);
    for (let a = 0; a < h; a += 24) { o.push(0x1b, 0x2a, 33, W & 255, W >> 8); for (let x = 0; x < W; x++) for (let k = 0; k < 24; k += 8) { let v = 0; for (let i = 0; i < 8; i++) v = v << 1 | (a + k + i < h ? b[(a + k + i) * W + x] : 0); o.push(v) } o.push(10) }
    o.push(0x1b, 0x32);
  };
  const raster = s.format == 'kolom' ? kolom : (b, h) => { for (let a = 0; a < h; a += 96) { const n = Math.min(96, h - a); o.push(0x1d, 0x76, 0x30, 0, W / 8, 0, n, 0); for (let y = a; y < a + n; y++) for (let k = 0; k < W; k += 8) { let v = 0; for (let i = 0; i < 8; i++) v = v << 1 | b[y * W + k + i]; o.push(v) } } };
  const garis = new Uint8Array(W * 34); for (let x = 0; x < W; x++) if (x % 16 < 8) garis[16 * W + x] = garis[17 * W + x] = 1;   // garis potong di antara dua label
  ls.forEach((l, i) => { if (i) raster(garis, 34); raster(l.bits, l.h) });
  o.push(0x1b, 0x64, 3);
  return Uint8Array.from(o);
}

const tesTeks = () => Uint8Array.from([0x1b, 0x40, ...new TextEncoder().encode('TES CETAK\nCupil Stuff\n1234567890\n'), 10, 10, 10, 10]);
const catat = t => { const e = $('k-log'); e.textContent = (e.textContent + '\n' + new Date().toLocaleTimeString('id-ID') + ' ' + t).trim().split('\n').slice(-14).join('\n') };
const jeda = ms => new Promise(r => setTimeout(r, ms));

// --- cara kirim ke printer ---
const LAYANAN = ['000018f0-0000-1000-8000-00805f9b34fb', '0000ff00-0000-1000-8000-00805f9b34fb', '0000ffe0-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb', '49535343-fe7d-4ae5-8fa9-9fafd205e455', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2'];
let jalur = null, port = null;
async function lewatBle(data) {
  if (!jalur?.service.device.gatt.connected) {
    const alat = jalur?.service.device || await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: LAYANAN });
    kata('Menghubungkan ke ' + (alat.name || 'printer') + '…');
    const gatt = await alat.gatt.connect(); jalur = null;
    for (const l of await gatt.getPrimaryServices()) for (const c of await l.getCharacteristics()) if (!jalur && (c.properties.write || c.properties.writeWithoutResponse)) jalur = c;
    if (!jalur) { gatt.disconnect(); throw Error('tanpa jalur') }
  }
  for (let i = 0; i < data.length; i += 100) {
    const p = data.slice(i, i + 100);
    if (jalur.properties.write) await jalur.writeValueWithResponse(p); else { await jalur.writeValueWithoutResponse(p); await new Promise(r => setTimeout(r, 20)) }
    if (i % 2000 == 0) kata(`Mengirim ${Math.round(i / data.length * 100)}%…`);
  }
}
async function lewatSerial(data) {             // Bluetooth klasik (SPP) atau port serial; koneksi dibiarkan terbuka supaya data tidak terpotong
  for (let coba = 0; ; coba++) {
    if (!port) { const izin = await navigator.serial.getPorts(); catat('printer diizinkan: ' + izin.length); port = izin[0] || await navigator.serial.requestPort() }
    try {
      if (!port.writable) { kata('Menghubungkan ke printer…'); catat('membuka ' + JSON.stringify(port.getInfo?.() || {})); await port.open({ baudRate: 9600 }); catat('tersambung'); await jeda(700) }
      const w = port.writable.getWriter();
      try { for (let i = 0; i < data.length; i += 256) { await w.write(data.slice(i, i + 256)); await jeda(15) } catat('terkirim ' + data.length + ' byte') } finally { w.releaseLock() }
      return;
    } catch (e) { catat('gagal: ' + e.name + ' ' + e.message); const lama = port; port = null; if (e.name == 'NotFoundError') throw e; try { await lama.close() } catch {} if (coba) throw e }
  }
}
async function gantiPrinter() {
  try { const baru = await navigator.serial.requestPort(); for (const x of await navigator.serial.getPorts()) if (x != baru) { try { await x.close() } catch {} await x.forget?.() } port = baru; kata('Printer dipilih.') } catch { kata('Printer belum dipilih.', 1) }
}
function lewatRawbt(data) {
  let t = ''; for (let i = 0; i < data.length; i += 8192) t += String.fromCharCode(...data.subarray(i, i + 8192));
  location.href = 'intent:base64,' + btoa(t) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
}
const android = /Android/.test(navigator.userAgent), CARA = [];
{
  if (navigator.serial) CARA.push(['serial', android ? 'Bluetooth langsung' : 'Bluetooth atau port serial']);
  if (android) CARA.push(['rawbt', 'Lewat aplikasi RawBT']);
  if (navigator.bluetooth) CARA.push(['ble', 'Bluetooth LE']);
}
async function cetak(tes) {
  const data = tes === true ? tesTeks() : escpos(Array(Math.min(50, Math.max(1, +s.salin || 1))).fill(hasil).flat());
  $('k-cetak').disabled = $('k-tes').disabled = true; catat((tes === true ? 'tes teks' : 'label, ' + s.format) + ' lewat ' + s.cara);
  try {
    if (s.cara == 'rawbt') { lewatRawbt(data); kata('Dikirim ke RawBT.') }
    else { await (s.cara == 'ble' ? lewatBle : lewatSerial)(data); kata('Terkirim ke printer.') }
  } catch (e) {
    console.error(e); if (s.cara != 'serial') catat('gagal: ' + e.name + ' ' + e.message);
    kata(e.name == 'NotFoundError' ? 'Printer belum dipilih.' : s.cara == 'ble' ? 'Printer ini tidak bisa lewat Bluetooth LE. Pilih cara cetak lain.' : 'Gagal mengirim. Pastikan printer menyala, sudah dipasangkan, dan tidak dipakai aplikasi lain.', 1);
  }
  $('k-cetak').disabled = $('k-tes').disabled = false;
}

// --- tampilan ---
function tampil() {
  const pilih = s.simpan.filter(x => x.pilih), ls = pilih.length ? pilih : [s.kini];
  hasil = ls.map(gambar);
  $('k-out').replaceChildren(...hasil.map((l, i) => {
    const f = document.createElement('figure'), k = document.createElement('figcaption'), c = document.createElement('canvas'), { lebar, tinggi, hitam } = l.layar;
    f.className = 'kaca'; c.width = lebar; c.height = tinggi; const g = c.getContext('2d');
    for (let y = 0; y < tinggi; y++) for (let x = 0; x < lebar; x++) { if (!x) { g.fillStyle = '#fff'; g.fillRect(0, y, lebar, 1); g.fillStyle = '#000' } if (hitam(x, y)) { let n = 1; while (x + n < lebar && hitam(x + n, y)) n++; g.fillRect(x, y, n, 1); x += n } }
    k.textContent = `${ls[i].judul || 'Tanpa nama'}: 48 × ${Math.round(l.mmH)} mm`; f.append(c, k); return f;
  }));
  $('k-info').textContent = pilih.length ? `${pilih.length} label tersimpan dicentang. Itu yang akan dicetak.` : '';
}
function daftar() {
  $('k-daftar').replaceChildren(...s.simpan.map((x, i) => {
    const b = document.createElement('div'), l = document.createElement('label'), c = document.createElement('input'), t = document.createElement('span'), u = document.createElement('button'), h = document.createElement('button');
    b.className = 'brs'; l.className = 'cek'; c.type = 'checkbox'; c.checked = !!x.pilih; t.textContent = [x.kategori, x.judul, x.lokasi].filter(Boolean).join(' · '); l.append(c, t);
    u.textContent = 'Ubah'; h.textContent = 'Hapus'; u.type = h.type = 'button';
    c.onchange = () => { x.pilih = c.checked; tulis(); tampil() };
    u.onclick = () => { const { pilih, ...y } = x; s.kini = y; s.simpan.forEach(z => z.pilih = false); tulis(); isiForm(); daftar(); tampil(); $('k-judul').focus() };
    h.onclick = () => { if (h.dataset.yakin) { s.simpan.splice(i, 1); tulis(); daftar(); tampil() } else { h.dataset.yakin = 1; h.textContent = 'Yakin?'; setTimeout(() => { delete h.dataset.yakin; h.textContent = 'Hapus' }, 3000) } };
    b.append(l, u, h); return b;
  }));
  $('k-lipat').hidden = !s.simpan.length;
  $('k-kat').replaceChildren(...[...new Set(s.simpan.map(x => x.kategori).filter(Boolean))].map(t => new Option(t, t)));
}
const F = ['kategori', 'judul', 'isi', 'lokasi', 'qr'], P = ['arah', 'panjang', 'geser', 'salin', 'cara', 'format'];
function isiForm() { F.forEach(k => $('k-' + k).value = s.kini[k] || ''); $('k-tgl').checked = !!s.kini.tgl; P.forEach(k => $('k-' + k).value = s[k]); $('k-mm').hidden = s.arah != 'panjang' }
let tm; const nanti = () => { tulis(); clearTimeout(tm); tm = setTimeout(tampil, 150) };
F.forEach(k => $('k-' + k).oninput = e => { s.kini[k] = e.target.value; nanti() });
$('k-tgl').onchange = e => { s.kini.tgl = e.target.checked; nanti() };
P.forEach(k => $('k-' + k).oninput = e => { s[k] = e.target.value; $('k-mm').hidden = s.arah != 'panjang'; if (k == 'cara') petunjuk(); nanti() });
$('k-simpan').onclick = () => {
  const j = s.kini.judul.trim(); if (!j) return kata('Isi nama kotak dulu sebelum menyimpan.', 1);
  const sama = x => ((x.kategori || '') + '|' + x.judul).trim().toLowerCase(), i = s.simpan.findIndex(x => sama(x) == sama({ ...s.kini, judul: j })), b = { ...s.kini };
  if (i < 0) s.simpan.unshift(b); else s.simpan[i] = b;
  tulis(); daftar(); tampil(); kata(i < 0 ? 'Label disimpan.' : 'Label tersimpan diperbarui.');
};
$('k-baru').onclick = () => { s.kini = { kategori: s.kini.kategori, judul: '', isi: '', lokasi: s.kini.lokasi, tgl: s.kini.tgl, qr: '' }; tulis(); isiForm(); tampil(); $('k-judul').focus() };
function petunjuk() {
  $('k-ganti').hidden = s.cara != 'serial';
  $('k-bantu').textContent = s.cara == 'rawbt' ? 'Pasang RawBT dari Play Store, lalu pilih printer di sana satu kali.' : s.cara == 'ble' ? 'Pilih printer saat diminta. Hanya jalan kalau printer mendukung BLE.' : s.cara == 'serial' ? 'Pasangkan printer di pengaturan Bluetooth dulu. Pilih printernya sekali saat cetak pertama.' : 'Browser ini tidak bisa mencetak langsung. Pakai PDF atau PNG.';
}
$('k-cara').replaceChildren(...CARA.map(([v, t]) => new Option(t, v)));
if (s.v != 2 || !CARA.some(c => c[0] == s.cara)) s.v = 2, s.cara = CARA[0]?.[0] || '';
$('k-lcara').hidden = $('k-cetak').hidden = !CARA.length;
$('k-cetak').onclick = () => cetak();
$('k-tes').onclick = () => cetak(true);
$('k-diag').hidden = !CARA.length;
$('k-ganti').onclick = gantiPrinter;
const nama = () => 'label-' + ((hasil.length > 1 ? 'kotak' : s.kini.judul).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kotak');
$('k-pdf').onclick = () => resiAlat.simpan(nama() + '.pdf', resiAlat.toPdf(hasil), kata);
$('k-png').onclick = () => { const l = hasil[0], c = resiAlat.canvas(l); c.toBlob(b => resiAlat.simpan(nama() + '.png', b, kata)) };
const mode = () => { document.body.classList.toggle('kotak', location.hash == '#kotak'); document.querySelectorAll('.tab a').forEach(a => a.toggleAttribute('aria-current', (a.hash == '#kotak') == (location.hash == '#kotak'))) };
addEventListener('hashchange', mode); mode();
isiForm(); daftar(); petunjuk();
Promise.all([document.fonts.load(`400 30px ${FONT}`), document.fonts.load(`700 30px ${FONT}`)]).catch(() => {}).then(tampil);
self.kotakUji = { escpos, get hasil() { return hasil } };
}
