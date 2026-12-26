/* Profil (Header, Blätter, Kernszene ab 1.68.0 neu), zuerst auf «Anker».
   data-grafik="profil-szene"  Header: schräg stehendes Tablet [data-profil="tablet"]; die Teile [data-profil="teil"] erscheinen einmal
                               nacheinander. Kurze stumme Filme [data-profil="film"] laufen reihum, immer nur einer.
   data-grafik="profil-lose"   Blätter [data-profil="blatt"]: Sobald man weiterscrollt, lösen sich alle gleichzeitig in Punkte auf. Die Punkte
                               fliessen nach unten und werden zum ersten Tablet der Kernszene. Auf dem Handy löst sich jedes Blatt beim
                               Vorbeiscrollen, die Punkte des letzten fliessen weiter. Rückwärts läuft alles zurück.
   data-grafik="profil"        Kernszene an der Section:
   - [data-profil="buehne"]    bleibt am Computer stehen, solange der Abschnitt läuft
   - [data-profil="weg"]       Raster mit je Phase einem Kopf [data-profil="schritt"] und einem Tablet [data-profil="schirm"].
                               Am Computer werden die drei Köpfe zur Zeitleiste, darunter wechselt ein grosses Tablet den Bildschirm.
   - [data-profil="teil"]      Teile eines Bildschirms, erscheinen nacheinander
   Ohne Skript, bei «Bewegung reduzieren» und auf dem Handy stehen Kopf und Tablet je Phase zusammen. */
import { reduziert, clamp, easeOut, easeInOut, lerp, takt, sichtbar } from './util.js';

const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const KREIS = Math.PI * 2;

/* Kurze stumme Filme: laden erst, wenn sie sichtbar sind; von mehreren läuft immer nur einer */
function filme(root) {
  const V = [...root.querySelectorAll('[data-profil="film"] video')];
  let i = -1, uhr = 0, an = false;
  V.forEach(v => { v.muted = v.loop = true; v.style.transition = 'opacity .6s'; });
  const zeige = n => {
    i = n % V.length;
    V.forEach((v, k) => {
      if (V.length > 1) v.style.opacity = k === i ? 1 : .7;
      if (k !== i) v.pause();
      else { const p = v.play(); if (p) p.catch(() => {}); }
    });
    clearTimeout(uhr);
    if (V.length > 1) uhr = setTimeout(() => zeige(i + 1), 4600);
  };
  return ein => {
    if (!V.length || ein === an) return;
    an = ein;
    if (ein) zeige(Math.max(i, 0)); else { clearTimeout(uhr); V.forEach(v => v.pause()); }
  };
}

function szene(el) {
  const tab = el.querySelector('[data-profil="tablet"]'), T = [...el.querySelectorAll('[data-profil="teil"]')];
  if (!tab || reduziert()) return;
  const spiel = filme(el), lage = (t => t === 'none' ? '' : t)(getComputedStyle(tab).transform);
  T.forEach(e => { e.style.opacity = 0; }); tab.style.opacity = 0;
  let t0 = 0, los = false;
  const lauf = t => {
    t0 = t0 || t;
    const s = (t - t0) / 1000, g = 1 - easeOut(clamp((s - .2) / 1.8, 0, 1));
    tab.style.opacity = clamp((s - .2) / .7, 0, 1);
    tab.style.transform = g ? `translate3d(0,${(48 * g).toFixed(1)}px,0) ${lage} rotateY(${(-14 * g).toFixed(2)}deg)` : '';
    T.forEach((e, i) => { const a = clamp((s - .8 - i * .25) / .8, 0, 1), u = 1 - easeOut(a); e.style.opacity = a; e.style.transform = u ? `translateY(${(24 * u).toFixed(1)}px)` : ''; });
    return s < 3;
  };
  sichtbar(el, s => { if (s && !los) { los = true; takt(lauf); } spiel(s); });
}

