const STORAGE_KEY = 'heic2jpg_lang';

const INDONESIAN_TIMEZONES = new Set([
  'Asia/Jakarta',
  'Asia/Pontianak',
  'Asia/Makassar',
  'Asia/Jayapura',
]);

const CRAWLER_UA_RE = /bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduckbot|baiduspider/i;

export const MESSAGES = {
  id: {
    pageTitle: 'HEIC to JPG Converter — Ubah Foto HEIC ke JPG Gratis & Lokal',
    pageDesc:
      'Konversi foto HEIC dan HEIF iPhone ke JPG (HEIC to JPG) secara gratis, cepat, dan aman 100% lokal di browser tanpa upload server. Mendukung batch & ZIP.',
    brandSubtitle: 'Konversi foto HEIC/HEIF menjadi JPG secara instan',
    privacyPill: '100% Lokal di Browser',
    privacyTitle: 'Semua foto diproses di browser Anda, tidak diunggah ke server mana pun.',
    supportBtn: 'Belikan Kopi / Teh',
    supportTitle: 'Dukung pengembangan alat gratis ini',
    supportMenuHeading: 'Dukung Developer',
    supportSaweriaDesc: 'QRIS, GoPay, OVO, Dana (IDR)',
    supportKofiDesc: 'PayPal, Kartu / Internasional',
    addHeicBtn: 'Tambah HEIC',
    dropzoneTitle: 'Konversi HEIC to JPG Online Gratis',
    dropzoneDesc:
      'Ubah satu atau banyak foto <strong>.heic / .heif</strong> iPhone menjadi gambar <strong>.jpg</strong> yang kompatibel di semua perangkat—100% lokal di browser, bisa unduh satuan atau arsip ZIP.',
    pickFileBtn: 'Pilih File HEIC',
    chipLocal: 'Tanpa Upload ke Server',
    chipBatch: 'Konversi Batch Banyak Foto',
    chipControls: 'Atur Kualitas & Ukuran',
    chipZip: 'Export Satuan atau ZIP',
    addPhotosBtn: 'Tambah Foto',
    downloadZipLabel: 'Download ZIP',
    downloadZipCount: 'Download ZIP ({count} JPG)',
    zipBuilding: 'Membuat ZIP ({pct}%)...',
    sizeLabel: 'Ukuran Output (Sisi Terpanjang)',
    sizeOriginal: 'Asli',
    qualityLabel: 'Kualitas JPG',
    prefixLabel: 'Awalan Nama File (Opsional)',
    prefixPlaceholder: 'Opsional, misal: liburan',
    selectionLabel: 'Pilihan Foto untuk ZIP',
    selectAllBtn: 'Semua',
    selectNoneBtn: 'Batal',
    clearAllBtn: 'Hapus Daftar',
    rerenderMsg: 'Pengaturan ukuran atau kualitas JPG diubah.',
    rerenderBtn: 'Proses Ulang JPG',
    cancelBtn: 'Batalkan',
    finishTitle: 'Ingin konversi foto lainnya?',
    finishDesc:
      'Anda bisa menambahkan file HEIC lain ke daftar ini atau memulai batch baru dari awal.',
    resetBatchBtn: 'Mulai Batch Baru',
    addMoreBtn: 'Tambah File HEIC',
    footerNote:
      'Semua proses konversi berjalan lokal di browser menggunakan heic-to (libheif) & JSZip — tanpa server penyimpanan.',
    dragOverlayTitle: 'Lepaskan file HEIC untuk ditambahkan ke daftar konversi',
    downloadJpgBtn: 'Download JPG',
    removeFromListBtn: 'Hapus dari Daftar',
    batchTitle: '{count} file HEIC',
    batchStatsInput: 'HEIC {size}',
    batchStatsReady: '{count} JPG siap ({size})',
    batchStatsError: '{count} gagal',
    selectionCount: '{selected} / {total} terpilih',
    cardOriginSize: 'Asal {size}',
    lightboxMeta: '{width} × {height} px • JPG {jpgSize} (Asal {origSize})',
    progressConverting: 'Mengonversi {current} dari {total}: {name}',
    progressDone: 'Selesai! {total} file selesai diproses.',
    errEmptyFile: 'File kosong (0 byte).',
    errNotHeic: 'Bukan file gambar HEIC/HEIF yang valid.',
    errSkippedPrefix: 'File dilewati karena bukan format HEIC/HEIF valid: {names}{more}.',
    errSkippedMore: ' (+{count} lainnya)',
    errConvertDefault: 'File HEIC rusak atau menggunakan codec yang belum didukung.',
    errZipFailed: 'Gagal membuat file ZIP. Silakan coba unduh foto satu per satu.',
    errCanvasContext: 'Gagal membuat konteks canvas 2D.',
    errCanvasBlob: 'Browser gagal menghasilkan file JPG dari canvas.',
    seoGuideTitle: 'Cara Mengubah File HEIC ke JPG dalam 3 Langkah',
    seoGuideLead:
      'Butuh membuka foto iPhone berformat <strong>HEIC</strong> atau <strong>HEIF</strong> di Windows, Android, maupun formulir upload web? Gunakan konverter <strong>HEIC to JPG</strong> ini tanpa instal aplikasi tambahan.',
    step1Title: 'Pilih atau Tarik File HEIC',
    step1Desc:
      'Klik <strong>Pilih File HEIC</strong> atau seret satu hingga puluhan foto <code>.heic</code> / <code>.heif</code> ke area unggah.',
    step2Title: 'Atur Ukuran & Kualitas JPG',
    step2Desc:
      'Pertahankan resolusi <strong>Asli</strong> atau perkecil ke <code>2048px</code>/<code>1080px</code> dengan kualitas JPG 50%–100%.',
    step3Title: 'Download JPG atau ZIP',
    step3Desc:
      'Pratinjau hasil konversi di lightbox, lalu unduh foto satuan sebagai <code>.jpg</code> atau sekaligus dalam <code>.zip</code>.',
    seoBenefitsTitle: 'Keunggulan Konverter HEIC to JPG Lokal',
    benefit1Title: '100% Privasi Terjaga',
    benefit1Desc:
      'Semua proses decode HEIC ke JPG berjalan langsung di browser Anda—tidak ada foto yang dikirim atau disimpan ke server mana pun.',
    benefit2Title: 'Konversi Batch Banyak Foto',
    benefit2Desc:
      'Ubah puluhan foto iPhone sekaligus dalam satu antrean dengan indikator progres dan opsi pengemasan arsip ZIP otomatis.',
    benefit3Title: 'Kontrol Kualitas & Dimensi',
    benefit3Desc:
      'Sesuaikan tingkat kompresi JPEG dan batas sisi terpanjang agar hasil foto tetap tajam atau lebih hemat ukuran file.',
    benefit4Title: 'Gratis Tanpa Watermark',
    benefit4Desc:
      'Gunakan sepuasnya tanpa registrasi, tanpa batas jumlah harian, dan hasil foto JPG bersih tanpa tanda air.',
    seoFaqTitle: 'Pertanyaan Umum (FAQ) Seputar HEIC ke JPG',
    faq1Q: 'Apa itu file HEIC dan kenapa sulit dibuka di beberapa perangkat?',
    faq1A:
      '<strong>HEIC</strong> (<em>High Efficiency Image Container</em>) adalah format foto standar iPhone dan iPad sejak iOS 11 karena ukurannya lebih hemat. Namun, beberapa versi Windows lama, browser, atau sistem upload web masih belum mendukung HEIC secara bawaan sehingga perlu dikonversi ke <strong>JPG</strong>.',
    faq2Q: 'Bagaimana cara convert HEIC ke JPG secara gratis di sini?',
    faq2A:
      'Cukup tarik dan letakkan file <code>.heic</code> atau <code>.heif</code> ke area unggah atau klik <strong>Pilih File HEIC</strong>. Setelah proses konversi selesai otomatis, Anda bisa langsung klik <strong>Download JPG</strong> per foto atau <strong>Download ZIP</strong> untuk semua foto.',
    faq3Q: 'Apakah aman mengonversi foto pribadi HEIC ke JPG di halaman ini?',
    faq3A:
      'Ya, sangat aman. Seluruh proses dekode HEIC dan pembuatan JPG berjalan 100% lokal di browser perangkat Anda menggunakan WebAssembly. Foto Anda tidak pernah dikirim atau disimpan ke server eksternal.',
    faq4Q: 'Bisakah mengubah banyak file HEIC ke JPG sekaligus (batch)?',
    faq4A:
      'Bisa. Anda dapat memilih atau menjatuhkan banyak foto HEIC/HEIF sekaligus, mengatur kualitas serta ukuran output untuk seluruh daftar, lalu mengunduh hasilnya sekaligus dalam satu file ZIP.',
    faq5Q: 'Apakah kualitas gambar menurun setelah diubah dari HEIC ke JPG?',
    faq5A:
      'Anda dapat menjaga ketajaman foto tetap maksimal dengan memilih ukuran <strong>Asli</strong> dan menggeser kualitas JPG hingga 92%–100%. Jika butuh file lebih ringan untuk web atau WhatsApp, tersedia opsi <code>2048px</code>, <code>1600px</code>, hingga <code>1080px</code>.',
  },
  en: {
    pageTitle: 'HEIC to JPG Converter — Free, Fast & Private in Browser',
    pageDesc:
      'Convert iPhone HEIC and HEIF photos to JPG online for free, fast, and 100% locally in your browser with zero server uploads. Supports batch conversion and ZIP export.',
    brandSubtitle: 'Convert HEIC/HEIF photos to JPG instantly',
    privacyPill: '100% Local in Browser',
    privacyTitle: 'All photos are processed locally on your device—nothing is uploaded to any server.',
    supportBtn: 'Buy Me a Coffee / Tea',
    supportTitle: 'Support the development of this free tool',
    supportMenuHeading: 'Support the Creator',
    supportSaweriaDesc: 'QRIS, GoPay, OVO, Dana (IDR)',
    supportKofiDesc: 'PayPal, Card / International',
    addHeicBtn: 'Add HEIC',
    dropzoneTitle: 'Free Online HEIC to JPG Converter',
    dropzoneDesc:
      'Convert one or multiple iPhone <strong>.heic / .heif</strong> photos into universally compatible <strong>.jpg</strong> images—100% locally in your browser, with single or ZIP download.',
    pickFileBtn: 'Choose HEIC Files',
    chipLocal: 'No Server Uploads',
    chipBatch: 'Batch Convert Photos',
    chipControls: 'Resize & Quality Control',
    chipZip: 'Single JPG or ZIP Export',
    addPhotosBtn: 'Add Photos',
    downloadZipLabel: 'Download ZIP',
    downloadZipCount: 'Download ZIP ({count} JPG)',
    zipBuilding: 'Building ZIP ({pct}%)...',
    sizeLabel: 'Output Size (Longest Side)',
    sizeOriginal: 'Original',
    qualityLabel: 'JPG Quality',
    prefixLabel: 'Filename Prefix (Optional)',
    prefixPlaceholder: 'Optional, e.g. holiday',
    selectionLabel: 'ZIP Selection',
    selectAllBtn: 'All',
    selectNoneBtn: 'None',
    clearAllBtn: 'Clear List',
    rerenderMsg: 'Output size or JPG quality changed.',
    rerenderBtn: 'Re-process JPG',
    cancelBtn: 'Cancel',
    finishTitle: 'Need to convert more photos?',
    finishDesc:
      'You can add more HEIC files to this list or start a fresh batch from scratch.',
    resetBatchBtn: 'Start New Batch',
    addMoreBtn: 'Add HEIC Files',
    footerNote:
      'All conversion runs locally in your browser using heic-to (libheif) & JSZip — zero server storage.',
    dragOverlayTitle: 'Drop HEIC files to add them to the conversion queue',
    downloadJpgBtn: 'Download JPG',
    removeFromListBtn: 'Remove from List',
    batchTitle: '{count} HEIC files',
    batchTitleSingular: '1 HEIC file',
    batchStatsInput: 'HEIC {size}',
    batchStatsReady: '{count} JPG ready ({size})',
    batchStatsError: '{count} failed',
    selectionCount: '{selected} / {total} selected',
    cardOriginSize: 'Orig {size}',
    lightboxMeta: '{width} × {height} px • JPG {jpgSize} (Orig {origSize})',
    progressConverting: 'Converting {current} of {total}: {name}',
    progressDone: 'Done! {total} file(s) processed.',
    errEmptyFile: 'Empty file (0 bytes).',
    errNotHeic: 'Not a valid HEIC/HEIF image file.',
    errSkippedPrefix: 'Skipped invalid non-HEIC/HEIF file(s): {names}{more}.',
    errSkippedMore: ' (+{count} more)',
    errConvertDefault: 'Corrupted HEIC file or unsupported codec.',
    errZipFailed: 'Failed to create ZIP archive. Please try downloading images individually.',
    errCanvasContext: 'Failed to create 2D canvas context.',
    errCanvasBlob: 'Browser failed to export JPG blob from canvas.',
    seoGuideTitle: 'How to Convert HEIC to JPG in 3 Simple Steps',
    seoGuideLead:
      'Need to open iPhone <strong>HEIC</strong> or <strong>HEIF</strong> photos on Windows, Android, or web upload forms? Use this browser-based <strong>HEIC to JPG converter</strong> without installing any software.',
    step1Title: 'Select or Drop HEIC Files',
    step1Desc:
      'Click <strong>Choose HEIC Files</strong> or drag and drop one or dozens of <code>.heic</code> / <code>.heif</code> photos.',
    step2Title: 'Adjust Size & JPG Quality',
    step2Desc:
      'Keep the <strong>Original</strong> resolution or downscale to <code>2048px</code>/<code>1080px</code> with 50%–100% JPEG quality.',
    step3Title: 'Download JPG or ZIP',
    step3Desc:
      'Preview converted images in the lightbox, then download individual <code>.jpg</code> files or bundle them into a single <code>.zip</code>.',
    seoBenefitsTitle: 'Why Use This Local HEIC to JPG Converter?',
    benefit1Title: '100% Private & Secure',
    benefit1Desc:
      'All HEIC decoding and JPG encoding happens directly inside your browser—your photos are never uploaded or stored on any server.',
    benefit2Title: 'Fast Batch Conversion',
    benefit2Desc:
      'Convert dozens of iPhone photos in one queue with live progress tracking and instant one-click ZIP packaging.',
    benefit3Title: 'Quality & Resolution Control',
    benefit3Desc:
      'Fine-tune JPEG compression and max dimensions to preserve full sharpness or reduce file size for sharing.',
    benefit4Title: 'Free & No Watermarks',
    benefit4Desc:
      'No account required, no daily file limits, and clean JPG output without any watermarks.',
    seoFaqTitle: 'Frequently Asked Questions (FAQ)',
    faq1Q: 'What is a HEIC file and why won’t it open on some devices?',
    faq1A:
      '<strong>HEIC</strong> (<em>High Efficiency Image Container</em>) is the default photo format on iPhones and iPads since iOS 11 because it saves storage space. However, older Windows versions, some browsers, and many web upload forms still require <strong>JPG</strong>.',
    faq2Q: 'How do I convert HEIC to JPG for free here?',
    faq2A:
      'Simply drag and drop your <code>.heic</code> or <code>.heif</code> files into the drop area or click <strong>Choose HEIC Files</strong>. Once converted, click <strong>Download JPG</strong> on any photo or <strong>Download ZIP</strong> to get all files at once.',
    faq3Q: 'Is it safe to convert personal HEIC photos on this site?',
    faq3A:
      'Yes. All HEIC decoding and JPG creation run 100% locally on your device using WebAssembly. Your images never leave your browser.',
    faq4Q: 'Can I convert multiple HEIC files to JPG at once?',
    faq4A:
      'Yes. You can select or drop multiple HEIC/HEIF photos at the same time, adjust quality and output dimensions for the whole batch, and download everything together in a single ZIP archive.',
    faq5Q: 'Will converting HEIC to JPG reduce image quality?',
    faq5A:
      'You can preserve crisp detail by keeping <strong>Original</strong> size and setting JPG quality between 92% and 100%. For smaller files suited for email or messaging, choose <code>2048px</code>, <code>1600px</code>, or <code>1080px</code>.',
  },
};

