import './style.css';
import { convertHeicToJpeg, validateHeicFile } from './heicEngine.js';
import {
  applyLanguage,
  detectInitialLang,
  getCurrentLang,
  savePreferredLang,
  t,
} from './i18n.js';
import {
  buildJpgFilename,
  downloadImagesAsZip,
  formatBytes,
  triggerBlobDownload,
} from './zipExporter.js';

const state = {
  items: [], // Array<{ id, file, originalName, originalSize, status: 'pending'|'done'|'error', selected, blob, url, width, height, size, errorMessage }>
  nextId: 1,
  maxDimension: 0, // 0 = Original
  quality: 92,
  appliedMaxDimension: 0,
  appliedQuality: 92,
  prefix: '',
  isConverting: false,
  convertRunId: 0,
  lightboxId: null,
};

const els = {
  fileInput: document.getElementById('file-input'),
  btnAddTop: document.getElementById('btn-add-top'),
  supportWrap: document.getElementById('support-wrap'),
  btnSupport: document.getElementById('btn-support'),
  supportMenu: document.getElementById('support-menu'),
  langButtons: Array.from(document.querySelectorAll('.lang-btn[data-lang]')),
  alertBanner: document.getElementById('alert-banner'),
  alertText: document.getElementById('alert-text'),
  btnCloseAlert: document.getElementById('btn-close-alert'),
  dropzoneSection: document.getElementById('dropzone-section'),
  dropzone: document.getElementById('dropzone'),
  btnPickFile: document.getElementById('btn-pick-file'),
  workspace: document.getElementById('workspace'),
  batchTitle: document.getElementById('batch-title'),
  batchStats: document.getElementById('batch-stats'),
  btnAddFiles: document.getElementById('btn-add-files'),
  btnDownloadZip: document.getElementById('btn-download-zip'),
  btnDownloadZipLabel: document.getElementById('btn-download-zip-label'),
  sizeButtons: Array.from(document.querySelectorAll('.seg-btn[data-max-dim]')),
  qualityRange: document.getElementById('quality-range'),
  qualityValue: document.getElementById('quality-value'),
  prefixInput: document.getElementById('prefix-input'),
  filenamePreview: document.getElementById('filename-preview'),
  btnSelectAll: document.getElementById('btn-select-all'),
  btnSelectNone: document.getElementById('btn-select-none'),
  btnClearAll: document.getElementById('btn-clear-all'),
  selectionCount: document.getElementById('selection-count'),
  rerenderBar: document.getElementById('rerender-bar'),
  btnRerender: document.getElementById('btn-rerender'),
  progressCard: document.getElementById('progress-card'),
  progressLabel: document.getElementById('progress-label'),
  progressPercent: document.getElementById('progress-percent'),
  progressFill: document.getElementById('progress-fill'),
  btnCancelConvert: document.getElementById('btn-cancel-convert'),
  imagesGrid: document.getElementById('images-grid'),
  finishCard: document.getElementById('finish-card'),
  btnResetWorkspace: document.getElementById('btn-reset-workspace'),
  btnAddBottom: document.getElementById('btn-add-bottom'),
  globalDragOverlay: document.getElementById('global-drag-overlay'),
  lightboxModal: document.getElementById('lightbox-modal'),
  lightboxTitle: document.getElementById('lightbox-title'),
  lightboxMeta: document.getElementById('lightbox-meta'),
  btnLightboxDownload: document.getElementById('btn-lightbox-download'),
  btnLightboxClose: document.getElementById('btn-lightbox-close'),
  btnLightboxPrev: document.getElementById('btn-lightbox-prev'),
  btnLightboxNext: document.getElementById('btn-lightbox-next'),
  lightboxImg: document.getElementById('lightbox-img'),
};

function showAlert(message) {
  els.alertText.textContent = message;
  els.alertBanner.classList.remove('hidden');
}

