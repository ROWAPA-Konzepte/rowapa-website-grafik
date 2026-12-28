/* Karten, die sich in Punkte auflösen (ab 1.70.0), zuerst auf «Anker»: data-grafik="karten" am Raster, je Karte [data-karten="karte"],
   data-ziel = CSS-Auswahl des Punktbilds im Kostenrechner darunter (Standard [data-rechner="bild"]).
   Ab 1.77.0 auch auf «Kompass»: Ist das Ziel kein Punktbild, liefert es seine Landepunkte selbst (ziel.kartenPunkte(), siehe
   leistung() in loesungswelt.js). Dort sammeln sich die Punkte zur Kompassrose.
   Beim Weiterscrollen lösen sich alle Karten gleichzeitig auf. Ein Teil der Punkte fliegt in den Kostenrechner und bildet dort die
   Menschen, um die es geht: volle Punkte bleiben, leere Kreise gehen. Zurückscrollen setzt alles wieder zusammen.
   Auf dem Handy löst sich jede Karte einzeln auf, aus der letzten entsteht das Punktbild.
   Ohne Skript und bei «Bewegung reduzieren» stehen Karten und Punktbild ruhig da. */
import { reduziert, clamp, lerp, easeInOut, takt, sichtbar } from './util.js';

const KREIS = Math.PI * 2, R = 6;
/* je Ton: auf dem Foto, auf weissem Grund, im dunklen Feld des Rechners */
const TON = [['#FFFFFF', '#1D3149', '#A0C4DF'], ['#FFFFFF', '#486EA3', '#A0C4DF'], ['#A0C4DF', '#A0C4DF', '#A0C4DF'], ['#AA1351', '#AA1351', '#A0C4DF']];

