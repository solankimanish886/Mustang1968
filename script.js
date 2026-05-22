/* ============================================
   MUSTANG 1968 — LANDING PAGE SCRIPT
   ============================================ */

'use strict';

/* ---- Scroll lock during cinematic reveal ---- */
document.body.style.overflow = 'hidden';

let _revealComplete = false;
function _blockScroll(e) { if (!_revealComplete) e.preventDefault(); }
window.addEventListener('wheel',      _blockScroll, { passive: false });
window.addEventListener('touchmove',  _blockScroll, { passive: false });

/* ---- Custom Cursor ---- */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');
let mouseX = 0, mouseY = 0;
let curX = 0, curY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});

function animateCursor() {
  curX += (mouseX - curX) * 0.12;
  curY += (mouseY - curY) * 0.12;
  cursor.style.left = curX + 'px';
  cursor.style.top = curY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .feature-row, .spec-row, .gallery-nav, .stat-item').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));
});

/* ---- Splash Screen ---- */
(function () {
  const pageLoader  = document.getElementById('pageLoader');
  const splashProgress   = document.getElementById('splashProgress');
  const splashLoadingText = document.getElementById('splashLoadingText');
  const splashEnter = document.getElementById('splashEnter');

  /* --- Gauge canvas --- */
  const gc   = document.getElementById('splashGauge');
  const gctx = gc.getContext('2d');
  const GW = 320, GH = 370;
  gc.width = GW; gc.height = GH;

  const CX = 160, CY = 148, R = 105;
  const START_DEG  = 135, SWEEP_DEG  = 270;
  const START_RAD  = START_DEG  * Math.PI / 180;
  const SWEEP_RAD  = SWEEP_DEG  * Math.PI / 180;
  const END_RAD    = START_RAD  + SWEEP_RAD;
  const TOTAL_TICKS = 20;

  function drawGauge(needleRad, tickCount, ms) {
    gctx.clearRect(0, 0, GW, GH);

    /* ambient glow ring — pulsing radial behind gauge */
    const pulse = Math.sin(ms / 800) * 0.06 + 0.10;
    const gRing = gctx.createRadialGradient(CX, CY, R * 0.4, CX, CY, R * 1.5);
    gRing.addColorStop(0,    'rgba(200,146,42,0)');
    gRing.addColorStop(0.55, `rgba(200,146,42,${pulse})`);
    gRing.addColorStop(1,    'rgba(200,146,42,0)');
    gctx.beginPath();
    gctx.arc(CX, CY, R * 1.5, 0, Math.PI * 2);
    gctx.fillStyle = gRing;
    gctx.fill();

    /* background arc */
    gctx.beginPath();
    gctx.arc(CX, CY, R, START_RAD, END_RAD);
    gctx.strokeStyle = 'rgba(255,255,255,0.08)';
    gctx.lineWidth = 5;
    gctx.stroke();

    /* red zone (last 18% of sweep) */
    const redStart = START_RAD + SWEEP_RAD * 0.82;
    gctx.beginPath();
    gctx.arc(CX, CY, R, redStart, END_RAD);
    gctx.strokeStyle = 'rgba(255,40,40,0.75)';
    gctx.lineWidth = 5;
    gctx.shadowColor = '#ff2222';
    gctx.shadowBlur  = 10;
    gctx.stroke();
    gctx.shadowBlur = 0;

    /* glow arc */
    if (needleRad > START_RAD) {
      gctx.beginPath();
      gctx.arc(CX, CY, R, START_RAD, Math.min(needleRad, END_RAD));
      gctx.strokeStyle = '#c8922a';
      gctx.lineWidth = 3;
      gctx.shadowColor = '#c8922a';
      gctx.shadowBlur  = 22;
      gctx.stroke();
      gctx.shadowBlur = 0;
    }

    /* tick marks */
    const n = Math.min(Math.round(tickCount), TOTAL_TICKS);
    for (let i = 0; i <= n; i++) {
      const a    = START_RAD + (SWEEP_RAD / TOTAL_TICKS) * i;
      const main = i % 4 === 0;
      const o = R + 4,  inn = R - (main ? 18 : 9);
      gctx.beginPath();
      gctx.moveTo(CX + inn * Math.cos(a), CY + inn * Math.sin(a));
      gctx.lineTo(CX + o   * Math.cos(a), CY + o   * Math.sin(a));
      const inRed = i / TOTAL_TICKS > 0.82;
      gctx.strokeStyle = inRed ? 'rgba(255,60,60,0.9)' : main ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)';
      gctx.lineWidth = main ? 2 : 1;
      gctx.stroke();

      if (main) {
        const lr = R - 30;
        gctx.fillStyle = 'rgba(255,255,255,0.55)';
        gctx.font = '10px Inter,sans-serif';
        gctx.textAlign = 'center';
        gctx.textBaseline = 'middle';
        gctx.fillText(String(i / 4), CX + lr * Math.cos(a), CY + lr * Math.sin(a));
      }
    }

    /* RPM label */
    gctx.fillStyle = 'rgba(255,255,255,0.22)';
    gctx.font = '8px Inter,sans-serif';
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    gctx.fillText('RPM \xd7 100', CX, CY + R - 44);

    /* needle */
    const nLen = R - 18, tail = 20;
    gctx.beginPath();
    gctx.moveTo(CX - tail * Math.cos(needleRad), CY - tail * Math.sin(needleRad));
    gctx.lineTo(CX + nLen * Math.cos(needleRad), CY + nLen * Math.sin(needleRad));
    gctx.strokeStyle = '#c8922a';
    gctx.lineWidth = 2.5;
    gctx.lineCap = 'round';
    gctx.shadowColor = '#c8922a';
    gctx.shadowBlur  = 14;
    gctx.stroke();
    gctx.shadowBlur = 0;

    /* needle tip white glow */
    const tipX = CX + (R - 18) * Math.cos(needleRad);
    const tipY = CY + (R - 18) * Math.sin(needleRad);
    gctx.beginPath();
    gctx.arc(tipX, tipY, 2.5, 0, Math.PI * 2);
    gctx.fillStyle = 'rgba(255,255,255,0.95)';
    gctx.shadowColor = '#ffffff';
    gctx.shadowBlur = 10;
    gctx.fill();
    gctx.shadowBlur = 0;

    /* center cap */
    gctx.beginPath();
    gctx.arc(CX, CY, 10, 0, Math.PI * 2);
    gctx.fillStyle = '#c8922a';
    gctx.shadowColor = '#c8922a';
    gctx.shadowBlur  = 12;
    gctx.fill();
    gctx.shadowBlur = 0;
    gctx.beginPath();
    gctx.arc(CX, CY, 5, 0, Math.PI * 2);
    gctx.fillStyle = '#000';
    gctx.fill();
  }

  /* --- Particles canvas --- */
  const pc   = document.getElementById('splashParticles');
  const pctx = pc.getContext('2d');
  function resizePC() { pc.width = window.innerWidth; pc.height = window.innerHeight; }
  resizePC();
  window.addEventListener('resize', resizePC);

  const particles = Array.from({ length: 28 }, () => makeParticle());
  function makeParticle() {
    return {
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 70,
      y: window.innerHeight / 2 + 30,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(Math.random() * 1.8 + 0.4),
      life: Math.random(),
      maxLife: 0.55 + Math.random() * 0.45,
      size: 1 + Math.random() * 2,
    };
  }
  function drawParticles() {
    pctx.clearRect(0, 0, pc.width, pc.height);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.life -= 0.009;
      if (p.life <= 0) Object.assign(p, makeParticle(), { x: window.innerWidth / 2 + (Math.random() - 0.5) * 70, y: window.innerHeight / 2 + 30 });
      const a = Math.min(p.life / p.maxLife, 1) * 0.75;
      pctx.beginPath();
      pctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      pctx.fillStyle = `rgba(200,146,42,${a})`;
      pctx.fill();
    }
  }

  /* --- Loading text steps --- */
  const loadingSteps = ['Initializing', 'Fuel pressure nominal', 'Starting engine', 'Ready'];
  let loadingStep = -1;
  function updateProgress(t) {
    splashProgress.style.width = (Math.min(t, 1) * 100) + '%';
    const step = t < 0.3 ? 0 : t < 0.6 ? 1 : t < 0.9 ? 2 : 3;
    if (step !== loadingStep) {
      loadingStep = step;
      splashLoadingText.textContent = loadingSteps[step];
    }
  }

  /* --- Needle animation helpers --- */
  const PEAK_RAD   = (START_DEG + SWEEP_DEG * 0.93) * Math.PI / 180;
  const SETTLE_RAD = (START_DEG + SWEEP_DEG * 0.78) * Math.PI / 180;
  const BOUNCE_RAD = PEAK_RAD - (PEAK_RAD - SETTLE_RAD) * 0.28;

  function easeInOut(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }
  function easeOut(t)   { return 1 - Math.pow(1 - t, 3); }

  function getNeedle(ms) {
    if (ms < 300) return START_RAD;
    if (ms < 2100) return START_RAD + (PEAK_RAD   - START_RAD)  * easeInOut((ms - 300)  / 1800);
    if (ms < 2500) return PEAK_RAD  - (PEAK_RAD   - BOUNCE_RAD) * easeOut  ((ms - 2100) / 400);
    if (ms < 3100) return BOUNCE_RAD + (SETTLE_RAD - BOUNCE_RAD) * easeOut ((ms - 2500) / 600);
    return SETTLE_RAD;
  }
  function getTicks(ms) {
    if (ms < 150) return 0;
    return Math.min(TOTAL_TICKS, TOTAL_TICKS * (ms - 150) / 1000);
  }

  /* --- Main loop --- */
  const TOTAL_MS = 5000;
  let startTime = null, done = false;

  function exitSplash() {
    if (done) return;
    done = true;
    pageLoader.classList.add('hidden');
    setTimeout(() => {
      pageLoader.style.display = 'none';
      startHeroAnimations();
    }, 700);
  }

  splashEnter.addEventListener('click', exitSplash);

  function tick(ts) {
    if (done) return;
    if (!startTime) startTime = ts;
    const ms = ts - startTime;

    drawGauge(getNeedle(ms), getTicks(ms), ms);
    drawParticles();
    updateProgress(ms / (TOTAL_MS - 600));

    if (ms >= 3200 && !splashEnter.classList.contains('visible'))
      splashEnter.classList.add('visible');

    if (ms >= TOTAL_MS) { exitSplash(); return; }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}());

