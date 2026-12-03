// Remember an explicit language choice so the English page does not send Turkish browsers back to /tr/.
for (const a of document.querySelectorAll('a[hreflang]')) {
  a.addEventListener('click', () => {
    try { localStorage.setItem('lumoza-lang', a.getAttribute('hreflang')); } catch {}
  });
}

// The only script: each game's two screens can be swapped for the next pair.
// Without it the page shows the first two screens and everything else works.
for (const game of document.querySelectorAll('.game[data-screens]')) {
  const screens = JSON.parse(game.dataset.screens);
  const shots = [...game.querySelectorAll('[data-shot]')];
  const button = game.querySelector('[data-next]');
  if (!button || shots.length < 2 || screens.length < 3) continue;
  let index = 0;
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  game.querySelector('.actions').append(live);
  const pair = () => {
    const shown = shots.map((_, i) => ((index + i) % screens.length) + 1);
    const list = shown.slice(0, -1).join(', ') + (document.documentElement.lang === 'tr' ? ' ve ' : ' and ') + shown.at(-1);
    return document.documentElement.lang === 'tr' ? `${list}. ekran, toplam ${screens.length}` : `Screens ${list} of ${screens.length}`;
  };
  // Fetch the other screens only when someone shows interest in the button.
  const warm = () => { for (const s of screens) new Image().src = s.src; };
  button.addEventListener('pointerenter', warm, { once: true });
  button.addEventListener('focus', warm, { once: true });
  button.addEventListener('click', () => {
    index = (index + 1) % screens.length;
    shots.forEach((img, i) => {
      const next = screens[(index + i) % screens.length];
      img.classList.add('is-out');
      setTimeout(() => {
        img.src = next.src;
        img.alt = next.alt;
        img.classList.remove('is-out');
      }, 180);
    });
    live.textContent = pair();
  });
}

// ---------------------------------------------------------------------------
// Motion layer. Every part checks its library and reduced motion first, so the page
// still works, unchanged, when a script fails to load or the visitor prefers less motion.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Moving things only move while they are on screen: ambient layers pause off screen, and the gameplay clip
// is only downloaded and played when its window comes into view and motion is on. A switch in the footer pauses all of it (WCAG 2.2.2).
const root = document.documentElement;
const stillNow = () => calm || !!root.dataset.still;
const videos = [...document.querySelectorAll('video[data-autoplay]')];
const syncVideo = (v) => { if (!stillNow() && v.closest('.exhibit:not(.is-off)')) v.play().catch(() => {}); else v.pause(); };
if ('IntersectionObserver' in window) {
  const watch = new IntersectionObserver((entries) => {
    for (const e of entries) {
      e.target.classList.toggle('is-off', !e.isIntersecting);
      for (const v of e.target.querySelectorAll('video')) syncVideo(v);
    }
  }, { rootMargin: '200px 0px' });
  for (const el of document.querySelectorAll('.hero, .exhibit')) watch.observe(el);
}
const toggle = document.querySelector('[data-motion]');
if (toggle) {
  const paint = () => { const still = !!root.dataset.still; toggle.setAttribute('aria-pressed', String(still)); toggle.textContent = still ? toggle.dataset.on : toggle.dataset.off; };
  paint();
  toggle.addEventListener('click', () => {
    if (root.dataset.still) { delete root.dataset.still; try { localStorage.removeItem('lumoza-still'); } catch (e) {} }
    else { root.dataset.still = '1'; try { localStorage.setItem('lumoza-still', '1'); } catch (e) {} }
    paint();
    videos.forEach(syncVideo);
    dispatchEvent(new Event('lumoza-motion'));
  });
}


// GSAP only for browsers without CSS scroll timelines (Firefox today). Chrome and Safari do the torn names
// and the falling screens in CSS, so they never download it.
const loadScript = (src) => new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s); });
if (!calm && !CSS.supports('animation-timeline', 'view()')) {
  loadScript('/assets/vendor/gsap.min.js').then(() => loadScript('/assets/vendor/ScrollTrigger.min.js')).then(() => {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    for (const game of document.querySelectorAll('.exhibit')) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: game, start: 'top bottom', end: 'bottom top', scrub: true } });
      tl.fromTo(game.querySelector('.tear-a'), { x: '-4vw' }, { x: 0, ease: 'none', duration: 0.45 }, 0)
        .to(game.querySelector('.tear-a'), { x: '-4vw', ease: 'none', duration: 0.45 }, 0.55)
        .fromTo(game.querySelector('.tear-b'), { x: '4vw' }, { x: 0, ease: 'none', duration: 0.45 }, 0)
        .to(game.querySelector('.tear-b'), { x: '4vw', ease: 'none', duration: 0.45 }, 0.55);
      [...game.querySelectorAll('.media > *')].forEach((el, i) => {
        const fall = -(innerWidth <= 640 ? 3 + i * 3 : 12 + i * 10) * innerHeight / 100;
        tl.fromTo(el, { y: fall }, { y: 0, ease: 'none', duration: 0.45 }, 0).to(el, { y: fall * -0.35, ease: 'none', duration: 0.45 }, 0.55);
      });
    }
  }).catch(() => {});
}