export function karten(el) {
  if (reduziert()) return;
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const ziel = document.querySelector(el.getAttribute('data-ziel') || '[data-rechner="bild"]'), foto = el.closest('section'), feld = ziel && ziel.parentElement;
  const B = [...el.querySelectorAll('[data-karten="karte"]')].map(b => ({ b, P: [], v: 0, c: 0, m: -1 }));
  if (!B.length) return;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 });
  document.body.appendChild(c);
  let W = 0, H = 0, voll = false, K = [], reihe = true;
  const legen = () => {
    const s = Math.min(devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth; H = innerHeight; c.width = W * s; c.height = H * s; x.setTransform(s, 0, 0, s, 0, 0);
    reihe = B.length < 2 || B[1].b.offsetTop === B[0].b.offsetTop;
    B.forEach(o => {
      const w = o.b.offsetWidth, h = o.b.offsetHeight;
      o.P = []; o.m = -1;
      for (let a = R / 2; a < h; a += R) for (let e = R / 2; e < w; e += R) {
        const z = r();
        o.P.push({ x: e - w / 2, y: a - h / 2, d: (e / w) * .42 + (a / h) * .58, w: r(), c: z < .5 ? 0 : z < .82 ? 1 : z < .95 ? 2 : 3, dx: (r() - .45) * 150, dy: (r() - .35) * 130, g: 1.2 + r() * .9, a: .45 + r() * .55, b: (r() - .5) * 120, k: r(), u: r() * KREIS, q: Math.sqrt(r()) });
      }
    });
  };
  /* Kreise des Rechners, so wie er sie gerade zeichnet */
  const kreise = () => { K = ziel && ziel.kartenPunkte ? ziel.kartenPunkte() : ziel ? [...ziel.querySelectorAll('circle')].map(k => ({ x: +k.getAttribute('cx'), y: +k.getAttribute('cy'), r: +k.getAttribute('r'), leer: k.getAttribute('fill') === 'none' })) : []; };
  const maske = (o, k) => {
    if (Math.abs(o.v - o.m) < .002) return;
    o.m = o.v;
    o.b.style.webkitMaskImage = o.b.style.maskImage = o.v <= .01 ? '' : `linear-gradient(138deg,#000 ${((k - .1) * 100).toFixed(1)}%,transparent ${((k + .03) * 100).toFixed(1)}%)`;
    o.b.style.visibility = k < -.03 ? 'hidden' : '';
  };
  const male = () => {
    if (voll) { x.clearRect(0, 0, W, H); voll = false; }
    const t = ziel && ziel.getBoundingClientRect(), f = feld && !ziel.kartenPunkte && feld.getBoundingClientRect(), kante = foto.getBoundingClientRect().bottom, S = [];
    B.forEach(o => {
      const k = 1.06 - o.v * 1.7;
      maske(o, k);
      if (o.v <= .01 || o.c >= 1) return;
      const q = o.b.getBoundingClientRect(), mx = q.left + q.width / 2, my = q.top + q.height / 2, aus = 1 - clamp((o.c - .86) / .14, 0, 1);
      for (const e of o.P) {
        const d = Math.min((e.d - k + .07) / .6, 1);
        if (d <= 0) continue;
        const fliegt = o.f && K.length && e.w < .4, u = fliegt && o.c ? easeInOut(clamp((o.c - e.w * .28) / .66, 0, 1)) : 0, s = d * (2 - d);
        const a = Math.min(1, d * 7) * lerp(1, e.a, d) * aus * (fliegt ? 1 : clamp(1.15 - d, 0, 1));
        if (a < .03) continue;
        let hauch = 1, px = mx + e.x + e.dx * s, py = my + e.y + e.dy * s;
        if (u) {
          if (!reihe) hauch = 1 - .8 * Math.sin(Math.min(1, u * 1.15) * Math.PI); /* Handy: der Flug geht über Text, darum nur ein Hauch */
          const z = K[Math.floor(e.k * K.length)], n = z.leer ? z.r : z.r * e.q;
          px = lerp(px, t.left + z.x + Math.cos(e.u) * n, u) + Math.sin(u * Math.PI) * e.b; py = lerp(py, t.top + z.y + Math.sin(e.u) * n, u);
        }
        if (py < -4 || py > H + 4) continue;
        const ort = py < kante ? 0 : f && px > f.left && px < f.right && py > f.top && py < f.bottom ? 2 : 1;
        S.push([e.c * 3 + ort, px, py, e.g, a * Math.max(.12, hauch)]);
      }
    });
    if (!S.length) return;
    voll = true;
    S.sort((a, b) => a[0] - b[0]);
    let n = -1;
    for (const p of S) { if (p[0] !== n) { n = p[0]; x.fillStyle = TON[n / 3 | 0][n % 3]; } x.globalAlpha = p[4]; x.beginPath(); x.arc(p[1], p[2], p[3], 0, KREIS); x.fill(); }
    x.globalAlpha = 1;
  };
  const rest = () => Math.max(0, ziel.getBoundingClientRect().top - innerHeight * .5);
  const stand = o => {
    const h = innerHeight, q = o.b.getBoundingClientRect(), a = h * .5 - q.top - q.height / 2;
    o.f = !!ziel && (reihe || o === B[B.length - 1]);
    if (a <= 0) return 0;
    return clamp(o.f ? a / Math.max(1, a + rest()) : a / (h * .4), 0, 1);
  };
  let erst = true, da = 0;
  const lauf = () => {
    B.forEach(o => {
      const z = stand(o);
      o.z = erst ? z : lerp(o.z, z, .16); if (Math.abs(o.z - z) < .001) o.z = z;
      if (o.f) { if (!o.c || !K.length) kreise(); o.v = clamp(o.z / .4, 0, 1); o.c = clamp((o.z - .22) / .78, 0, 1); } else { o.v = o.z; o.c = 0; }
    });
    const l = B[B.length - 1];
    if (ziel) { const g = l.f ? clamp((l.c - .86) / .14, 0, 1) : 1; ziel.style.opacity = g === 1 ? '' : g.toFixed(2); }
    erst = false; male();
    if (!da) { x.clearRect(0, 0, W, H); voll = false; if (ziel) ziel.style.opacity = ''; }
    return da > 0;
  };
  legen(); lauf();
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; legen(); lauf(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { legen(); lauf(); });
  const drin = new Set();
  [el, ziel].filter(Boolean).forEach(e => sichtbar(e, s => { s ? drin.add(e) : drin.delete(e); const vor = da; da = drin.size; if (da && !vor) { erst = true; takt(lauf); } }, '150px'));
}
