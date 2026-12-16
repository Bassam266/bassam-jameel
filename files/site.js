/* ============================================================
   BASSAM JAMEEL — SITE SCRIPT (redesign)
   ============================================================ */

/* footer year */
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

/* mobile menu */
const menuBtn = document.querySelector('.menu');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
}

/* ============================================================
   HOME FIGURE — Fabry–Pérot sensor transfer function.
   Reflectivity R(φ) = F·sin²φ / (1 + F·sin²φ). The sensor is biased
   on the steepest slope of a fringe; an incoming acoustic wave shifts
   the phase a little, and the reflected intensity follows (right panel).
   ============================================================ */
(function () {
  const svg = document.getElementById('fp');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const css = getComputedStyle(document.documentElement);
  const INK = css.getPropertyValue('--ink').trim();
  const MUTED = css.getPropertyValue('--graphite').trim();
  const RULE = css.getPropertyValue('--rule').trim();
  const ACCENT = css.getPropertyValue('--cobalt').trim();

  const F = 9;                                   // coefficient of finesse
  const R = p => F * Math.sin(p) ** 2 / (1 + F * Math.sin(p) ** 2);
  // steepest slope of the falling edge, just before the dip at φ = π
  const bias = Math.PI - Math.atan(1 / Math.sqrt(F)) * 0.95;
  const AMP = 0.11;                              // acoustic phase excursion

  // plot geometry (viewBox units)
  const W = 560, H = 300;
  const P = { x: 46, y: 20, w: 330, h: 230 };    // main plot
  const S = { x: 410, y: 20, w: 130, h: 230 };   // signal panel
  const phi0 = Math.PI * 0.45, phi1 = Math.PI * 1.55;
  const X = p => P.x + (p - phi0) / (phi1 - phi0) * P.w;
  const Y = r => P.y + (1 - r) * P.h;

  const el = (tag, attrs, parent = svg) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  const text = (x, y, s, attrs = {}) => {
    const t = el('text', { x, y, fill: MUTED, 'font-family': 'IBM Plex Mono, monospace', 'font-size': 11, ...attrs });
    t.textContent = s;
    return t;
  };

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  // axes
  el('path', { d: `M${P.x} ${P.y} V${P.y + P.h} H${P.x + P.w}`, stroke: INK, fill: 'none', 'stroke-width': 1 });
  text(P.x + P.w, P.y + P.h + 20, 'wavelength λ →', { 'text-anchor': 'end' });
  text(P.x - 10, P.y + 4, '1', { 'text-anchor': 'end' });
  text(P.x - 10, P.y + P.h + 4, '0', { 'text-anchor': 'end' });
  const yl = text(14, P.y + P.h / 2, 'reflectivity R', { 'text-anchor': 'middle' });
  yl.setAttribute('transform', `rotate(-90 14 ${P.y + P.h / 2})`);

  // fringe
  let d = '';
  for (let i = 0; i <= 200; i++) {
    const p = phi0 + (phi1 - phi0) * i / 200;
    d += (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(R(p)).toFixed(1);
  }
  el('path', { d, stroke: INK, fill: 'none', 'stroke-width': 1.8 });

  // operating range on the slope
  el('path', { d: `M${X(bias - AMP)} ${P.y + P.h} V${P.y + P.h - 6} M${X(bias + AMP)} ${P.y + P.h} V${P.y + P.h - 6}`, stroke: ACCENT, 'stroke-width': 1.5 });

  // moving bias point + guides
  const gx = el('line', { stroke: ACCENT, 'stroke-dasharray': '3 3', 'stroke-width': 1 });
  const gy = el('line', { stroke: ACCENT, 'stroke-dasharray': '3 3', 'stroke-width': 1 });
  const dot = el('circle', { r: 5, fill: ACCENT });
  const lab = text(0, 0, 'bias point', { fill: ACCENT });

  // signal panel: reflected intensity vs time
  el('rect', { x: S.x, y: S.y, width: S.w, height: S.h, fill: 'none', stroke: RULE });
  text(S.x, S.y + S.h + 20, 'reflected light, t →');
  const sig = el('path', { stroke: ACCENT, fill: 'none', 'stroke-width': 1.6 });
  el('line', { x1: P.x + P.w, x2: S.x, y1: Y(R(bias)), y2: Y(R(bias)), stroke: RULE, 'stroke-dasharray': '2 4' });

  const N = 90, hist = new Array(N).fill(R(bias));
  function frame(t) {
    const p = bias + AMP * Math.sin(t / 260);
    const r = R(p), x = X(p), y = Y(r);
    gx.setAttribute('x1', x); gx.setAttribute('x2', x); gx.setAttribute('y1', y); gx.setAttribute('y2', P.y + P.h);
    gy.setAttribute('x1', x); gy.setAttribute('x2', P.x + P.w); gy.setAttribute('y1', y); gy.setAttribute('y2', y);
    dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    lab.setAttribute('x', X(bias) - 92); lab.setAttribute('y', Y(R(bias)) + 4);
    hist.push(r); hist.shift();
    let s = '';
    hist.forEach((v, i) => { s += (i ? 'L' : 'M') + (S.x + 6 + i * (S.w - 12) / (N - 1)).toFixed(1) + ' ' + Y(v).toFixed(1); });
    sig.setAttribute('d', s);
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    for (let i = 0; i < N; i++) { hist.push(R(bias + AMP * Math.sin(i / 6))); hist.shift(); }
    frame(0);
  } else {
    const loop = ts => { frame(ts); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