function startHeroAnimations() {
  const overlay     = document.getElementById('hero-reveal-overlay');
  const revealTitle = document.getElementById('revealCinematicTitle');
  const carGlow     = document.getElementById('heroCarGlow');

  // 1 — Cinematic model title slides in immediately
  setTimeout(() => {
    if (revealTitle) revealTitle.classList.add('in');
  }, 80);

  // 2 — Hero headlines pre-animate while overlay is still dark
  //     They are already in position when the overlay lifts (stage-curtain effect)
  animateHeadline('.hero-line-1', 1700);
  animateHeadline('.hero-line-2', 1960);

  // 3 — Start fading the dark overlay (title has been on screen ~1s)
  setTimeout(() => {
    if (overlay) overlay.classList.add('is-fading');
  }, 1050);

  // 4 — Car glow ignites as the overlay clears
  setTimeout(() => {
    if (carGlow) carGlow.classList.add('active');
  }, 2800);

  // 5 — Remove overlay from DOM, unlock scroll, show scroll hint
  //     Total overlay fade = 1050ms delay + 2800ms CSS transition ≈ 3850ms
  setTimeout(() => {
    if (overlay) overlay.classList.add('is-gone');
    document.body.style.overflow = '';
    _revealComplete = true;
    const hint = document.getElementById('scrollHint');
    if (hint && !hint.classList.contains('is-hidden')) {
      hint.classList.add('is-visible');
    }
  }, 4050);
}

