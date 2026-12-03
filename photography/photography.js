// photography.js — gallery lightbox + scroll reveal
// Depends on ScrollLock from /script.js (loaded first).
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const overlay = $('imageOverlay');
  const modal = $('imageModal');
  const image = $('lightboxImage');
  const titleEl = $('lightboxTitle');
  const descEl = $('lightboxDesc');
  const prevBtn = $('previousImage');
  const nextBtn = $('nextImage');
  const buyBtn = $('purchaseButton');
  const buyStatus = $('purchaseStatus');
  const grid = document.querySelector('.thumb-grid');
  const thumbs = [...document.querySelectorAll('.thumb')];

  let index = -1;
  let returnFocus = null;
  let purchaseUrl = '';

  // Large image: data-full if the thumbnail has one, otherwise the thumbnail's own file.
  const fullSrc = (thumb) => thumb.dataset.full || thumb.querySelector('img').src;

  function preload(offset) {
    if (thumbs.length < 2) return;
    new Image().src = fullSrc(thumbs[(index + offset + thumbs.length) % thumbs.length]);
  }

  function render(thumb, direction = 1) {
    const thumbImg = thumb.querySelector('img');
    const title = thumb.querySelector('strong')?.textContent || 'Expanded image';

    titleEl.textContent = title;
    descEl.textContent = thumb.querySelector('.thumb-label span')?.textContent || 'Portfolio preview';
    image.alt = thumbImg.alt || title;
    image.src = fullSrc(thumb);

    purchaseUrl = (thumb.dataset.purchaseLink || '').trim();
    buyBtn.disabled = !purchaseUrl;
    buyStatus.textContent = purchaseUrl ? 'Available' : 'Unavailable';

    // Warm the cache for the photo the viewer is most likely to open next.
    image.addEventListener('load', () => preload(direction), { once: true });
  }

  function open(thumb) {
    index = thumbs.indexOf(thumb);
    if (index < 0) return;
    render(thumb);

    if (overlay.hidden) {
      returnFocus = thumb;
      ScrollLock.lock();
      overlay.hidden = false;
      modal.focus({ preventScroll: true });
    }
  }

  function navigate(direction) {
    if (overlay.hidden || thumbs.length < 2) return;
    index = (index + direction + thumbs.length) % thumbs.length;
    render(thumbs[index], direction);
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    ScrollLock.unlock();
    image.removeAttribute('src');
    returnFocus?.focus({ preventScroll: true });
  }

  grid.addEventListener('click', (e) => {
    const thumb = e.target.closest('.thumb');
    if (thumb) open(thumb);
  });

  prevBtn.addEventListener('click', () => navigate(-1));
  nextBtn.addEventListener('click', () => navigate(1));
  $('closeLightbox').addEventListener('click', close);
  buyBtn.addEventListener('click', () => {
    if (purchaseUrl) window.open(purchaseUrl, '_blank', 'noopener,noreferrer');
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // No navigation buttons when there is only one photo.
  prevBtn.hidden = nextBtn.hidden = thumbs.length < 2;

  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      navigate(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (e.key === 'Tab') {
      // Keep keyboard focus inside the dialog.
      const focusable = [...modal.querySelectorAll('button:not([disabled])')]
        .filter((el) => el.getClientRects().length);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = active === modal || !modal.contains(active);

      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Track mouse vs keyboard use. After the lightbox closes, focus returns to the thumbnail
  // you opened; that focus ring should only show for keyboard users, not under the mouse.
  document.addEventListener('pointermove', () => document.body.classList.add('using-pointer'), { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') document.body.classList.remove('using-pointer');
  });

  // Scroll reveal: elements with .reveal fade in the first time they enter view.
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.15 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
})();
