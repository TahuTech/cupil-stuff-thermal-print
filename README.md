# Resi Pas Label

Aplikasi web (PWA) untuk mengubah resi menjadi label thermal 203 DPI. Dibuat untuk Cupil Stuff dan printer Xprinter XP-D4601B.

- **Resi Shopee dan Tokopedia (PDF):** memotong area resi dari halaman A4, menyesuaikannya ke ukuran label, dan menggambar ulang barcode supaya tajam.
- **Resi Shopee dan Tokopedia (gambar):** screenshot atau gambar halaman resi dikenali dari barcode dan bingkainya.
- **J&T (screenshot Order Detail):** membaca teks di perangkat, lalu mengisi template label Cupil Stuff.
- **Label Kotak:** label isi kotak untuk printer ESC/POS 58 mm dengan kertas menerus. Cetak langsung lewat Bluetooth klasik (Chrome Android 138+ atau Chrome desktop 117+), Bluetooth LE, atau aplikasi RawBT.
- **Cetak langsung:** resi dikirim ke printer TSPL dan label kotak ke printer ESC/POS lewat Bluetooth klasik. Di iPad dan iPhone memakai Bluetooth LE lewat browser Bluefy, kalau printernya mendukung.
- **Keluaran:** PDF, PNG, atau TSPL (`.prn`, khusus resi).

Semua file diproses di perangkat dan tidak diunggah. Setelah dibuka sekali, aplikasi bisa dipakai offline.

## Menjalankan

Tidak ada proses build.

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000`.

## Hosting

GitHub Pages: **Settings → Pages → Deploy from a branch**, pilih `main` dan `/ (root)`.

Naikkan `VERSI` di `sw.js` setiap kali `kotak.js`, `bt.js`, isi `lib/`, ikon, atau manifest berubah.

## Cetak TSPL lewat USB (Linux)

```bash
sudo tee /dev/usb/lp0 < resi-label.prn > /dev/null
```

## Pustaka pihak ketiga

- [PDF.js](https://github.com/mozilla/pdf.js) 3.11.174, Apache-2.0
- [Tesseract.js](https://github.com/naptha/tesseract.js) 6.0.1 dan tesseract.js-core 6.0.0, Apache-2.0. `lib/ocr-worker.js` memuat satu perbaikan kecil pada pemilihan nama bahasa.
- Data bahasa Tesseract (`ind`), Apache-2.0
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, MIT
- Barlow dan Noto Sans, SIL Open Font License 1.1

---

Build by [TahuTech](https://github.com/TahuTech)