function hideAlert() {
  els.alertBanner.classList.add('hidden');
  els.alertText.textContent = '';
}

function revokeItemUrl(item) {
  if (item?.url) {
    URL.revokeObjectURL(item.url);
    item.url = '';
  }
}

function getReadyItems() {
  return state.items.filter((item) => item.status === 'done' && item.blob);
}

function updateFilenamePreview() {
  const sampleName = state.items[0]?.originalName || 'IMG_1024.HEIC';
  els.filenamePreview.textContent = buildJpgFilename(sampleName, state.prefix);
}

function updateSummaryStats() {
  const totalCount = state.items.length;
  const readyItems = getReadyItems();
  const errorCount = state.items.filter((i) => i.status === 'error').length;
  const totalInputBytes = state.items.reduce((sum, i) => sum + i.originalSize, 0);
  const totalOutputBytes = readyItems.reduce((sum, i) => sum + i.size, 0);

  els.batchTitle.textContent =
    getCurrentLang() === 'en' && totalCount === 1
      ? t('batchTitleSingular')
      : t('batchTitle', { count: totalCount });

  const parts = [t('batchStatsInput', { size: formatBytes(totalInputBytes) })];
  if (readyItems.length > 0) {
    parts.push(
      t('batchStatsReady', { count: readyItems.length, size: formatBytes(totalOutputBytes) })
    );
  }
  if (errorCount > 0) {
    parts.push(t('batchStatsError', { count: errorCount }));
  }
  els.batchStats.textContent = parts.join(' • ');

  const selectedReady = readyItems.filter((i) => i.selected);
  els.selectionCount.textContent = t('selectionCount', {
    selected: selectedReady.length,
    total: readyItems.length,
  });

  els.btnDownloadZip.disabled = state.isConverting || selectedReady.length === 0;
  els.btnDownloadZipLabel.textContent =
    selectedReady.length > 0
      ? t('downloadZipCount', { count: selectedReady.length })
      : t('downloadZipLabel');
}

function updateRerenderBanner() {
  const hasItems = state.items.length > 0;
  const dirty =
    hasItems &&
    !state.isConverting &&
    (state.maxDimension !== state.appliedMaxDimension || state.quality !== state.appliedQuality);
  els.rerenderBar.classList.toggle('hidden', !dirty);
}

function updateFinishCard() {
  const ready = !state.isConverting && getReadyItems().length > 0;
  els.finishCard.classList.toggle('hidden', !ready);
}

function resetToDropzone() {
  hideAlert();
  closeLightbox();
  state.convertRunId += 1;
  state.isConverting = false;

  for (const item of state.items) {
    revokeItemUrl(item);
  }
  state.items = [];
  els.imagesGrid.innerHTML = '';

  els.progressCard.classList.add('hidden');
  els.rerenderBar.classList.add('hidden');
  els.finishCard.classList.add('hidden');
  els.workspace.classList.add('hidden');
  els.btnAddTop.classList.add('hidden');
  els.dropzoneSection.classList.remove('hidden');
  updateFilenamePreview();
}

function removeItem(id) {
  const idx = state.items.findIndex((i) => i.id === id);
  if (idx === -1) return;

  const [removed] = state.items.splice(idx, 1);
  revokeItemUrl(removed);

  if (state.lightboxId === id) {
    closeLightbox();
  }

  const card = els.imagesGrid.querySelector(`.page-card[data-id="${id}"]`);
  if (card) card.remove();

  if (state.items.length === 0) {
    resetToDropzone();
    return;
  }

  updateFilenamePreview();
  updateSummaryStats();
  updateFinishCard();
}