/* Blätter: Rasterpunkte über dem Papier. strom.p (0 bis 1) sagt der Kernszene, wie weit die Punkte beim Tablet sind */
const strom = { an: false, p: 0, rest: null };
const TON = [['#486EA3', '#A0C4DF'], ['#A0C4DF', '#FFFFFF'], ['#1D3149', '#486EA3'], ['#AA1351', '#AA1351']];
function lose(el) {
  const r = zufall(7), ziel = document.querySelector('[data-grafik="profil"] [data-profil="schirm"]'), dunkel = ziel && ziel.closest('section');
  const B = [...el.querySelectorAll('[data-profil="blatt"]')].map(b => ({ b, p: b.querySelector('.pr-bogen_papier'), s: b.querySelector('.pr-bogen_schatten'), P: [], v: 0, c: 0, m: -1 })).filter(o => o.p);
  if (!B.length) return;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 });
  document.body.appendChild(c);
  let W = 0, H = 0, voll = false;
  const legen = () => {
    const s = Math.min(devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth; H = innerHeight; c.width = W * s; c.height = H * s; x.setTransform(s, 0, 0, s, 0, 0);
    B.forEach(o => {
      const w = o.b.offsetWidth, h = o.b.offsetHeight, R = 6;
      o.w = w; o.h = h; o.P = []; o.m = -1;
      for (let a = R / 2; a < h; a += R) for (let e = R / 2; e < w; e += R) {
        const z = r(), rand = r() < .42, k = r(), u = r();
        o.P.push({ x: e - w / 2, y: a - h / 2, d: (e / w) * .42 + (a / h) * .58, w: r(), c: z < .5 ? 0 : z < .82 ? 1 : z < .95 ? 2 : 3, dx: (r() - .45) * 150, dy: (r() - .35) * 130, g: 1.2 + r() * .9, a: .45 + r() * .55, b: (r() - .5) * 120,
          tx: rand ? (k < .5 ? u : k < .75 ? 0 : 1) : u, ty: rand ? (k < .25 ? 0 : k < .5 ? 1 : u) : r() });
      }
    });
  };
  const maske = (o, k, v) => {
    if (Math.abs(v - o.m) < .002) return;
    o.m = v;
    o.p.style.webkitMaskImage = o.p.style.maskImage = v <= .01 ? '' : `linear-gradient(138deg,#000 ${((k - .1) * 100).toFixed(1)}%,transparent ${((k + .03) * 100).toFixed(1)}%)`;
    o.p.style.visibility = k < -.03 ? 'hidden' : '';
  };
  const male = () => {
    if (voll) { x.clearRect(0, 0, W, H); voll = false; }
    const t = ziel && ziel.getBoundingClientRect(), grenze = dunkel ? dunkel.getBoundingClientRect().top : 1e9;
    B.forEach(o => {
      const k = 1.06 - o.v * 1.7;
      maske(o, k, o.v);
      if (o.v <= .01 || o.c >= 1) return;
      const q = o.b.getBoundingClientRect(), mx = q.left + q.width / 2, my = q.top + q.height / 2, aus = 1 - clamp((o.c - .86) / .14, 0, 1);
      voll = true;
      TON.forEach((ton, n) => [0, 1].forEach(hell => {
        x.fillStyle = ton[hell];
        for (const e of o.P) {
          if (e.c !== n) continue;
          const d = Math.min((e.d - k + .07) / .6, 1);
          if (d <= 0) continue;
          const f = d * (2 - d), u = o.c ? easeInOut(clamp((o.c - e.w * .28) / .66, 0, 1)) : 0;
          let px = mx + e.x + e.dx * f, py = my + e.y + e.dy * f;
          if (u) { px = lerp(px, t.left + e.tx * t.width, u) + Math.sin(u * Math.PI) * e.b; py = lerp(py, t.top + e.ty * t.height, u); }
          if (py < -4 || py > H + 4 || (py > grenze ? 1 : 0) !== hell) continue;
          const a = Math.min(1, d * 7) * lerp(1, e.a, d) * aus * (o.f ? 1 : e.w < .4 ? 1 : clamp(1 - d, 0, 1));
          if (a < .03) continue;
          x.globalAlpha = a; x.beginPath(); x.arc(px, py, e.g, 0, KREIS); x.fill();
        }
      }));
    });
    x.globalAlpha = 1;
  };
  legen();
  let breite = innerWidth, hoch = innerHeight, da = 0;
  const neu = f => addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; legen(); f && f(); } });
  if (reduziert()) { c.remove(); return; }
  strom.an = !!ziel;
  const stand = o => {
    const h = innerHeight, q = o.b.parentElement.getBoundingClientRect(), m = q.top + q.height / 2;
    const reihe = B.length < 2 || B[1].b.parentElement.offsetTop === B[0].b.parentElement.offsetTop;
    o.f = strom.an && (reihe || o === B[B.length - 1]);
    const a = h * (reihe ? .56 : .5) - m;
    if (!o.f) return clamp(a / (h * .4), 0, 1);
    return a <= 0 ? 0 : clamp(a / Math.max(1, a + strom.rest()), 0, 1);
  };
  let erst = true;
  const lauf = () => {
    B.forEach(o => {
      const z = stand(o);
      o.z = erst ? z : lerp(o.z, z, .16); if (Math.abs(o.z - z) < .001) o.z = z;
      if (o.f) { o.v = clamp(o.z / .4, 0, 1); o.c = clamp((o.z - .22) / .78, 0, 1); strom.p = o.c; } else { o.v = o.z; o.c = 0; }
    });
    erst = false; male();
    if (!da) { x.clearRect(0, 0, W, H); voll = false; }
    return da > 0;
  };
  if (!strom.rest) strom.rest = () => ziel.getBoundingClientRect().top - innerHeight * .35;
  neu();
  /* läuft, solange die Blätter oder das Tablet im Bild sind */
  const drin = new Set();
  [el, dunkel].filter(Boolean).forEach(e => sichtbar(e, s => { s ? drin.add(e) : drin.delete(e); const vor = da; da = drin.size; if (da && !vor) takt(lauf); }, '150px'));
}