function animateHeadline(selector, delay) {
  const el = document.querySelector(selector);
  if (!el) return;
  const text = el.textContent;
  el.innerHTML = '';
  el.style.overflow = 'hidden';
  el.style.display = 'block';

  const wrapper = document.createElement('span');
  wrapper.style.display = 'inline-block';
  wrapper.style.transform = 'translateY(100%)';
  wrapper.style.transition = 'transform 700ms cubic-bezier(0.23,1,0.32,1)';

  if (selector === '.hero-line-2') {
    wrapper.innerHTML = text.includes('CLASSICS')
      ? 'the <em>CLASSICS</em>'
      : text;
  } else {
    wrapper.textContent = text;
  }

  el.appendChild(wrapper);
  const actualDelay = delay !== undefined ? delay : (selector === '.hero-line-1' ? 1000 : 1200);
  setTimeout(() => { wrapper.style.transform = 'translateY(0)'; }, actualDelay);
}

/* ---- Nav scroll & smooth scroll ---- */
const nav = document.getElementById('nav');

(function initNavLinks() {
  const navLinks = nav.querySelectorAll('.nav-link[data-section]');
  const navSectionIds = Array.from(navLinks).map(a => a.dataset.section);

  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.section);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('.footer-bottom-link').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').replace('#', '');
      const target = document.getElementById(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  function updateNavActive() {
    const winH = window.innerHeight;
    let activeId = null;
    navSectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top <= winH * 0.55) activeId = id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === activeId);
    });
  }

  window.addEventListener('scroll', updateNavActive, { passive: true });
  updateNavActive();
})();

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 80);
  updateHeroScrollBar();
  updateCarFrameFromScroll();
}, { passive: true });