// The hanging card is a small pendulum: it sways on its own and can be grabbed and thrown.
// A few lines of physics instead of a physics engine, and it only runs while the hero is on screen.
const stage = document.querySelector('.hero-stage');
const badge = stage && stage.querySelector('.badge');
if (!calm && stage && badge) {
  const card = badge.querySelector('.card');
  const svgNS = 'http://www.w3.org/2000/svg';
  const line = document.createElementNS(svgNS, 'svg');
  line.setAttribute('class', 'cord-line');
  line.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svgNS, 'line');
  line.append(path);
  let w, h, cord, ax, theta = 0.12, omega = 0, grab = null, running = false, visible = false, last = 0, t = 0;

  const build = () => {
    stage.classList.remove('is-physics');
    card.style.width = ''; card.style.transform = '';
    w = card.offsetWidth; h = card.offsetHeight;
    cord = badge.querySelector('.cord').offsetHeight + badge.querySelector('.clip').offsetHeight;
    ax = stage.clientWidth / 2;
    card.style.width = w + 'px';
    stage.classList.add('is-physics');
    if (!line.isConnected) stage.append(line);
  };
  const draw = () => {
    const s = Math.sin(theta), c = Math.cos(theta);
    const tx = ax + cord * s, ty = cord * c;              // where the cord meets the card
    const cx = tx + (h / 2) * s, cy = ty + (h / 2) * c;    // the card's centre
    card.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) rotate(${-theta}rad)`;
    path.setAttribute('x1', ax); path.setAttribute('y1', 0);
    path.setAttribute('x2', tx); path.setAttribute('y2', ty);
  };
  const step = (now) => {
    if (!running) return;
    const dt = Math.min(0.033, (now - (last || now)) / 1000) || 0.016; last = now; t += dt;
    if (!grab) {
      const L = (cord + h / 2) / 160;                      // metres-ish, tuned for a gentle period
      const breeze = 0.35 * Math.sin(t * 1.1);             // keeps it swaying a little on its own
      omega += (-(9.8 / L) * Math.sin(theta) - 0.9 * omega + breeze) * dt;
      theta += omega * dt;
      if (Math.abs(theta) > 0.9) { theta = Math.sign(theta) * 0.9; omega *= -0.35; }   // a soft stop, so a hard throw never flings it off screen
    }
    draw();
    requestAnimationFrame(step);
  };
  const sync = () => {
    const go = visible && !document.documentElement.dataset.still;
    if (go && !running) { running = true; last = 0; requestAnimationFrame(step); } else if (!go) running = false;
  };
  const angleAt = (e) => { const r = stage.getBoundingClientRect(); return Math.max(-0.9, Math.min(0.9, Math.atan2(e.clientX - r.left - ax, Math.max(20, e.clientY - r.top)))); };
  card.addEventListener('pointerdown', (e) => { grab = { a: theta, at: performance.now() }; omega = 0; card.setPointerCapture(e.pointerId); card.classList.add('is-grabbed'); });
  card.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const a = angleAt(e), now = performance.now();
    omega = (a - grab.a) / Math.max(0.008, (now - grab.at) / 1000);
    grab = { a, at: now }; theta = a;
    if (!running) draw();
  });
  const release = () => { if (grab) { grab = null; omega = Math.max(-3.5, Math.min(3.5, omega)); card.classList.remove('is-grabbed'); } };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);

  const start = () => {
    build();
    if (w > stage.clientWidth * 0.8) { stage.classList.remove('is-physics'); card.style.width = ''; return setTimeout(start, 300); }
    draw();
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(stage);
  };
  addEventListener('lumoza-motion', sync);
  const ready = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true });
  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (w) { build(); draw(); } }, 200); });
}