function kern(sec) {
  const wahl = n => sec.querySelector('[data-profil="' + n + '"]'), alle = n => [...sec.querySelectorAll('[data-profil="' + n + '"]')];
  const buehne = wahl('buehne'), weg = wahl('weg'), S = alle('schritt'), O = alle('schirm'), n = O.length;
  if (!buehne || !weg || !n || S.length !== n || reduziert()) return;
  const T = O.map(o => [...o.querySelectorAll('[data-profil="teil"]')]), W = O.map(o => [...o.querySelectorAll('.pr-balken_wert')]), F = O.map(filme), A = O.map(o => [...o.querySelectorAll('.pr-antwort.is-an')]);
  W.flat().forEach(w => { w.style.transformOrigin = '0 50%'; });
  const L = S.map(s => { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: 0, right: 0, top: '-2px', height: '2px', background: '#A0C4DF', transformOrigin: '0 50%', transform: 'scaleX(0)' }); s.appendChild(d); return d; });
  let fest = false, Q = O.map(() => -1), da = false;
  const setze = (i, t, q) => {
    L[i].style.transform = `scaleX(${clamp(t, 0, 1).toFixed(3)})`;
    const kommt = i ? clamp((t + .02) / .1, 0, 1) : 1, weg = fest && i < n - 1 && q >= i + 1.09;
    O[i].style.opacity = fest ? (weg ? 0 : kommt.toFixed(2)) : 1;
    O[i].style.zIndex = i + 1;
    if (!i && strom.an) O[0].style.opacity = weg ? 0 : clamp((strom.p - .84) / .16, 0, 1).toFixed(2);
    T[i].forEach((e, j) => {
      const a = clamp((t - .08 - j * .1) / .16, 0, 1), u = 1 - easeOut(a);
      e.style.opacity = a.toFixed(2); e.style.transform = u ? `translateY(${(18 * u).toFixed(1)}px)` : '';
    });
    W[i].forEach((w, j) => { w.style.transform = `scaleX(${easeOut(clamp((t - .18 - j * .06) / .25, 0, 1)).toFixed(3)})`; });
    A[i].forEach(e => { e.style.transition = 'background-color .4s,border-color .4s'; e.classList.toggle('is-an', t > .42); });
    const an = !fest || (q >= i - .02 && (i === n - 1 || q < i + 1));
    S[i].style.transition = 'opacity .4s'; S[i].style.opacity = an ? 1 : .6;
    F[i](da && t > .05 && !weg && O[i].getBoundingClientRect().top < innerHeight && O[i].getBoundingClientRect().bottom > 0);
  };
  const ziel = i => {
    if (fest) return clamp(-sec.getBoundingClientRect().top / (sec.offsetHeight - innerHeight), 0, 1) * (n + .12) + .001 - i;
    return clamp((innerHeight * .82 - O[i].getBoundingClientRect().top) / (innerHeight * .6), 0, 1);
  };
  const lauf = () => {
    O.forEach((o, i) => { const z = ziel(i); Q[i] = Q[i] === -1 ? z : lerp(Q[i], z, .16); setze(i, Q[i], Q[i] + i); });
    return da;
  };
  const KEYS = ['position', 'top', 'height', 'display', 'flexDirection', 'justifyContent', 'boxSizing', 'paddingTop', 'paddingBottom'];
  const bauen = () => {
    sec.style.height = ''; KEYS.forEach(k => { buehne.style[k] = ''; });
    ['gridTemplateColumns', 'gridTemplateRows', 'rowGap', 'columnGap'].forEach(k => { weg.style[k] = ''; });
    const titel = weg.previousElementSibling; if (titel) titel.style.marginBottom = '';
    [...S, ...O].forEach(e => { ['gridArea', 'width', 'justifySelf', 'transform', 'transformOrigin', 'marginLeft'].forEach(k => { e.style[k] = ''; }); });
    O.forEach(o => { o.firstElementChild.style.minHeight = o.firstElementChild.style.display = ''; });
    sec.style.overflow = 'clip'; fest = false; Q = O.map(() => -1);
    if (innerWidth < 992) return;
    const B = 960, breit = weg.offsetWidth;
    weg.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))'; weg.style.columnGap = '32px'; weg.style.rowGap = '28px';
    if (titel) titel.style.marginBottom = '28px';
    S.forEach((s, i) => { s.style.gridArea = '1/' + (i + 1); });
    O.forEach(o => { Object.assign(o.style, { gridArea: '2/1/3/' + (n + 1), width: B + 'px' }); });
    const hs = Math.max(...O.map(o => o.offsetHeight)), hk = Math.max(...S.map(s => s.offsetHeight)), ht = titel ? titel.offsetHeight + 28 : 0;
    const k = Math.min((innerHeight - 72 - 24 - ht - hk - 28 - 32) / hs, breit / B, 1.25);
    if (k < .6) { /* zu niedrig: Kopf und Tablet je Phase nebeneinander, nichts bleibt stehen */
      ['gridTemplateColumns', 'rowGap', 'columnGap'].forEach(e => { weg.style[e] = ''; }); if (titel) titel.style.marginBottom = '';
      [...S, ...O].forEach(e => { e.style.gridArea = e.style.width = ''; }); return;
    }
    fest = true;
    weg.style.gridTemplateRows = hk + 'px ' + Math.round(hs * k) + 'px';
    O.forEach(o => {
      Object.assign(o.style, { justifySelf: 'start', marginLeft: Math.round((breit - B * k) / 2) + 'px', transformOrigin: '0 0', transform: `scale(${k.toFixed(4)})` });
      const t = o.firstElementChild; t.style.minHeight = hs + 'px'; t.style.display = 'grid';
    });
    sec.style.height = Math.round(innerHeight * (1 + n * .95)) + 'px';
    Object.assign(buehne.style, { position: 'sticky', top: '0', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: '72px', paddingBottom: '0' });
  };
  bauen();
  strom.rest = () => fest ? sec.getBoundingClientRect().top : O[0].getBoundingClientRect().top - innerHeight * .35;
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; bauen(); lauf(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bauen(); lauf(); });
  lauf();
  sichtbar(sec, s => { const vor = da; da = s; if (s && !vor) takt(lauf); else if (!s) F.forEach(f => f(false)); }, '100px');
}

export function profil(el, art) {
  if (art === 'profil-szene') szene(el);
  else if (art === 'profil-lose') lose(el);
  else if (art === 'profil') kern(el);
}