function renderCard(item) {
  const existing = els.imagesGrid.querySelector(`.page-card[data-id="${item.id}"]`);
  const card = document.createElement('article');
  card.dataset.id = String(item.id);

  if (item.status === 'error') {
    card.className = 'page-card is-error';

    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'page-thumb-wrap is-static';

    const errBox = document.createElement('div');
    errBox.className = 'error-thumb-box';
    errBox.textContent = item.errorMessage || t('errConvertDefault');
    thumbWrap.appendChild(errBox);

    const body = document.createElement('div');
    body.className = 'page-body';

    const metaRow = document.createElement('div');
    metaRow.className = 'page-meta-row';

    const title = document.createElement('span');
    title.className = 'page-title';
    title.title = item.originalName;
    title.textContent = item.originalName;

    const size = document.createElement('span');
    size.className = 'page-size mono';
    size.textContent = formatBytes(item.originalSize);
    metaRow.append(title, size);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger-ghost btn-sm page-download-btn';
    removeBtn.textContent = t('removeFromListBtn');
    removeBtn.addEventListener('click', () => removeItem(item.id));

    body.append(metaRow, removeBtn);
    card.append(thumbWrap, body);
  } else {
    card.className = `page-card${item.selected ? ' is-selected' : ''}`;

    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'page-thumb-wrap';

    const checkLabel = document.createElement('label');
    checkLabel.className = 'page-check-label';
    checkLabel.addEventListener('click', (e) => e.stopPropagation());

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'page-checkbox';
    checkbox.checked = item.selected;
    checkbox.setAttribute('aria-label', item.originalName);
    checkbox.addEventListener('change', () => {
      item.selected = checkbox.checked;
      card.classList.toggle('is-selected', item.selected);
      updateSummaryStats();
    });
    checkLabel.appendChild(checkbox);

    const cardActions = document.createElement('div');
    cardActions.className = 'page-card-actions';

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'page-icon-btn';
    zoomBtn.setAttribute('aria-label', `Preview ${item.originalName}`);
    zoomBtn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(item.id);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'page-icon-btn page-remove-btn';
    removeBtn.setAttribute('aria-label', `Remove ${item.originalName}`);
    removeBtn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeItem(item.id);
    });

    cardActions.append(zoomBtn, removeBtn);

    const img = document.createElement('img');
    img.className = 'page-thumb';
    img.src = item.url;
    img.alt = item.originalName;
    img.loading = 'lazy';

    thumbWrap.addEventListener('click', () => openLightbox(item.id));
    thumbWrap.append(checkLabel, cardActions, img);

    const body = document.createElement('div');
    body.className = 'page-body';

    const metaRow = document.createElement('div');
    metaRow.className = 'page-meta-row';

    const title = document.createElement('span');
    title.className = 'page-title';
    title.title = item.originalName;
    title.textContent = item.originalName;

    const size = document.createElement('span');
    size.className = 'page-size mono';
    size.textContent = formatBytes(item.size);
    metaRow.append(title, size);

    const dims = document.createElement('p');
    dims.className = 'page-dims mono';
    dims.textContent = `${item.width} × ${item.height} px • ${t('cardOriginSize', { size: formatBytes(item.originalSize) })}`;

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn btn-secondary btn-sm page-download-btn';
    dlBtn.textContent = t('downloadJpgBtn');
    dlBtn.addEventListener('click', () => {
      const filename = buildJpgFilename(item.originalName, state.prefix);
      triggerBlobDownload(item.blob, filename);
    });

    body.append(metaRow, dims, dlBtn);
    card.append(thumbWrap, body);
  }

  if (existing) {
    existing.replaceWith(card);
  } else {
    els.imagesGrid.appendChild(card);
  }
}

function rerenderAllCardsUI() {
  for (const item of state.items) {
    if (item.status === 'done' || item.status === 'error') {
      renderCard(item);
    }
  }
  updateSummaryStats();
  if (state.lightboxId !== null) {
    renderLightbox();
  }
}

