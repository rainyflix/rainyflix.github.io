// snow.js - Snow effect on pages.
(() => {
  'use strict';

  const CONFIG = {
    density: 17000,   // one flake per this many px² of screen (lower number = more snow)
    minFlakes: 35,
    maxFlakes: 140,
    minSize: 0.8,     // flake radius in px (smallest / furthest away)
    maxSize: 2.8,     // flake radius in px (largest / closest)
    minSpeed: 22,     // fall speed in px per second for the smallest flakes
    maxSpeed: 70,     // fall speed in px per second for the largest flakes
    sway: 18,         // maximum side-to-side drift in px
    onlyMonths: 11,   // e.g. [11, 0] shows snow only in December and January (months are 0-11)
  };

  if (CONFIG.onlyMonths !== null && ![].concat(CONFIG.onlyMonths).includes(new Date().getMonth())) return;
  // Respect visitors who ask their device for reduced motion.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  // Fixed to the screen. z-index -1 puts it above the page background (body::before, also -1,
  // earlier in the document) but below everything else on the page. Clicks pass straight through.
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const TAU = Math.PI * 2;
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  let width = 0;
  let height = 0;
  const flakes = [];

  function makeFlake(anywhere) {
    const size = rand(CONFIG.minSize, CONFIG.maxSize);
    const depth = (size - CONFIG.minSize) / (CONFIG.maxSize - CONFIG.minSize); // 0 = far, 1 = near
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -size * 2,
      size,
      speed: (CONFIG.minSpeed + depth * (CONFIG.maxSpeed - CONFIG.minSpeed)) * rand(0.85, 1.15),
      alpha: 0.35 + depth * 0.5,
      t: Math.random() * 100,
      swaySpeed: rand(0.4, 1),
      sway: rand(0.4, 1) * CONFIG.sway,
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = clamp(Math.round((width * height) / CONFIG.density), CONFIG.minFlakes, CONFIG.maxFlakes);
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
    for (const f of flakes) if (f.x > width) f.x = Math.random() * width;
  }

  let last = performance.now();
  function frame(now) {
    // Cap the time step so snow doesn't jump after the tab was in the background.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fff';

    for (let i = 0; i < flakes.length; i++) {
      let f = flakes[i];
      f.y += f.speed * dt;
      f.t += dt;
      if (f.y - f.size > height) f = flakes[i] = makeFlake(false);

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(f.t * f.swaySpeed) * f.sway, f.y, f.size, 0, TAU);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  let resizePending = false;
  window.addEventListener('resize', () => {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(() => {
      resizePending = false;
      resize();
    });
  });

  resize();
  requestAnimationFrame(frame);
})();
