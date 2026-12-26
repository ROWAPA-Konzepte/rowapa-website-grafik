/* Profil (ab 1.66.0 neu): Punkte werden zu einem Profil auf dem Tablet, zuerst auf «Anker».
   data-grafik="profil-szene"  Header: zwei Punktfiguren (Bild) mit einem Tablet dazwischen. Die Karten [data-profil="teil"] setzen
                               sich einmal zusammen, danach fliessen ruhig Punkte von beiden Personen ins Tablet.
   data-grafik="profil-lose"   Blätter: Je Feld [data-profil="blatt"] löst sich das Papier (.pr-bogen_papier) beim Scrollen von unten
                               rechts her in Punkte auf, rückwärts setzt es sich wieder zusammen.
   data-grafik="profil"        Kernszene an der Section. Darin:
   - [data-profil="buehne"]    bleibt am Computer stehen, solange der Abschnitt läuft
   - [data-profil="schritt"]   Text je Phase (aktiv: heller Titel und Linie in Sea Cliff)
   - [data-profil="stapel"]    Feld um das Tablet [data-profil="tablet"]
   - [data-profil="platz"]     Platz auf dem Tablet, je Phase einer, mit der Karte [data-profil="ebene"]: Punkte fliegen ein und werden zur Karte
   - [data-profil="schluss"]   Satz, der am Ende erscheint
   - [data-profil="linie"]     leeres Feld: hier zeichnet das Skript die Entwicklungskurve mit einem Punkt je Phase
   Auf Tablet und Handy steht nichts still; das Tablet füllt sich beim Vorbeiscrollen.
   Ohne Skript und bei «Bewegung reduzieren» steht alles fertig da; die Blätter sind dann zum Teil aufgelöst. */
import { reduziert, clamp, easeOut, easeInOut, lerp, takt, sichtbar } from './util.js';

const LINIE = 'M2 62 C40 61 70 56 100 50 S170 38 200 28 S260 12 298 5';
const NS = 'http://www.w3.org/2000/svg';
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const KREIS = Math.PI * 2;

function kurven(root) {
  return [...root.querySelectorAll('[data-profil="linie"]')].map(f => {
    f.style.position = 'relative';
    f.innerHTML = '<svg viewBox="0 0 300 72" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style="display:block;overflow:visible"><path d="M2 70H298" stroke="#E8E9E9" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    const p = document.createElementNS(NS, 'path');
    Object.entries({ d: LINIE, fill: 'none', stroke: '#486EA3', 'stroke-width': 3, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }).forEach(([k, v]) => p.setAttribute(k, v));
    f.firstChild.appendChild(p);
    const L = p.getTotalLength(), P = [50, 150, 250].map(x => {
      let a = 0, b = L;
      for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (p.getPointAtLength(m).x < x) a = m; else b = m; }
      const d = document.createElement('div');
      Object.assign(d.style, { position: 'absolute', left: x / 3 + '%', top: p.getPointAtLength(a).y / .72 + '%', width: '10px', height: '10px', margin: '-5px 0 0 -5px', borderRadius: '50%', background: '#AA1351', boxShadow: '0 0 0 2px #fff' });
      f.appendChild(d); return d;
    });
    return t => {
      p.style.clipPath = t >= 1 ? '' : 'inset(-10px ' + (100 - 100 * t).toFixed(1) + '% -10px -4px)';
      P.forEach((d, i) => { d.style.transform = 'scale(' + easeOut(clamp((t - (i * 2 + 1) / 6) / .12, 0, 1)).toFixed(2) + ')'; });
    };
  });
}

/* Zeichenfläche über el, ringsum um rand Pixel grösser */
function flaeche(el, rand, vor) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), o = { c, x, w: 0, h: 0, rand };
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { position: 'absolute', left: -rand + 'px', top: -rand + 'px', pointerEvents: 'none', maxWidth: 'none' });
  el.insertBefore(c, vor || null);
  o.messen = () => {
    const s = Math.min(devicePixelRatio || 1, 2);
    o.w = el.offsetWidth; o.h = el.offsetHeight;
    c.width = (o.w + 2 * rand) * s; c.height = (o.h + 2 * rand) * s;
    c.style.width = o.w + 2 * rand + 'px'; c.style.height = o.h + 2 * rand + 'px';
    x.setTransform(s, 0, 0, s, rand * s, rand * s);
  };
  o.leer = () => x.clearRect(-rand, -rand, o.w + 2 * rand, o.h + 2 * rand);
  o.messen();
  return o;
}

