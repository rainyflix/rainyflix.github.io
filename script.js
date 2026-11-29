// script.js — shared by the links page and the photography page
'use strict';

/* Lock page scroll without the layout jumping when the scrollbar disappears. */
const ScrollLock = (() => {
  let savedPadding = '';
  return {
    lock() {
      const { body, documentElement } = document;
      savedPadding = body.style.paddingRight;
      const scrollbar = window.innerWidth - documentElement.clientWidth;
      const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${padding + scrollbar}px`;
      body.classList.add('modal-open');
    },
    unlock() {
      document.body.style.paddingRight = savedPadding;
      document.body.classList.remove('modal-open');
    },
  };
})();

const copyButton = document.getElementById('copyButton');

/* Copy page URL */
copyButton?.addEventListener('click', async () => {
  if (!confirm('Do you want to copy the current page URL to your clipboard?')) return;
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyButton.classList.add('copied');
    setTimeout(() => copyButton.classList.remove('copied'), 1500);
  } catch (err) {
    alert('Failed to copy URL: ' + err);
  }
});

/* Click-to-jiggle character (links page) */
const rainy = document.getElementById('BouncingRainyPaintStyle');
rainy?.addEventListener('click', () => {
  if (rainy.classList.contains('bounce')) return;
  rainy.classList.add('bounce');
  rainy.addEventListener('animationend', () => rainy.classList.remove('bounce'), { once: true });
});

/* "Fitness" modal (links page) — inactive until its button and markup are
   uncommented in index.html. */
const fitnessBtn = document.getElementById('fitnessBtn');
const fitnessOverlay = document.getElementById('fitnessOverlay');

if (fitnessBtn && fitnessOverlay) {
  const page = document.getElementById('page');

  const setFitnessOpen = (open) => {
    fitnessOverlay.hidden = !open;
    if (open) ScrollLock.lock(); else ScrollLock.unlock();
    page?.classList.toggle('is-blurred', open);
    copyButton?.classList.toggle('is-blurred', open);
    if (open) fitnessOverlay.querySelector('a, button, [tabindex]:not([tabindex="-1"])')?.focus();
  };

  fitnessBtn.addEventListener('click', () => setFitnessOpen(true));
  fitnessOverlay.addEventListener('click', (e) => {
    if (e.target === fitnessOverlay) setFitnessOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !fitnessOverlay.hidden) setFitnessOpen(false);
  });
}

/* Disable the right-click menu */
document.addEventListener('contextmenu', (e) => e.preventDefault());