function syncCardSelectionUI() {
  const cards = els.imagesGrid.querySelectorAll('.page-card');
  for (const card of cards) {
    const id = Number(card.dataset.id);
    const item = state.items.find((i) => i.id === id);
    if (!item || item.status !== 'done') continue;
    card.classList.toggle('is-selected', item.selected);
    const checkbox = card.querySelector('.page-checkbox');
    if (checkbox) checkbox.checked = item.selected;
  }
  updateSummaryStats();
}

async function processQueue(targetItems) {
  if (targetItems.length === 0) return;

  const runId = ++state.convertRunId;
  state.isConverting = true;
  state.appliedMaxDimension = state.maxDimension;
  state.appliedQuality = state.quality;
  updateRerenderBanner();
  updateSummaryStats();
  updateFinishCard();

  els.progressCard.classList.remove('hidden');
  els.btnCancelConvert.classList.remove('hidden');
  els.progressFill.style.width = '0%';
  els.progressPercent.textContent = '0%';

  const total = targetItems.length;

  try {
    for (let i = 0; i < total; i += 1) {
      if (runId !== state.convertRunId) return;

      const item = targetItems[i];
      const pct = Math.round((i / total) * 100);
      els.progressLabel.textContent = t('progressConverting', {
        current: i + 1,
        total,
        name: item.originalName,
      });
      els.progressPercent.textContent = `${pct}%`;
      els.progressFill.style.width = `${pct}%`;

      try {
        const result = await convertHeicToJpeg(item.file, {
          maxDimension: state.maxDimension,
          quality: state.quality,
        });

        if (runId !== state.convertRunId) return;

        revokeItemUrl(item);
        item.status = 'done';
        item.blob = result.blob;
        item.url = URL.createObjectURL(result.blob);
        item.width = result.width;
        item.height = result.height;
        item.size = result.size;
        item.errorMessage = '';
      } catch (err) {
        console.error(`Failed converting ${item.originalName}:`, err);
        revokeItemUrl(item);
        item.status = 'error';
        item.blob = null;
        item.size = 0;
        item.errorMessage = err?.message || t('errConvertDefault');
      }

      renderCard(item);
      updateSummaryStats();
      await new Promise((r) => requestAnimationFrame(r));
    }

    if (runId !== state.convertRunId) return;

    els.progressFill.style.width = '100%';
    els.progressPercent.textContent = '100%';
    els.btnCancelConvert.classList.add('hidden');
    els.progressLabel.textContent = t('progressDone', { total });
    setTimeout(() => {
      if (runId === state.convertRunId && !state.isConverting) {
        els.progressCard.classList.add('hidden');
      }
    }, 900);
  } finally {
    if (runId === state.convertRunId) {
      state.isConverting = false;
      updateSummaryStats();
      updateRerenderBanner();
      updateFinishCard();
    }
  }
}

async function handleHeicFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  hideAlert();

  const validFiles = [];
  const rejectedNames = [];

  for (const file of files) {
    const check = await validateHeicFile(file);
    if (check.valid) {
      validFiles.push(file);
    } else {
      rejectedNames.push(file.name);
    }
  }

  if (rejectedNames.length > 0) {
    const previewNames = rejectedNames.slice(0, 3).join(', ');
    const more =
      rejectedNames.length > 3 ? t('errSkippedMore', { count: rejectedNames.length - 3 }) : '';
    showAlert(t('errSkippedPrefix', { names: previewNames, more }));
  }

  if (validFiles.length === 0) return;

  els.dropzoneSection.classList.add('hidden');
  els.workspace.classList.remove('hidden');
  els.btnAddTop.classList.remove('hidden');

  const newItems = validFiles.map((file) => ({
    id: state.nextId++,
    file,
    originalName: file.name,
    originalSize: file.size,
    status: 'pending',
    selected: true,
    blob: null,
    url: '',
    width: 0,
    height: 0,
    size: 0,
    errorMessage: '',
  }));

  state.items.push(...newItems);
  updateFilenamePreview();

  await processQueue(newItems);
}