/* ---- Section Navigator ---- */
(function () {
  const sectionNav = document.getElementById('sectionNav');
  if (!sectionNav) return;

  const sectionIds = ['hero', 'statsBar', 'features', 'gallery', 'colorStudio'];
  const dots = sectionNav.querySelectorAll('.snav-dot');

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(sectionIds[i]);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  function updateSectionNav() {
    const winH = window.innerHeight;
    let activeIdx = 0;

    sectionIds.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top <= winH * 0.5) activeIdx = i;
    });

    dots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
  }

  window.addEventListener('scroll', updateSectionNav, { passive: true });
  updateSectionNav();

  // Reveal after the cinematic intro completes
  setTimeout(() => sectionNav.classList.add('visible'), 4300);
})();

/* ---- Hero Scroll Bar ---- */
const heroScrollFill = document.getElementById('heroScrollFill');
function updateHeroScrollBar() {
  const hero = document.getElementById('hero');
  if (!hero || !heroScrollFill) return;
  const heroScrollable = hero.offsetHeight - window.innerHeight;
  const pct = heroScrollable > 0
    ? Math.min(100, (window.scrollY / heroScrollable) * 100)
    : 0;
  heroScrollFill.style.width = pct + '%';
}

/* ---- Scroll-based Car Frame Advancement ---- */
let _hero4kActive = false;
const _heroStickyEl = document.querySelector('.hero-sticky-inner');

function updateCarFrameFromScroll() {
  if (!carAllLoaded) return;
  const hero = document.getElementById('hero');
  if (!hero) return;
  const heroScrollable = hero.offsetHeight - window.innerHeight;
  if (heroScrollable <= 0) return;
  const progress = Math.max(0, Math.min(1, window.scrollY / heroScrollable));
  /* stop at 88 % so the Mustang is always visible at the end of the scroll */
  const maxFrame = Math.floor(FRAME_CONFIG.frameCount * 0.88);
  carTargetFrame = Math.round(progress * maxFrame);

  /* Engage 4K enhancement when hero scroll reaches ~92 % */
  const should4k = progress >= 0.92;
  if (should4k !== _hero4kActive) {
    _hero4kActive = should4k;
    if (_heroStickyEl) _heroStickyEl.classList.toggle('hero-4k', should4k);
  }
}

/* ---- Particle System ---- */
const canvas = document.getElementById('particlesCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
const PARTICLE_COUNT = 80;

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}

