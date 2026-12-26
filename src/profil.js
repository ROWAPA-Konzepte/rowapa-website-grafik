/* Profil (ab 1.66.0 neu, Header und Blätter ab 1.67.0): Punkte werden zu einem Profil auf dem Tablet, zuerst auf «Anker».
   data-grafik="profil-szene"  Header: schräg stehendes Tablet [data-profil="tablet"]. Die Karten [data-profil="teil"] setzen sich einmal
                               zusammen, zuletzt kommt die Karte [data-profil="vorn"] nach vorn. Die Schräglage steht im CSS.
   data-grafik="profil-lose"   Blätter: Je Feld [data-profil="blatt"] löst sich das Papier (.pr-bogen_papier) beim Scrollen ganz in Punkte
                               auf, vom ersten bis zum letzten Blatt; rückwärts setzt es sich wieder zusammen. Am Computer bleibt der
                               Abschnitt dafür kurz stehen (Titel und Blätter), auf dem Handy löst sich jedes Blatt beim Vorbeiscrollen.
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
  const tab = el.querySelector('[data-profil="tablet"]'), vorn = el.querySelector('[data-profil="vorn"]'), T = [...el.querySelectorAll('[data-profil="teil"]')], K = kurven(el);
  if (!tab || reduziert()) return;
  const ruhe = e => { const t = getComputedStyle(e).transform; return t === 'none' ? '' : t; };
  const W = [...tab.querySelectorAll('.pr-balken_wert')], lage = ruhe(tab), lageV = vorn ? ruhe(vorn) : '';
  W.forEach(w => { w.style.transformOrigin = '0 50%'; });
  T.forEach(e => { e.style.opacity = 0; }); tab.style.opacity = 0; if (vorn) vorn.style.opacity = 0;
  let t0 = 0, los = false;
  const lauf = t => {
    t0 = t0 || t;
    const s = (t - t0) / 1000, g = 1 - easeOut(clamp((s - .2) / 2, 0, 1));
    tab.style.opacity = clamp((s - .2) / .7, 0, 1);
    tab.style.transform = g ? `translate3d(0,${(48 * g).toFixed(1)}px,0) ${lage} rotateY(${(-14 * g).toFixed(2)}deg)` : '';
    T.forEach((e, i) => { const a = clamp((s - .9 - i * .3) / .9, 0, 1), u = 1 - easeInOut(a); e.style.opacity = clamp(a * 2, 0, 1); e.style.transform = u ? `translate(${(i % 2 ? 40 : -40) * u}px,${16 * u}px)` : ''; });
    W.forEach((w, i) => { w.style.transform = `scaleX(${easeOut(clamp((s - 1.7 - i * .15) / 1, 0, 1)).toFixed(3)})`; });
    K.forEach(k => k(easeInOut(clamp((s - 2.2) / 1.6, 0, 1))));
    if (vorn) { const v = clamp((s - 3) / 1, 0, 1), u = 1 - easeOut(v); vorn.style.opacity = v; vorn.style.transform = u ? `translate3d(${(-24 * u).toFixed(1)}px,${(32 * u).toFixed(1)}px,0) ${lageV}` : ''; }
    return s < 4.4;
  };
  sichtbar(el, s => { if (s && !los) { los = true; takt(lauf); } });
}

/* Blätter: Rasterpunkte über dem Papier; hinter der wandernden Kante löst sich das Papier auf, seine Punkte treiben auseinander und bleiben als lose Wolke stehen */
const TON = ['#486EA3', '#A0C4DF', '#1D3149', '#AA1351'];
function lose(el) {
  const r = zufall(7);
  const B = [...el.querySelectorAll('[data-profil="blatt"]')].map(b => {
    const p = b.querySelector('.pr-bogen_papier');
    return p && { b, p, F: flaeche(b, 90), P: [], p0: -1, v: -1 };
  }).filter(Boolean);
  if (!B.length) return;
  const legen = () => B.forEach(o => {
    o.F.messen(); o.P = []; o.p0 = -1;
    const { w, h } = o.F, R = 5.5;
    for (let y = R / 2; y < h; y += R) for (let x = R / 2; x < w; x += R) {
      const z = r();
      o.P.push({ x, y, d: (x / w) * .42 + (y / h) * .58, w: r(), c: z < .5 ? 0 : z < .84 ? 1 : z < .955 ? 2 : 3, dx: (r() - .42) * 130, dy: (r() - .5) * 110, g: 1.3 + r() * .9, a: .3 + r() * .6 });
    }
  });
  const zeichne = (o, v) => {
    if (Math.abs(v - o.p0) < .002) return;
    o.p0 = v;
    const k = 1.06 - v * 1.7, m = v <= .01 ? '' : `linear-gradient(138deg,#000 ${((k - .1) * 100).toFixed(1)}%,transparent ${((k + .03) * 100).toFixed(1)}%)`;
    o.p.style.webkitMaskImage = o.p.style.maskImage = m;
    o.p.style.visibility = k < -.03 ? 'hidden' : '';
    const { x } = o.F; o.F.leer();
    if (v <= .01) return;
    TON.forEach((ton, n) => {
      x.fillStyle = ton;
      for (const q of o.P) {
        if (q.c !== n) continue;
        const d = Math.min((q.d - k + .07) / .6, 1);
        if (d <= 0) continue;
        const e = d * (2 - d), a = Math.min(1, d * 7) * (q.w < .3 ? lerp(1, q.a, d) : clamp(1 - d * (.7 + q.w), 0, 1));
        if (a < .03) continue;
        x.globalAlpha = a; x.beginPath(); x.arc(q.x + q.dx * e, q.y + q.dy * e, q.g * (1 - d * .15), 0, KREIS); x.fill();
      }
    });
    x.globalAlpha = 1;
  };
  legen();
  let breite = innerWidth, hoch = innerHeight;
  if (reduziert()) { const f = () => B.forEach(o => zeichne(o, .3)); f(); addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; legen(); f(); } }); return; }
  /* Computer: Titel und Blätter bleiben zusammen stehen, bis sich das letzte Blatt aufgelöst hat */
  const kopf = el.previousElementSibling, halt = document.createElement('div'), weg = document.createElement('div');
  weg.setAttribute('aria-hidden', 'true');
  el.parentElement.insertBefore(halt, kopf || el);
  if (kopf) halt.appendChild(kopf);
  halt.appendChild(el); halt.after(weg);
  const sec = el.closest('section'); if (sec) sec.style.overflow = 'clip'; /* overflow:hidden würde das Stehenbleiben verhindern */
  let fest = false, da = false;
  const bauen = () => {
    halt.style.position = halt.style.top = weg.style.height = '';
    const frei = innerHeight - 72, H = halt.offsetHeight, L = el.offsetHeight;
    fest = innerWidth >= 992 && L <= frei - 24;
    if (!fest) return;
    halt.style.position = 'sticky';
    halt.style.top = Math.round(H <= frei - 32 ? 72 + (frei - H) / 2 : H <= innerHeight - 16 ? (innerHeight - H) / 2 : 72 + (frei - L) / 2 - (H - L)) + 'px';
    weg.style.height = Math.round(innerHeight * 1.15) + 'px';
  };
  bauen();
  const ziel = (o, i) => {
    if (fest) return clamp(((halt.getBoundingClientRect().bottom - weg.getBoundingClientRect().top) / weg.offsetHeight - .02 - i * .29) / .36, 0, 1);
    const f = o.b.parentElement, t = f.getBoundingClientRect().top, reihe = B.length > 1 && B[1].b.parentElement.offsetTop === B[0].b.parentElement.offsetTop;
    return reihe ? clamp(((innerHeight * .6 - t) / (innerHeight * .5) - i * .29) / .4, 0, 1) : clamp((innerHeight * .5 - t) / (innerHeight * .42), 0, 1);
  };
  const lauf = () => { B.forEach((o, i) => { const z = ziel(o, i); o.v = o.v < 0 ? z : lerp(o.v, z, .14); zeichne(o, o.v); }); return da; };
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; bauen(); legen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(bauen);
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