function openLightbox(id) {
  const ready = getReadyItems();
  const idx = ready.findIndex((i) => i.id === id);
  if (idx === -1) return;
  state.lightboxId = id;
  renderLightbox();
  els.lightboxModal.classList.remove('hidden');
}

function closeLightbox() {
  els.lightboxModal.classList.add('hidden');
  state.lightboxId = null;
}

function renderLightbox() {
  const ready = getReadyItems();
  const idx = ready.findIndex((i) => i.id === state.lightboxId);
  if (idx === -1) {
    closeLightbox();
    return;
  }

  const item = ready[idx];
  els.lightboxTitle.textContent = buildJpgFilename(item.originalName, state.prefix);
  els.lightboxMeta.textContent = t('lightboxMeta', {
    width: item.width,
    height: item.height,
    jpgSize: formatBytes(item.size),
    origSize: formatBytes(item.originalSize),
  });
  els.lightboxImg.src = item.url;
  els.btnLightboxPrev.disabled = idx <= 0;
  els.btnLightboxNext.disabled = idx >= ready.length - 1;
}

function switchLanguage(lang, persist = true) {
  applyLanguage(lang);
  if (persist) {
    savePreferredLang(lang);
  }
  updateFilenamePreview();
  if (state.items.length > 0) {
    rerenderAllCardsUI();
  }
}

// Support popover toggle
function setSupportMenuOpen(open) {
  if (!els.supportMenu || !els.btnSupport) return;
  els.supportMenu.classList.toggle('hidden', !open);
  els.btnSupport.setAttribute('aria-expanded', String(open));
}

if (els.btnSupport && els.supportMenu) {
  els.btnSupport.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !els.supportMenu.classList.contains('hidden');
    setSupportMenuOpen(!isOpen);
  });

  document.addEventListener('click', (e) => {
    if (els.supportWrap && !els.supportWrap.contains(e.target)) {
      setSupportMenuOpen(false);
    }
  });
}

// Language switcher listeners
for (const btn of els.langButtons) {
  btn.addEventListener('click', () => {
    const lang = btn.getAttribute('data-lang');
    if (lang === 'id' || lang === 'en') {
      switchLanguage(lang, true);
    }
  });
}

// Event Listeners
els.btnPickFile.addEventListener('click', (e) => {
  e.stopPropagation();
  els.fileInput.click();
});

els.btnAddTop.addEventListener('click', () => els.fileInput.click());
els.btnAddFiles.addEventListener('click', () => els.fileInput.click());
els.btnAddBottom.addEventListener('click', () => els.fileInput.click());
els.btnResetWorkspace.addEventListener('click', resetToDropzone);
els.btnClearAll.addEventListener('click', resetToDropzone);

els.dropzone.addEventListener('click', () => els.fileInput.click());
els.dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    els.fileInput.click();
  }
});

els.fileInput.addEventListener('change', (e) => {
  const files = e.target.files;
  if (files && files.length > 0) {
    handleHeicFiles(files);
  }
  e.target.value = '';
});

els.btnCloseAlert.addEventListener('click', hideAlert);

['dragenter', 'dragover'].forEach((evtName) => {
  els.dropzone.addEventListener(evtName, (e) => {
    e.preventDefault();
    els.dropzone.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((evtName) => {
  els.dropzone.addEventListener(evtName, (e) => {
    e.preventDefault();
    els.dropzone.classList.remove('is-dragover');
  });
});

els.dropzone.addEventListener('drop', (e) => {
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) handleHeicFiles(files);
});

let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  if (!e.dataTransfer?.types?.includes('Files')) return;
  dragDepth += 1;
  if (!els.workspace.classList.contains('hidden')) {
    els.globalDragOverlay.classList.remove('hidden');
  }
});

window.addEventListener('dragover', (e) => {
  if (e.dataTransfer?.types?.includes('Files')) {
    e.preventDefault();
  }
});

window.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    els.globalDragOverlay.classList.add('hidden');
  }
});