class Particle {
  constructor() { this.reset(); }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height * (0.3 + Math.random() * 0.7);
    this.baseY = this.y;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = -(0.15 + Math.random() * 0.4);
    this.alpha = 0;
    this.targetAlpha = 0.1 + Math.random() * 0.25;
    this.size = 0.8 + Math.random() * 1.2;
    this.life = 0;
    this.maxLife = 200 + Math.random() * 300;
    // Concentrate in light beam areas
    const beamX = [0.32, 0.44, 0.57, 0.63];
    const beam = beamX[Math.floor(Math.random() * beamX.length)];
    this.x = canvas.width * beam + (Math.random() - 0.5) * 120;
  }

  update() {
    this.life++;
    this.x += this.vx;
    this.y += this.vy;
    const progress = this.life / this.maxLife;

    if (progress < 0.15) {
      this.alpha = (progress / 0.15) * this.targetAlpha;
    } else if (progress > 0.75) {
      this.alpha = ((1 - progress) / 0.25) * this.targetAlpha;
    } else {
      this.alpha = this.targetAlpha;
    }

    if (this.life >= this.maxLife || this.y < 0) this.reset();
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function initParticles() {
  resizeCanvas();
  particles = Array.from({ length: PARTICLE_COUNT }, () => {
    const p = new Particle();
    p.life = Math.floor(Math.random() * p.maxLife);
    return p;
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => { resizeCanvas(); }, { passive: true });
initParticles();
animateParticles();

/* ---- Canvas Frame Scrubber ---- */
const FRAME_CONFIG = {
  frameCount: 361,
  framePath: './frames/',
  framePrefix: 'frame_',
  frameDigits: 3,
  frameExtension: '.gif',
  scrollSensitivity: 0.15,
  lerpSpeed: 0.12,
};

const carFrames = [];
let carCurrentFrame = 0;
let carTargetFrame = 0;
let carAllLoaded = false;

const carCanvas = document.getElementById('car-canvas');
const carCtx = carCanvas ? carCanvas.getContext('2d') : null;
const preloadOverlay = document.getElementById('preload-overlay');
const preloadBar = document.getElementById('preload-bar');
const preloadText = document.getElementById('preload-text');
const carDragHint = document.getElementById('scrollHint');

function resizeCarCanvas() {
  if (!carCanvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  carCanvas.width  = Math.round(w * dpr);
  carCanvas.height = Math.round(h * dpr);
  carCanvas.style.width  = w + 'px';
  carCanvas.style.height = h + 'px';
  if (carAllLoaded) drawCarFrame(Math.round(carCurrentFrame));
}

function getCarFramePath(index) {
  const num = String(index + 1).padStart(FRAME_CONFIG.frameDigits, '0');
  return `${FRAME_CONFIG.framePath}${FRAME_CONFIG.framePrefix}${num}${FRAME_CONFIG.frameExtension}`;
}

function drawCarFrame(index) {
  if (!carCtx || !carCanvas) return;
  const i = Math.max(0, Math.min(FRAME_CONFIG.frameCount - 1, Math.round(index)));
  const img = carFrames[i];
  if (!img || !img.complete) return;

  carCtx.clearRect(0, 0, carCanvas.width, carCanvas.height);
  carCtx.imageSmoothingEnabled = true;
  carCtx.imageSmoothingQuality = 'high';

  const scale = Math.max(
    carCanvas.width / img.naturalWidth,
    carCanvas.height / img.naturalHeight
  );
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const x = (carCanvas.width - w) / 2;
  const y = (carCanvas.height - h) / 2;
  carCtx.drawImage(img, x, y, w, h);

  const progress = i / (FRAME_CONFIG.frameCount - 1);
  const revealBar = document.getElementById('reveal-progress');
  if (revealBar) revealBar.style.width = (progress * 100) + '%';
  if (carDragHint && progress > 0.05) carDragHint.classList.add('is-hidden');
}

function preloadCarFrames() {
  if (!carCanvas) return;
  let loaded = 0;

  for (let i = 0; i < FRAME_CONFIG.frameCount; i++) {
    const img = new Image();
    img.src = getCarFramePath(i);

    img.onload = () => {
      loaded++;
      const pct = Math.round((loaded / FRAME_CONFIG.frameCount) * 100);
      if (preloadBar) preloadBar.style.width = pct + '%';
      if (preloadText) preloadText.textContent = `Loading ${pct}%`;
      if (loaded === FRAME_CONFIG.frameCount) {
        carAllLoaded = true;
        if (preloadOverlay) preloadOverlay.classList.add('hidden');
        drawCarFrame(0);
        startCarRenderLoop();
      }
    };

    img.onerror = () => {
      loaded++;
      if (loaded === FRAME_CONFIG.frameCount) {
        carAllLoaded = true;
        if (preloadOverlay) preloadOverlay.classList.add('hidden');
        startCarRenderLoop();
      }
    };

    carFrames[i] = img;
  }
}

function startCarRenderLoop() {
  function loop() {
    if (Math.abs(carTargetFrame - carCurrentFrame) > 0.1) {
      carCurrentFrame += (carTargetFrame - carCurrentFrame) * FRAME_CONFIG.lerpSpeed;
      drawCarFrame(carCurrentFrame);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

if (carCanvas) {
  window.addEventListener('resize', resizeCarCanvas, { passive: true });
  resizeCarCanvas();

  carCanvas.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
  carCanvas.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));

  preloadCarFrames();
}

/* ---- Stats Counter — Scramble + Count ---- */
const SCRAMBLE_CHARS = '0123456789';

function scrambleThenCount(el, target, duration, decimal, suffix) {
  const isDecimal = decimal > 0;
  const targetStr = isDecimal ? target.toFixed(decimal) : String(Math.round(target));
  const digitCount = targetStr.replace('.', '').length;
  const scrambleDuration = 380;

  function randomDigits() {
    let s = '';
    for (let i = 0; i < digitCount; i++) {
      s += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
    }
    if (isDecimal) s = s.slice(0, digitCount - decimal) + '.' + s.slice(digitCount - decimal);
    return s;
  }

  const scrambleStart = performance.now();

  function scrambleStep(now) {
    const elapsed = now - scrambleStart;
    if (elapsed < scrambleDuration) {
      el.textContent = randomDigits() + suffix;
      requestAnimationFrame(scrambleStep);
    } else {
      const countStart = performance.now();
      function countStep(now) {
        const elapsed = now - countStart;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 4);
        const val = target * ease;
        el.textContent = isDecimal ? val.toFixed(decimal) + suffix : Math.round(val) + suffix;
        if (progress < 1) requestAnimationFrame(countStep);
      }
      requestAnimationFrame(countStep);
    }
  }

  requestAnimationFrame(scrambleStep);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bar = entry.target;
      bar.classList.add('animated');

      // Stagger-reveal each stat item
      const items = bar.querySelectorAll('.stat-item');
      items.forEach((item, i) => {
        setTimeout(() => item.classList.add('revealed'), i * 110);
      });

      // Scramble then count each number
      const numbers = bar.querySelectorAll('.stat-number');
      numbers.forEach((el, i) => {
        const target = parseFloat(el.dataset.target);
        const decimal = parseInt(el.dataset.decimal || '0');
        const suffix = el.dataset.suffix || '';
        setTimeout(() => scrambleThenCount(el, target, 1600, decimal, suffix), i * 140);
      });

      statsObserver.unobserve(bar);
    }
  });
}, { threshold: 0.3 });

