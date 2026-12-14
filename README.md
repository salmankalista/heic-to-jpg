# HEIC → JPG Converter

Aplikasi web sederhana, cepat, dan **100% berjalan lokal di browser** untuk mengonversi file gambar `.heic` / `.heif` (seperti foto iPhone/iOS) menjadi file `.jpg`.

Tidak memerlukan backend, database, atau server storage—semua proses dekode HEIC dan konversi ke JPG dilakukan langsung di perangkat pengguna sehingga privasi foto tetap terjaga dan siap di-deploy ke hosting statis mana pun.

## Fitur Utama

- **Konversi Batch Banyak Foto**: Pilih atau drag & drop satu hingga puluhan file `.heic` / `.heif` sekaligus.
- **100% Client-Side (Tanpa Upload Server)**: Menggunakan `heic-to` (berbasis `libheif` WASM di Web Worker) dan `JSZip` langsung di browser.
- **Atur Ukuran Output & Kualitas JPG**:
  - Pilihan sisi terpanjang: `Asli` (100%), `2048px`, `1600px`, atau `1080px`.
  - Slider kualitas JPG: `50%` – `100%`.
  - Pengaman dimensi otomatis (*auto-fit*) agar gambar beresolusi sangat besar tetap aman terhadap batas memori canvas browser.
- **Preview Lightbox & Penamaan Fleksibel**:
  - Klik thumbnail untuk memperbesar preview (*lightbox*) dengan navigasi keyboard (`←`, `→`, `Esc`).
  - Opsional menambahkan awalan nama file (misal `liburan_IMG_1024.jpg`) dengan deduplikasi otomatis saat diarsipkan.
- **Download Satuan atau Sekaligus (ZIP)**:
  - Unduh tiap foto sebagai `.jpg`, atau unduh seluruh foto terpilih dalam satu arsip `.zip`.

## Prasyarat

- [Node.js](https://nodejs.org/) (disarankan versi 22+)

## Menjalankan Secara Lokal

1. **Install dependensi**
   ```bash
   npm install
   ```
   *(Di Windows PowerShell, gunakan `npm.cmd install` jika eksekusi skrip `.ps1` dibatasi.)*

2. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka URL lokal yang tampil di terminal (umumnya `http://localhost:5173`).

## Build & Deploy ke Hosting

1. **Build versi produksi**
   ```bash
   npm run build
   ```
   Hasil build siap pakai akan dihasilkan di folder `dist/`.

2. **Preview hasil build secara lokal (opsional)**
   ```bash
   npm run preview
   ```

## Struktur Proyek

```text
heic-to-jpg/
├── index.html          # Struktur antarmuka utama
├── package.json        # Dependensi dan skrip npm
├── vite.config.js      # Konfigurasi Vite (base: './')
├── README.md
└── src/
    ├── main.js         # Manajemen state UI, event handler, progress, & modal
    ├── heicEngine.js   # Validasi header HEIC, dekode Web Worker, resize & encode JPG
    ├── zipExporter.js  # Penamaan file aman, download satuan, & pengemasan ZIP (JSZip)
    └── style.css       # Styling responsif aplikasi
```

## Teknologi yang Digunakan

- [Vite](https://vite.dev/) — Bundler & dev server cepat
- [heic-to](https://github.com/hoppergee/heic-to) — Dekoder HEIC/HEIF berbasis `libheif` di browser
- [JSZip](https://stuk.github.io/jszip/) — Pengemasan banyak file JPG menjadi satu file `.zip`

## Lisensi & Kredit

- **Lisensi**: [MIT License](LICENSE)
- **Design by**: [Salman Kalista](https://github.com/salmankalista)
