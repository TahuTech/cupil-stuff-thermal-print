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
  return {
    ada: !!navigator.serial,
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
