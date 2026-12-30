// Kirim data ke printer lewat Bluetooth klasik (SPP) atau port serial.
// Dua printer dipakai bergantian, jadi tiap peran (kotak, resi) memegang port sendiri.
self.printerBt = (() => {
  const port = {}, jeda = ms => new Promise(r => setTimeout(r, ms));
  const peran = () => { try { return JSON.parse(localStorage.peranPrinter || '["kotak"]') } catch { return ['kotak'] } };
  const ingat = p => { try { localStorage.peranPrinter = JSON.stringify([...new Set([...peran(), p])]) } catch {} };
  const pasang = (p, baru) => {
    for (const k in port) if (k != p && port[k] == baru) throw Object.assign(Error('printer ini sudah dipakai untuk ' + k), { name: 'PrinterSama' });
    port[p] = baru; ingat(p);
  };
  async function pilih(p, catat) {
    const izin = await navigator.serial.getPorts(); catat('printer diizinkan: ' + izin.length);
    // Browser tidak memberi nama printer. Pakai otomatis hanya kalau cuma ada satu dan memang milik peran ini.
    pasang(p, izin.length == 1 && peran().join() == p ? izin[0] : await navigator.serial.requestPort());
  }
  // --- Bluetooth LE: dipakai di iPad/iPhone lewat browser seperti Bluefy ---
  const id = x => `0000${x}-0000-1000-8000-00805f9b34fb`;
  // layanan yang umum di printer, beserta jalur tulisnya
  const BLE = [[id('18f0'), id('2af1')], [id('ff00'), id('ff02')], ['49535343-fe7d-4ae5-8fa9-9fafd205e455', '49535343-8841-43f4-a8d4-ecbe34729bb3'], ['e7810a71-73ae-499d-8c15-faa9aef0c3f2', 'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f'], [id('ffe0'), id('ffe1')], [id('fee7'), id('fec7')], [id('fff0'), id('fff2')], [id('ae30'), id('ae01')], ['6e400001-b5a3-f393-e0a9-e50e24dcca9e', '6e400002-b5a3-f393-e0a9-e50e24dcca9e']];
  const alat = {}, jalur = {};
  const pendek = u => /^0000(....)-0000-1000/.exec(u)?.[1] || u.slice(0, 13);
  async function pilihBle(p) {
    const a = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BLE.map(x => x[0]) });
    for (const k in alat) if (k != p && alat[k].id == a.id) throw Object.assign(Error('printer ini sudah dipakai untuk ' + k), { name: 'PrinterSama' });
    if (alat[p] && alat[p].id != a.id) try { alat[p].gatt.disconnect() } catch {}
    alat[p] = a; delete jalur[p];
  }
  async function sambungBle(p, kata, catat) {
    if (!alat[p]) await pilihBle(p);
    if (alat[p].gatt.connected && jalur[p]) return jalur[p];
    kata('Menghubungkan ke ' + (alat[p].name || 'printer') + '…'); catat('BLE: ' + (alat[p].name || 'tanpa nama'));
    const g = await alat[p].gatt.connect(); let layanan = [];
    try { layanan = await g.getPrimaryServices() } catch (e) { catat('daftar layanan: ' + e.message) }
    if (!layanan.length) for (const [u] of BLE) try { layanan.push(await g.getPrimaryService(u)) } catch {}
    const bisa = [];
    for (const l of layanan) {
      let c = []; try { c = await l.getCharacteristics() } catch { const t = BLE.find(x => x[0] == l.uuid)?.[1]; if (t) try { c = [await l.getCharacteristic(t)] } catch {} }
      for (const x of c) if (x.properties.write || x.properties.writeWithoutResponse) bisa.push(x);
    }
    catat('jalur: ' + (bisa.map(c => pendek(c.uuid) + (c.properties.write ? 'w' : '') + (c.properties.writeWithoutResponse ? 'n' : '')).join(' ') || 'tidak ada'));
    jalur[p] = BLE.map(x => bisa.find(c => c.uuid.toLowerCase() == x[1])).find(Boolean) || bisa[0];
    if (!jalur[p]) { try { g.disconnect() } catch {} throw Error('tidak ada jalur tulis') }
    await jeda(300); return jalur[p];
  }
  async function kirimBle(p, data, kata, catat, laju = 'aman') {
    const c = await sambungBle(p, kata, catat), cepat = laju == 'cepat' && c.properties.writeWithoutResponse, n = laju == 'aman' ? 100 : 180;
    // Dengan balasan, tiap paket dipastikan sampai. Tanpa balasan lebih cepat, tapi bisa hilang kalau printernya lambat.
    const tulis = cepat || !c.properties.write ? x => c.writeValueWithoutResponse ? c.writeValueWithoutResponse(x) : c.writeValue(x) : x => c.writeValueWithResponse ? c.writeValueWithResponse(x) : c.writeValue(x);
    const mulai = Date.now(); let persen = -1;
    try {
      for (let i = 0; i < data.length; i += n) {
        await tulis(data.slice(i, i + n)); if (cepat || !c.properties.write) await jeda(12);
        const q = Math.floor(i / data.length * 20) * 5; if (data.length > 5000 && q != persen) kata(`Mengirim ${persen = q}%…`);
      }
    } catch (e) { catat('gagal: ' + e.name + ' ' + e.message); try { alat[p].gatt.disconnect() } catch {} delete jalur[p]; throw e }
    catat(`terkirim ${data.length} byte, ${((Date.now() - mulai) / 1000).toFixed(1)} detik, lewat ${pendek(c.uuid)}`);
  }
  return {
    ada: !!navigator.serial, adaBle: !!navigator.bluetooth, pilihBle, kirimBle,
    async ganti(p) { const lama = port[p], baru = await navigator.serial.requestPort(); pasang(p, baru); if (lama && lama != baru) try { await lama.close() } catch {} },
    async kirim(p, data, kata, catat, { potong = 256, tunggu = 15 } = {}) {
      for (let coba = 0; ; coba++) {
        if (!port[p]) await pilih(p, catat);
        const q = port[p];
        try {
          if (!q.writable) { kata('Menghubungkan ke printer…'); catat('membuka ' + JSON.stringify(q.getInfo?.() || {})); await q.open({ baudRate: 9600 }); catat('tersambung'); await jeda(700) }
          const w = q.writable.getWriter(); let persen = -1;
          try {
            for (let i = 0; i < data.length; i += potong) {
              await w.write(data.slice(i, i + potong)); await jeda(tunggu);
              const n = Math.floor(i / data.length * 10) * 10; if (data.length > 20000 && n != persen) kata(`Mengirim ${persen = n}%…`);
            }
            catat('terkirim ' + data.length + ' byte');
          } finally { w.releaseLock() }
          return;
        } catch (e) {
          catat('gagal: ' + e.name + ' ' + e.message); const tersambung = q.writable;
          try { await q.close() } catch {}
          // Ulang sekali hanya kalau belum sempat tersambung, supaya label tidak tercetak dua kali
          if (coba || tersambung) throw e;
        }
      }
    }
  };
})();