const statsBar = document.getElementById('statsBar');
if (statsBar) statsObserver.observe(statsBar);

/* ---- Feature Rows Intersection ---- */
function animateCardMetric(el, target, duration) {
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * ease);
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = Math.round(target);
  }
  requestAnimationFrame(step);
}

const cardObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const rows = entry.target.querySelectorAll('.feature-row');
      rows.forEach((row, i) => {
        setTimeout(() => {
          row.classList.add('visible');
          const metricEl = row.querySelector('.metric-val');
          if (metricEl) {
            animateCardMetric(metricEl, parseFloat(metricEl.dataset.target), 1800);
          }
        }, i * 180);
      });
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

const featuresInner = document.querySelector('.features-inner');
if (featuresInner) cardObserver.observe(featuresInner);

/* ---- Subtle parallax on feature row stat numbers ---- */
document.querySelectorAll('.feature-row').forEach(row => {
  row.addEventListener('mousemove', e => {
    const rect = row.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const num = row.querySelector('.fr-number');
    if (num) num.style.transform = `translateX(${(pct - 0.5) * 6}px)`;
  });
  row.addEventListener('mouseleave', () => {
    const num = row.querySelector('.fr-number');
    if (num) num.style.transform = '';
  });
});

/* ---- Spec Row Slide-in ---- */
const specObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const rows = entry.target.querySelectorAll('.spec-row');
      rows.forEach((row, i) => {
        setTimeout(() => row.classList.add('visible'), i * 75);
      });
      specObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

const specsTable = document.querySelector('.specs-table');
if (specsTable) specObserver.observe(specsTable);

/* ---- Gallery ---- */
const galleryTrack = document.getElementById('galleryTrack');
const galleryProgressFill = document.getElementById('galleryProgressFill');
const galleryPrev = document.getElementById('galleryPrev');
const galleryNext = document.getElementById('galleryNext');
const slideCount = document.querySelectorAll('.gallery-slide').length;
let currentSlide = 0;
let autoplayTimer = null;

const galleryCurrentSlideEl = document.getElementById('galleryCurrentSlide');

function goToSlide(idx) {
  currentSlide = (idx + slideCount) % slideCount;
  if (galleryTrack) galleryTrack.style.transform = `translateX(-${currentSlide * 100}vw)`;
  if (galleryProgressFill) {
    galleryProgressFill.style.width = ((currentSlide + 1) / slideCount * 100) + '%';
  }
  if (galleryCurrentSlideEl) {
    galleryCurrentSlideEl.textContent = String(currentSlide + 1).padStart(2, '0');
  }
  /* Add active class for Ken Burns on current photo */
  document.querySelectorAll('.gallery-slide').forEach((slide, i) => {
    slide.classList.toggle('active', i === currentSlide);
  });
}

function startAutoplay() {
  clearInterval(autoplayTimer);
  autoplayTimer = setInterval(() => goToSlide(currentSlide + 1), 4000);
}

if (galleryNext) galleryNext.addEventListener('click', () => { goToSlide(currentSlide + 1); startAutoplay(); });
if (galleryPrev) galleryPrev.addEventListener('click', () => { goToSlide(currentSlide - 1); startAutoplay(); });

