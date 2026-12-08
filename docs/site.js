'use strict';

const comparison = document.querySelector('#comparison');
const reveal = document.querySelector('#reveal');
const overlay = document.querySelector('#comparison-overlay');
const overlayLabel = document.querySelector('#overlay-label');
const overlayButtons = [...document.querySelectorAll('[data-overlay]')];
const overlayOptions = {
  prediction: { label: 'MoME prediction', alt: 'Same image with the MoME detection highlighted in orange' },
  'ground-truth': { label: 'Ground truth', alt: 'Same image with the annotated object highlighted in orange' }
};

function updateReveal() {
  const percent = reveal.value;
  comparison.style.setProperty('--split', `${percent}%`);
  reveal.setAttribute('aria-valuetext', `${percent}% input visible`);
}

function revealAt(clientX) {
  const bounds = comparison.getBoundingClientRect();
  reveal.value = Math.round((clientX - bounds.left) / bounds.width * 100);
  updateReveal();
}

reveal.addEventListener('input', updateReveal);
comparison.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  comparison.setPointerCapture(event.pointerId);
  revealAt(event.clientX);
});
comparison.addEventListener('pointermove', (event) => {
  if (comparison.hasPointerCapture(event.pointerId)) revealAt(event.clientX);
});

for (const button of overlayButtons) {
  button.addEventListener('click', () => {
    const key = button.dataset.overlay;
    overlay.src = `hero-${key}.webp`;
    overlay.alt = overlayOptions[key].alt;
    overlayLabel.textContent = overlayOptions[key].label;
    for (const option of overlayButtons) option.setAttribute('aria-pressed', String(option === button));
  });
}

const copyButton = document.querySelector('#copy-citation');
const citation = document.querySelector('#bibtex');
const copyStatus = document.querySelector('#copy-status');
let resetCopyLabel;

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copyButton.textContent = 'Copied';
    copyStatus.textContent = 'BibTeX copied to the clipboard.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(citation);
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = 'Text selected';
    copyStatus.textContent = 'BibTeX selected. Use your keyboard copy shortcut.';
  }
  window.clearTimeout(resetCopyLabel);
  resetCopyLabel = window.setTimeout(() => { copyButton.textContent = 'Copy BibTeX'; }, 2500);
});