function szene(el) {
  const tab = el.querySelector('[data-profil="tablet"]'), mitte = tab && tab.parentElement, T = [...el.querySelectorAll('[data-profil="teil"]')], K = kurven(el);
  if (!tab || reduziert()) return;
  const W = [...tab.querySelectorAll('.pr-balken_wert')], r = zufall(11);
  W.forEach(w => { w.style.transformOrigin = '0 50%'; });
  tab.style.transformOrigin = '50% 60%';
  const F = flaeche(el, 0, mitte);
  /* Punkte fliessen von der Brust beider Figuren ins Tablet */
  const N = innerWidth < 700 ? 26 : 44;
  const D = Array.from({ length: N * 2 }, (_, i) => ({ li: i < N, u: r(), v: 1 / (5.5 + r() * 4), y0: .5 + r() * .24, y1: .46 + r() * .34, b: (r() - .5) * .1, g: .8 + r() * 1, h: r() < .25 }));
  let t0 = 0, vor = 0, da = false, zeit = 0;
  const lauf = t => {
    t0 = t0 || t;
    const s = (t - t0) / 1000, dt = vor ? Math.min((t - vor) / 1000, .05) : 0; vor = t; zeit += dt;
    if (s < 5.2) {
      const g = easeOut(clamp((s - .2) / 2.2, 0, 1));
      tab.style.opacity = clamp((s - .2) / .7, 0, 1);
      tab.style.transform = `translate(0,${(40 * (1 - g)).toFixed(1)}px) rotateY(${(-24 * (1 - g)).toFixed(2)}deg) rotateX(${(10 * (1 - g)).toFixed(2)}deg)`;
      T.forEach((e, i) => { const a = clamp((s - 1 - i * .35) / .9, 0, 1), u = 1 - easeInOut(a); e.style.opacity = clamp(a * 2, 0, 1); e.style.transform = u ? `translate(${(i % 2 ? 34 : -34) * u}px,${14 * u}px)` : ''; });
      W.forEach((w, i) => { w.style.transform = `scaleX(${easeOut(clamp((s - 2 - i * .15) / 1, 0, 1)).toFixed(3)})`; });
      K.forEach(k => k(easeInOut(clamp((s - 2.6) / 1.8, 0, 1))));
    }
    const { x, w, h } = F, an = clamp((s - 1.2) / 1.2, 0, 1), H = (el.firstElementChild.offsetHeight || h);
    F.leer();
    D.forEach(d => {
      d.u += dt * d.v; if (d.u > 1) d.u -= 1;
      const u = d.u, e = u * u * (3 - 2 * u), X = d.li ? lerp(.27, .42, e) : lerp(.76, .6, e), Y = lerp(d.y0, d.y1, e) + d.b * Math.sin(u * Math.PI);
      x.globalAlpha = an * Math.sin(u * Math.PI) * (d.h ? 1 : .75);
      x.fillStyle = d.h ? '#fff' : '#A0C4DF';
      x.beginPath(); x.arc(X * w, Y * H, d.g * (w > 500 ? 1.25 : 1), 0, KREIS); x.fill();
    });
    return da;
  };
  T.forEach(e => { e.style.opacity = 0; }); tab.style.opacity = 0;
  addEventListener('resize', () => { if (el.offsetWidth !== F.w) F.messen(); });
  sichtbar(el, s => { if (s && !da) { da = true; vor = 0; if (!F.h || F.h !== el.offsetHeight) F.messen(); takt(lauf); } da = s; }, '60px');
}