// Touch swipe for gallery
let touchStartX = 0;
const galleryWrapper = document.querySelector('.gallery-track-wrapper');
if (galleryWrapper) {
  galleryWrapper.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  galleryWrapper.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
      startAutoplay();
    }
  }, { passive: true });
}

// Start gallery autoplay when in view
const galleryObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) startAutoplay();
    else clearInterval(autoplayTimer);
  });
}, { threshold: 0.3 });

const gallerySection = document.getElementById('gallery');
if (gallerySection) galleryObserver.observe(gallerySection);

/* ---- Magnetic Buttons ---- */
document.querySelectorAll('.magnetic-btn').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 80;

    if (dist < maxDist) {
      const pull = (1 - dist / maxDist) * 8;
      btn.style.transform = `translate(${(dx / dist) * pull}px, ${(dy / dist) * pull}px) scale(1.02)`;
    }
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

/* ---- Section Fade-In (general) ---- */
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.section-fade-in').forEach(el => fadeObserver.observe(el));

/* ---- GSAP Premium Scroll Animations ---- */
(function initGSAPAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  /* Stats bar — staggered number rise */
  gsap.from('.stats-eyebrow', {
    scrollTrigger: { trigger: '.stats-bar', start: 'top 80%', once: true },
    opacity: 0, y: 20, duration: 0.8, ease: 'power3.out'
  });

  /* Features header clip reveal */
  gsap.from('.features-header', {
    scrollTrigger: { trigger: '.features', start: 'top 75%', once: true },
    opacity: 0, y: 50, duration: 1, ease: 'power3.out'
  });

  /* Feature rows staggered from alternate sides */
  document.querySelectorAll('.feature-row').forEach((row, i) => {
    const fromLeft = row.classList.contains('feature-row--left');
    gsap.from(row.querySelector('.fr-stat-col'), {
      scrollTrigger: { trigger: row, start: 'top 80%', once: true },
      opacity: 0,
      x: fromLeft ? -60 : 60,
      duration: 1,
      delay: 0.1,
      ease: 'power3.out'
    });
    gsap.from(row.querySelector('.fr-content-col'), {
      scrollTrigger: { trigger: row, start: 'top 80%', once: true },
      opacity: 0,
      x: fromLeft ? 60 : -60,
      duration: 1,
      delay: 0.25,
      ease: 'power3.out'
    });
  });

  /* Gallery section title */
  gsap.from('.sc-title', {
    scrollTrigger: { trigger: '.gallery', start: 'top 85%', once: true },
    opacity: 0, y: 30, duration: 0.9, ease: 'power3.out'
  });

  /* Specs header */
  gsap.from('.specs-header', {
    scrollTrigger: { trigger: '.specs', start: 'top 78%', once: true },
    opacity: 0, y: 40, duration: 0.9, ease: 'power3.out'
  });

  /* CTA — dramatic scale-from-small */
  gsap.from('.cta-title', {
    scrollTrigger: { trigger: '.cta-section', start: 'top 72%', once: true },
    opacity: 0, scale: 0.94, y: 40, duration: 1.2, ease: 'power4.out'
  });
  gsap.from('.cta-tag-row', {
    scrollTrigger: { trigger: '.cta-section', start: 'top 72%', once: true },
    opacity: 0, y: 20, duration: 0.8, delay: 0.2, ease: 'power3.out'
  });
  gsap.from('.cta-subtitle', {
    scrollTrigger: { trigger: '.cta-section', start: 'top 72%', once: true },
    opacity: 0, y: 20, duration: 0.8, delay: 0.35, ease: 'power3.out'
  });
  gsap.from('.cta-buttons', {
    scrollTrigger: { trigger: '.cta-section', start: 'top 72%', once: true },
    opacity: 0, y: 24, duration: 0.8, delay: 0.5, ease: 'power3.out'
  });
  gsap.from('.cta-specs-strip', {
    scrollTrigger: { trigger: '.cta-section', start: 'top 72%', once: true },
    opacity: 0, duration: 0.8, delay: 0.7, ease: 'power3.out'
  });

  /* Footer slide up */
  gsap.from('.footer-inner > *', {
    scrollTrigger: { trigger: '.footer', start: 'top 88%', once: true },
    opacity: 0, y: 30, duration: 0.8, stagger: 0.12, ease: 'power3.out'
  });
})();