let currentLang = 'id';

/**
 * Check if browser/device appears to be located in or set to Indonesia.
 */
export function isIndonesianVisitor() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && INDONESIAN_TIMEZONES.has(tz)) {
      return true;
    }
  } catch {
    // Ignore Intl errors
  }

  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || ''];

  return langs.some((l) => /^(id|in)\b/i.test(String(l || '').trim()));
}

/**
 * Determine initial language based on URL param, page default, stored preference, or visitor region.
 */
export function detectInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'id' || queryLang === 'en') {
    return queryLang;
  }

  const pageDefault = document.documentElement.dataset.pageLang;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }

  // Dedicated /en/ route stays English unless explicitly overridden via ?lang= or switcher
  if (pageDefault === 'en') {
    return 'en';
  }

  if (CRAWLER_UA_RE.test(navigator.userAgent || '')) {
    return 'id';
  }

  return isIndonesianVisitor() ? 'id' : 'en';
}

export function getCurrentLang() {
  return currentLang;
}

export function savePreferredLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Translate a key with optional {placeholder} substitutions.
 * @param {string} key
 * @param {Record<string, string | number>} [params]
 */
export function t(key, params = {}) {
  const dict = MESSAGES[currentLang] || MESSAGES.id;
  let template = dict[key] ?? MESSAGES.id[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    template = template.replaceAll(`{${k}}`, String(v));
  }
  return template;
}

/**
 * Apply language to document metadata, DOM data-i18n attributes, and toggle buttons.
 * @param {'id' | 'en'} lang
 */
export function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'id';
  const dict = MESSAGES[currentLang];

  document.documentElement.lang = currentLang;
  document.title = dict.pageTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', dict.pageDesc);

  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  }

  for (const el of document.querySelectorAll('[data-i18n-html]')) {
    const key = el.getAttribute('data-i18n-html');
    if (key && dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  }

  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && dict[key] !== undefined) {
      el.setAttribute('placeholder', dict[key]);
    }
  }

  for (const el of document.querySelectorAll('[data-i18n-title]')) {
    const key = el.getAttribute('data-i18n-title');
    if (key && dict[key] !== undefined) {
      el.setAttribute('title', dict[key]);
    }
  }

  for (const btn of document.querySelectorAll('.lang-btn[data-lang]')) {
    const active = btn.getAttribute('data-lang') === currentLang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
}