/* Blätter: Rasterpunkte über dem Papier; hinter der wandernden Kante löst sich das Papier auf, seine Punkte treiben nach rechts unten weg */
const TON = ['#486EA3', '#A0C4DF', '#1D3149', '#AA1351'];
function lose(el) {
  const r = zufall(7);
  const B = [...el.querySelectorAll('[data-profil="blatt"]')].map(b => {
    const p = b.querySelector('.pr-bogen_papier');
    return p && { b, p, F: flaeche(b, 0), P: [], p0: -1 };
  }).filter(Boolean);
  B.forEach(o => { const c = o.F.c; c.remove(); o.F = flaeche(o.b, 90); });
  const legen = () => B.forEach(o => {
    o.F.messen(); o.P = []; o.p0 = -1;
    const { w, h } = o.F, R = 5.5;
    for (let y = R / 2; y < h; y += R) for (let x = R / 2; x < w; x += R) {
      const z = r();
      o.P.push({ x, y, d: (x / w) * .42 + (y / h) * .58, w: r(), c: z < .5 ? 0 : z < .84 ? 1 : z < .955 ? 2 : 3, dx: 20 + r() * 90, dy: (r() - .3) * 70, g: 1.3 + r() * .8 });
    }
  });
  const zeichne = (o, v) => {
    if (Math.abs(v - o.p0) < .002) return;
    o.p0 = v;
    const k = 1.06 - v * .62, m = v <= .01 ? '' : `linear-gradient(138deg,#000 ${((k - .1) * 100).toFixed(1)}%,transparent ${((k + .03) * 100).toFixed(1)}%)`;
    o.p.style.webkitMaskImage = o.p.style.maskImage = m;
    const { x } = o.F; o.F.leer();
    if (v <= .01) return;
    TON.forEach((ton, n) => {
      x.fillStyle = ton;
      for (const q of o.P) {
        if (q.c !== n) continue;
        const d = (q.d - k + .07) / .5;
        if (d <= 0 || q.w > 1.02 - d * .85) continue;
        const e = d * d * 1.5, a = Math.min(1, d * 7) * clamp(1.15 - d, 0, 1);
        if (a < .03) continue;
        x.globalAlpha = a; x.beginPath(); x.arc(q.x + q.dx * e, q.y + q.dy * e, q.g * (1 - d * .35), 0, KREIS); x.fill();
      }
    });
    x.globalAlpha = 1;
  };
  legen();
  let breite = innerWidth;
  if (reduziert()) { const f = () => B.forEach(o => zeichne(o, .72)); f(); addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; legen(); f(); } }); return; }
  let da = false; const V = B.map(() => -1);
  const lauf = () => {
    B.forEach((o, i) => {
      const q = o.b.parentElement.getBoundingClientRect(), z = clamp((innerHeight * .62 - q.top - (innerWidth > 767 ? i * 26 : 0)) / (innerHeight * .5), 0, 1);
      V[i] = V[i] < 0 ? z : lerp(V[i], z, .12);
      zeichne(o, V[i]);
    });
    return da;
  };
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; legen(); } });
  sichtbar(el, s => { if (s && !da) { da = true; takt(lauf); } da = s; }, '100px');
}