/* ---- Section Title Clip Reveal ---- */
document.querySelectorAll('.reveal-text').forEach(el => {
  el.style.clipPath = 'inset(0 0 100% 0)';
  el.style.transition = 'clip-path 800ms cubic-bezier(0.23, 1, 0.32, 1)';

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.clipPath = 'inset(0 0 0% 0)';
        }, 100);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  revealObs.observe(el);
});

/* ---- Smooth scroll for nav links ---- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ---- Color Studio ---- */
(function initColorStudio() {
  const CS_COLORS = [
    { name: 'Highland Green', code: 'HC · 01', glow: '30, 90, 42'    },
    { name: 'Raven Black',    code: 'RB · 02', glow: '50, 50, 55'    },
    { name: 'Wimbledon White',code: 'WW · 03', glow: '200, 188, 165' },
    { name: 'Sunlit Gold',    code: 'SG · 04', glow: '184, 140, 68'  },
  ];

  const section   = document.querySelector('.color-studio');
  if (!section) return;

  const swatches  = section.querySelectorAll('.cs-swatch');
  const carImgs   = section.querySelectorAll('.cs-car-img');
  const infoCode  = document.getElementById('csInfoCode');
  const infoName  = document.getElementById('csInfoName');
  let   activeIdx = 0;
  let   busy      = false;

  function selectColor(idx) {
    if (idx === activeIdx || busy) return;
    busy = true;

    const prev = activeIdx;
    activeIdx  = idx;

    /* Swatches */
    swatches.forEach((s, i) => s.classList.toggle('cs-swatch--active', i === idx));

    /* Crossfade */
    carImgs[prev].classList.remove('cs-active');
    carImgs[idx].classList.add('cs-active');
    section.style.setProperty('--cs-glow', CS_COLORS[idx].glow);

    /* Label swap — fade out, swap text, fade in */
    infoName.style.opacity   = '0';
    infoName.style.transform = 'translateY(9px)';
    infoCode.style.opacity   = '0';
    setTimeout(() => {
      infoName.textContent     = CS_COLORS[idx].name;
      infoCode.textContent     = CS_COLORS[idx].code;
      infoName.style.opacity   = '1';
      infoName.style.transform = 'translateY(0)';
      infoCode.style.opacity   = '0.6';
    }, 260);

    setTimeout(() => { busy = false; }, 560);
  }

  swatches.forEach((swatch, i) => {
    swatch.addEventListener('click', () => selectColor(i));
    swatch.addEventListener('mouseenter', () => cursor && cursor.classList.add('expanded'));
    swatch.addEventListener('mouseleave', () => cursor && cursor.classList.remove('expanded'));
  });

  /* Keyboard: arrow keys cycle swatches when section is in view */
  document.addEventListener('keydown', e => {
    const rect = section.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.8 && rect.bottom > window.innerHeight * 0.2;
    if (!inView) return;
    if (e.key === 'ArrowRight') selectColor((activeIdx + 1) % CS_COLORS.length);
    if (e.key === 'ArrowLeft')  selectColor((activeIdx - 1 + CS_COLORS.length) % CS_COLORS.length);
  });

  /* GSAP scroll reveals */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.from('.cs-header', {
      scrollTrigger: { trigger: '.color-studio', start: 'top 78%', once: true },
      opacity: 0, y: 44, duration: 1.0, ease: 'power3.out'
    });
    gsap.from('.cs-car-stack', {
      scrollTrigger: { trigger: '.color-studio', start: 'top 72%', once: true },
      opacity: 0, scale: 0.94, duration: 1.3, delay: 0.18, ease: 'power3.out'
    });
    gsap.from('.cs-swatch', {
      scrollTrigger: { trigger: '.cs-swatches', start: 'top 90%', once: true },
      opacity: 0, y: 28, duration: 0.7, stagger: 0.1, delay: 0.4, ease: 'power3.out'
    });
    gsap.from('.cs-stage-info', {
      scrollTrigger: { trigger: '.color-studio', start: 'top 72%', once: true },
      opacity: 0, x: -20, duration: 0.9, delay: 0.5, ease: 'power3.out'
    });
  }

  /* Init glow for default color */
  section.style.setProperty('--cs-glow', CS_COLORS[0].glow);
})();

/* ---- Init ---- */
updateHeroScrollBar();
goToSlide(0);

/* ---- Scroll Hint — hidden until startHeroAnimations shows it,
        drawCarFrame hides it once frames advance                  ---- */
(function () {
  const hint = document.getElementById('scrollHint');
  if (!hint) return;
  // Safety: if page loaded mid-scroll, ensure hint stays hidden
  if (window.scrollY > 0) hint.classList.add('is-hidden');
})();