window.addEventListener('drop', (e) => {
  dragDepth = 0;
  els.globalDragOverlay.classList.add('hidden');
  if (!els.workspace.classList.contains('hidden')) {
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) handleHeicFiles(files);
  }
});

for (const btn of els.sizeButtons) {
  btn.addEventListener('click', () => {
    const maxDim = Number(btn.dataset.maxDim);
    if (Number.isNaN(maxDim) || maxDim === state.maxDimension) return;
    state.maxDimension = maxDim;
    els.sizeButtons.forEach((b) => b.classList.toggle('active', b === btn));
    updateRerenderBanner();
  });
}

els.qualityRange.addEventListener('input', () => {
  state.quality = Number(els.qualityRange.value);
  els.qualityValue.textContent = `${state.quality}%`;
  updateRerenderBanner();
});

els.prefixInput.addEventListener('input', () => {
  state.prefix = els.prefixInput.value;
  updateFilenamePreview();
});

els.btnRerender.addEventListener('click', () => {
  if (state.items.length === 0 || state.isConverting) return;
  processQueue(state.items);
});

els.btnCancelConvert.addEventListener('click', () => {
  if (!state.isConverting) return;
  state.convertRunId += 1;
  state.isConverting = false;
  els.progressCard.classList.add('hidden');
  updateSummaryStats();
  updateRerenderBanner();
  updateFinishCard();
});

els.btnSelectAll.addEventListener('click', () => {
  for (const item of state.items) {
    if (item.status === 'done') item.selected = true;
  }
  syncCardSelectionUI();
});

els.btnSelectNone.addEventListener('click', () => {
  for (const item of state.items) {
    item.selected = false;
  }
  syncCardSelectionUI();
});

els.btnDownloadZip.addEventListener('click', async () => {
  const chosen = getReadyItems().filter((i) => i.selected);
  if (chosen.length === 0) return;

  els.btnDownloadZip.disabled = true;
  try {
    await downloadImagesAsZip(chosen, state.prefix, (pct) => {
      els.btnDownloadZipLabel.textContent = t('zipBuilding', { pct });
    });
  } catch (error) {
    console.error(error);
    showAlert(t('errZipFailed'));
  } finally {
    updateSummaryStats();
  }
});

// Lightbox
els.btnLightboxClose.addEventListener('click', closeLightbox);
els.lightboxModal.addEventListener('click', (e) => {
  if (e.target === els.lightboxModal) closeLightbox();
});

els.btnLightboxPrev.addEventListener('click', () => {
  const ready = getReadyItems();
  const idx = ready.findIndex((i) => i.id === state.lightboxId);
  if (idx > 0) {
    state.lightboxId = ready[idx - 1].id;
    renderLightbox();
  }
});

els.btnLightboxNext.addEventListener('click', () => {
  const ready = getReadyItems();
  const idx = ready.findIndex((i) => i.id === state.lightboxId);
  if (idx !== -1 && idx < ready.length - 1) {
    state.lightboxId = ready[idx + 1].id;
    renderLightbox();
  }
});

els.btnLightboxDownload.addEventListener('click', () => {
  const item = state.items.find((i) => i.id === state.lightboxId);
  if (!item || !item.blob) return;
  triggerBlobDownload(item.blob, buildJpgFilename(item.originalName, state.prefix));
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setSupportMenuOpen(false);
  }
  if (els.lightboxModal.classList.contains('hidden')) return;
  if (e.key === 'Escape') {
    closeLightbox();
  } else if (e.key === 'ArrowLeft') {
    els.btnLightboxPrev.click();
  } else if (e.key === 'ArrowRight') {
    els.btnLightboxNext.click();
  }
});

// Initialize language automatically (Indonesia -> ID, outside Indonesia -> EN)
switchLanguage(detectInitialLang(), false);
document.documentElement.classList.remove('lang-pending');
updateFilenamePreview();