function kern(sec) {
  const wahl = n => sec.querySelector('[data-profil="' + n + '"]'), alle = n => [...sec.querySelectorAll('[data-profil="' + n + '"]')];
  const buehne = wahl('buehne'), feld = wahl('stapel'), tab = wahl('tablet'), schluss = wahl('schluss');
  const S = alle('schritt'), O = alle('platz'), E = O.map(o => o.querySelector('[data-profil="ebene"]')), n = O.length;
  if (!buehne || !feld || !tab || !n || E.some(e => !e)) return;
  const K = E.map(e => kurven(e)), W = E.map(e => [...e.querySelectorAll('.pr-balken_wert')]);
  if (reduziert()) return;
  W.flat().forEach(w => { w.style.transformOrigin = '0 50%'; });
  const r = zufall(5), RAND = 200;
  const R = O.map(o => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'absolute', inset: '0', borderRadius: '8px', border: '1px dashed rgba(72,110,163,.55)', boxSizing: 'border-box' });
    o.insertBefore(d, o.firstChild); o.querySelector('[data-profil="ebene"]').style.position = 'relative';
    return d;
  });
  feld.style.zIndex = '1'; tab.style.transformOrigin = '50% 50%';
  const F = flaeche(tab, RAND);
  if (getComputedStyle(tab).position === 'static') tab.style.position = 'relative';
  let P = [], fest = false, q = -1, da = false, akt = -2;
  /* Ziel: Raster über jeder Karte; Start: lose von links oben, dort lagen die Blätter */
  const legen = () => {
    F.messen();
    const versatz = e => { let x = 0, y = 0; for (let k = e; k && k !== tab; k = k.offsetParent) { x += k.offsetLeft; y += k.offsetTop; } return [x, y]; };
    P = O.map(o => {
      const [ox, oy] = versatz(o), w = o.offsetWidth, h = o.offsetHeight, R = w * h > 60000 ? 11 : 9, L = [];
      for (let y = 6; y < h - 3; y += R) for (let x = 6; x < w - 3; x += R) {
        const z = r();
        L.push({ x: ox + x, y: oy + y, sx: ox + x - 60 - r() * 260, sy: oy + y - 40 - r() * 240, v: r() * .35, g: 1.4 + r() * .9, c: z < .5 ? '#A0C4DF' : z < .86 ? '#486EA3' : z < .96 ? '#fff' : '#AA1351' });
      }
      return L;
    });
  };
  const setze = () => {
    const ein = easeOut(clamp(q / (n - .2), 0, 1));
    tab.style.transform = `rotateY(${(-15 * (1 - ein)).toFixed(2)}deg) rotateX(${(5 * (1 - ein)).toFixed(2)}deg) scale(${lerp(.95, 1, ein).toFixed(3)})`;
    F.leer();
    E.forEach((e, i) => {
      const a = clamp((q - i + .08) / .72, 0, 1), k = clamp((a - .62) / .3, 0, 1);
      e.style.opacity = k.toFixed(2);
      e.style.transform = k < 1 ? `scale(${lerp(.97, 1, k).toFixed(3)})` : '';
      R[i].style.opacity = (1 - k).toFixed(2);
      W[i].forEach((w, j) => { w.style.transform = `scaleX(${easeOut(clamp((q - i - .5 - j * .06) / .35, 0, 1)).toFixed(3)})`; });
      K[i].forEach(z => z(easeInOut(clamp((q - i - .5) / .8, 0, 1))));
      if (a <= 0 || k >= 1) return;
      const { x } = F;
      P[i].forEach(d => {
        const u = clamp((a / .72 - d.v) / .65, 0, 1); if (!u) return;
        const m = easeInOut(u);
        x.globalAlpha = Math.min(1, u * 3) * (1 - k); x.fillStyle = d.c;
        x.beginPath(); x.arc(lerp(d.sx, d.x, m), lerp(d.sy, d.y, m) + Math.sin(u * Math.PI) * 18, d.g, 0, KREIS); x.fill();
      });
      x.globalAlpha = 1;
    });
    const j = fest ? clamp(Math.floor(q + .08), 0, n) : n;
    if (j === akt) return;
    akt = j;
    S.forEach((s, i) => {
      const an = fest && (j === n || i === j), h = s.querySelector('h3');
      s.style.transition = 'border-color .4s'; s.style.borderLeftColor = an ? '#A0C4DF' : '';
      if (h) { h.style.transition = 'color .4s'; h.style.color = !fest || an ? '' : 'rgba(255,255,255,.7)'; }
    });
    if (schluss) { schluss.style.transition = 'opacity .5s'; schluss.style.opacity = !fest || j === n ? '1' : '0'; }
  };
  const ziel = () => {
    const o = (fest ? sec : tab).getBoundingClientRect().top;
    return (fest ? clamp(-o / (sec.offsetHeight - innerHeight), 0, 1) : clamp((innerHeight * .8 - o) / (innerHeight * .75), 0, 1)) * (n + .55);
  };
  const lauf = () => { const z = ziel(); if (Math.abs(z - q) > .0005) { q = lerp(q, z, .13); setze(); } return da; };
  const bauen = () => {
    sec.style.height = ''; ['position', 'top', 'height', 'display', 'flexDirection', 'justifyContent', 'overflow', 'paddingTop', 'paddingBottom'].forEach(k => { buehne.style[k] = ''; });
    akt = -2;
    buehne.style.paddingTop = buehne.style.paddingBottom = '0px';
    fest = innerWidth >= 992 && buehne.offsetHeight <= innerHeight - 90;
    if (fest) {
      sec.style.height = Math.round(innerHeight * 3.6) + 'px';
      Object.assign(buehne.style, { position: 'sticky', top: '0', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' });
    } else buehne.style.paddingTop = buehne.style.paddingBottom = '';
    sec.style.overflow = 'clip';
    legen(); q = ziel(); setze();
  };
  bauen();
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; bauen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { legen(); setze(); });
  sichtbar(sec, s => { if (s && !da) { da = true; takt(lauf); } da = s; }, '100px');
}

export function profil(el, art) {
  if (art === 'profil-szene') szene(el);
  else if (art === 'profil-lose') lose(el);
  else if (art === 'profil') kern(el);
}
