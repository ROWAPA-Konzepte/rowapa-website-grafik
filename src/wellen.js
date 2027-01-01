/* Es zieht Kreise (ab 2.17.0, Entscheid 746). Auf /managing-partner, Abschnitt «Was Du aufbaust».
   Eine ruhige Fläche aus Punkten, leicht von oben gesehen. In der Mitte steht eine Person in Plum, um sie breiten sich vier Ringe aus:
     1 Du wächst                     der erste Ring entsteht
     2 Du gewinnst Vertrauen         Kundinnen und Kunden stehen auf dem zweiten Ring
     3 Du gestaltest Dein Geschäft   zwei Education Partner arbeiten mit ihren Gruppen
     4 Du bewegst etwas              rundum stehen viele Menschen, der Ring läuft über den Bildrand hinaus
   data-grafik="wellen" am Bildrahmen im Abschnitt mit data-grafik="etappen-klapp". Der Stand folgt dem aktiven [data-etappe="kopf"].
   Der aktive Ring ist dunkel, die bisherigen bleiben hellblau stehen. Danach ruht das Bild.
   Auf dem Handy steht in jedem offenen Text ein eigenes kleines Bild, der grosse Rahmen ist ausgeblendet. Ohne Skript bleibt das Bild
   im Rahmen stehen (Stand 4). Bei «Bewegung reduzieren» wechselt das Bild ohne Bewegung.
   [data-welle="1"], "2" oder "3" im Bildrahmen: kurze Beschriftung (Du, Kunden, Education Partner). Der Text steht in Webflow, den Platz
   über dem Kopf rechnet die Zeichnung aus. Gezeigt wird nur die Beschriftung des aktiven Kreises.
   [data-welle="schluss"] im Abschnitt: Der Schlusssatz erscheint am Computer erst mit dem vierten Kreis und bleibt dann stehen.
   Figuren decken ab, was hinter ihnen liegt (ab 2.17.1). */
import { reduziert, clamp, easeInOut, takt, sobaldNahe } from './util.js';
import { mensch, stuhl } from './stuhlkreis.js';

const TAU = Math.PI * 2, DUNKEL = [29, 49, 73], BLAU = [72, 110, 163], HELL = [160, 196, 223], ROT = [170, 19, 81];
const RING = [1.02, 2.2, 3.6, 5.35], NEIGUNG = .47, FERN = 24, S = Math.sin(NEIGUNG), C = Math.cos(NEIGUNG);
const bogen = g => g * TAU / 360, auf = (r, g) => [Math.cos(bogen(g)) * r, Math.sin(bogen(g)) * r], zurMitte = (x, z) => Math.atan2(-x, -z);
const weich = t => t * t * (3 - 2 * t);

/* Wer steht wo: [Stand, Verzögerung, Punkte]. 0 Grad ist rechts, 90 Grad vorne. */
const LEUTE = (() => {
  const L = [[0, 0, mensch(0, 0, .12, false, { f: ROT }), 1.08]];
  const steht = (i, v, r, g, f, k = 1, dreh = 0) => { const [x, z] = auf(r, g); L.push([i, v, mensch(x, z, zurMitte(x, z) + dreh, false, { f }), k]); };
  [[196, 0], [330, .12], [62, .22]].forEach(([g, v]) => steht(1, .3 + v, RING[1], g, BLAU));
  /* Zwei Gruppen auf dem dritten Ring: Der Education Partner steht, die Teilnehmenden sitzen vor ihm */
  [[41, 1], [139, -1]].forEach(([g, q], j) => {
    const [mx, mz] = auf(RING[2], g), px = mx + q * .1, pz = mz - 1.0;
    L.push([2, .25 + j * .1, mensch(px, pz, 0, false, { f: DUNKEL }), 1]);
    [-.78, 0, .78].forEach((d, k) => {
      const x = mx + d, z = mz + .32 - Math.abs(d) * .42, b = Math.atan2(px - x, pz - z);
      L.push([2, .38 + j * .1 + k * .06, [...stuhl(x, z, b).map(p => ({ ...p, a: .5 })), ...mensch(x, z, b, true, { f: BLAU })], 1]);
    });
  });
  [188, 207, 226, 243, 258, 273, 289, 305, 322, 341, 358, 74, 90, 106].forEach((g, j) =>
    steht(3, .12 + (j * 7 % 17) * .025, RING[3] * (1 + ((j * 5) % 4 - 1.5) * .018), g + (j * 3) % 5, j % 3 ? HELL : BLAU, .86));
  return L;
})();

/* Über wessen Kopf die Beschriftung steht: links eine Kundin, rechts der Education Partner */
const KOPF = { 1: [0, 0], 2: auf(RING[1], 196), 3: [auf(RING[2], 41)[0] + .1, auf(RING[2], 41)[1] - 1] };

/* Alles einmal ausrechnen, danach wird nur noch gezeichnet: [x, y, Grösse, Deckkraft, Farbe] in Personenmetern um die Mitte */
function bild(p, n, k = 1, fuss = [0, 0]) {
  const x = fuss[0] + (p[0] - fuss[0]) * k, z = fuss[1] + (p[2] - fuss[1]) * k, y = p[1] * k, t = y * S + z * C, f = FERN / (FERN - t);
  const v = n ? n[1] * S + n[2] * C : 1;
  return [x * f, (z * S - y * C) * f, f * k, n ? (v < -.12 ? 0 : clamp(.6 + v * .7, .5, 1)) : 1];
}
const FIGUREN = LEUTE.map(([i, v, P, k], nr) => {
  const fuss = nr ? P.reduce((s, q) => [s[0] + q.p[0] / P.length, s[1] + q.p[2] / P.length], [0, 0]) : [0, 0];
  const Q = P.map(q => { const b = bild(q.p, q.n, k, fuss); return [...b.slice(0, 3), b[3] * (q.a === undefined ? 1 : q.a), q.f]; }).filter(q => q[3]);
  return { i, v, tief: fuss[1], P: Q };
}).sort((a, b) => a.tief - b.tief);
const FLAECHE = (() => {
  const P = [];
  for (let r = .2, k = 0; r < 6.6; r += .145, k++) { const n = Math.max(6, Math.round(TAU * r / .155)); for (let j = 0; j < n; j++) { const a = j / n * TAU + k * .37, x = Math.cos(a) * r, z = Math.sin(a) * r, b = bild([x, 0, z]); P.push([b[0], b[1], b[2], r]); } }
  return P;
})();
const LINIEN = RING.map(r => { const n = Math.round(TAU * r / .078); return Array.from({ length: n }, (_, j) => { const a = j / n * TAU - TAU / 4, b = bild([Math.cos(a) * r, 0, Math.sin(a) * r]); return [b[0], b[1], b[2]]; }); });

/* Vorrat je Bildgrösse: Fläche und Figuren werden einmal gezeichnet und danach nur noch aufgelegt. So läuft die Welle auch auf
   langsamen Geräten flüssig. Die vier kleinen Bilder auf dem Handy teilen sich denselben Vorrat. */
const VORRAT = new Map();
function vorrat(W, H, dpr) {
  const k = W + 'x' + H;
  if (VORRAT.has(k)) return VORRAT.get(k);
  const m = Math.min(W / 8.4, H / 6.15), mx = W / 2, my = H * .545, r0 = Math.max(.62 * dpr, m * .0165), rand = 56 * dpr, unten = 30 * dpr;
  const saum = (x, y) => clamp(Math.min(x, W - x) / rand, 0, 1) * clamp(Math.min(y, H - y) / unten, 0, 1);
  /* Punkte gleicher Farbe und Deckkraft zusammen malen: P = [x, y, Grösse, Deckkraft] */
  const mal = (x, P, farbe) => {
    const T = Array.from({ length: 21 }, () => []);
    P.forEach(q => { const a = Math.round(clamp(q[3], 0, 1) * 20); if (a) T[a].push(q); });
    T.forEach((Q, a) => { if (!Q.length) return; x.fillStyle = `rgba(${farbe},${a / 20})`; x.beginPath(); Q.forEach(q => { x.moveTo(q[0] + q[2], q[1]); x.arc(q[0], q[1], q[2], 0, TAU); }); x.fill(); });
  };
  const blatt = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const F = FLAECHE.map(q => { const x = mx + q[0] * m, y = my + q[1] * m; return [x, y, r0 * q[2] * .72, saum(x, y), q[3]]; }).filter(q => q[3] > .03);
  const flaeche = [.17, .32].map(a => { const c = blatt(W, H); mal(c.getContext('2d'), F.map(q => [q[0], q[1], q[2], a * q[3]]), BLAU); return c; });
  const linien = LINIEN.map(P => P.map(q => { const x = mx + q[0] * m, y = my + (q[1] - .05) * m; return [x, y, r0 * q[2], saum(x, y)]; }));
  const figuren = FIGUREN.map(f => {
    const P = f.P.map(q => { const x = mx + q[0] * m, y = my + q[1] * m; return [x, y, r0 * q[2], q[3] * saum(x, y), q[4]]; }).filter(q => q[3] > .03);
    if (!P.length) return null;
    const x0 = Math.floor(Math.min(...P.map(q => q[0])) - 4 * dpr), y0 = Math.floor(Math.min(...P.map(q => q[1])) - 4 * dpr);
    const c = blatt(Math.ceil(Math.max(...P.map(q => q[0])) - x0 + 4 * dpr), Math.ceil(Math.max(...P.map(q => q[1])) - y0 + 4 * dpr)), g = c.getContext('2d');
    new Set(P.map(q => q[4])).forEach(farbe => mal(g, P.filter(q => q[4] === farbe).map(q => [q[0] - x0, q[1] - y0, q[2], q[3]]), farbe));
    /* Umriss: dieselben Punkte, grösser. Er nimmt weg, was hinter der Figur liegt, sonst laufen Ringe durch den Körper. */
    const u = blatt(c.width, c.height); mal(u.getContext('2d'), P.map(q => [q[0] - x0, q[1] - y0, q[2] * 2.7, q[3] > .3 ? Math.min(1, q[3] * 1.3) : 0]), DUNKEL);
    return { c, u, x0, y0, i: f.i, v: f.v };
  }).filter(Boolean);
  const V = { m, mx, my, r0, mal, F, flaeche, linien, figuren };
  VORRAT.set(k, V); if (VORRAT.size > 4) VORRAT.delete(VORRAT.keys().next().value);
  return V;
}

/* g läuft von 0 bis 4: so viele Ringe sind da. akt = welcher Ring dunkel ist. */
function male(c, g, akt) {
  const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
  if (!W || !H) return;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const x = c.getContext('2d'), V = vorrat(W, H, dpr), da = RING.map((_, i) => clamp(g - i, 0, 1));
  const k = Math.min(3, Math.floor(g)), teil = g - Math.floor(g), innen = k ? RING[k - 1] : 0, vorne = g >= 4 ? 9 : innen + (RING[k] - innen) * teil;
  x.clearRect(0, 0, W, H);
  /* Innerhalb der Welle ist die Fläche etwas kräftiger */
  x.drawImage(V.flaeche[0], 0, 0);
  if (vorne > 0) {
    x.save(); x.beginPath();
    for (let j = 0; j <= 60; j++) { const a = j / 60 * TAU, b = bild([Math.cos(a) * (vorne + .1), 0, Math.sin(a) * (vorne + .1)]); x[j ? 'lineTo' : 'moveTo'](V.mx + b[0] * V.m, V.my + b[1] * V.m); }
    x.clip(); x.drawImage(V.flaeche[1], 0, 0); x.restore();
  }
  /* Die Welle läuft von Ring zu Ring */
  if (teil && g < 4) V.mal(x, V.F.filter(q => Math.abs(q[4] - vorne) < .42).map(q => { const o = Math.exp(-((q[4] - vorne) ** 2) / .05) * Math.min(1, teil * 5, (1 - teil) * 5); return [q[0], q[1] - o * .07 * V.m, q[2] * (1 + o * .5), o * .6 * q[3]]; }), BLAU);
  V.linien.forEach((P, i) => {
    if (!da[i]) return;
    const dunkel = i === akt;
    V.mal(x, P.slice(0, Math.ceil(P.length * weich(da[i]))).map(q => [q[0], q[1], q[2] * (dunkel ? 1.3 : 1.05), (dunkel ? .95 : .9) * q[3]]), dunkel ? DUNKEL : HELL);
  });
  V.figuren.forEach(f => {
    const a = f.i ? weich(clamp((g - f.i - f.v) / .34, 0, 1)) : clamp(.25 + g * 3, 0, 1);
    if (a < .03) return;
    const y = Math.round(f.y0 + (1 - a) * .12 * V.m);
    x.globalAlpha = a; x.globalCompositeOperation = 'destination-out'; x.drawImage(f.u, f.x0, y); x.globalCompositeOperation = 'source-over'; x.drawImage(f.c, f.x0, y);
  });
  x.globalAlpha = 1;
}

const JE = 850; /* Millisekunden je Ring */
export function wellen(el) {
  const rahmen = el.closest('[data-grafik="etappen-klapp"]') || el.parentElement, K = [...rahmen.querySelectorAll('[data-etappe="kopf"]')], T = [...rahmen.querySelectorAll('[data-etappe="text"]')];
  const handy = matchMedia('(max-width: 767px)'), still = reduziert();
  const leinwand = () => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); Object.assign(c.style, { display: 'block', width: '100%', height: '100%' }); return c; };
  const gross = leinwand(), ersatz = el.querySelector('img');
  gross.style.position = 'absolute'; gross.style.inset = '0';
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  if (ersatz) ersatz.style.visibility = 'hidden';
  el.append(gross);
  /* Beschriftungen und Schlusssatz */
  const worte = [...el.querySelectorAll('[data-welle]')], schluss = (el.closest('section') || rahmen).querySelector('[data-welle="schluss"]'), dauer = still ? '0s' : '.45s';
  const setze = (w, n, c) => {
    const m = Math.min(c.clientWidth / 8.4, c.clientHeight / 6.15), k = KOPF[n]; if (!m || !k) return;
    const b = bild([k[0], n === 1 ? 2 : 1.86, k[1]]);
    Object.assign(w.style, { position: 'absolute', left: c.clientWidth / 2 + b[0] * m + 'px', top: c.clientHeight * .545 + b[1] * m + 'px', right: 'auto', bottom: 'auto', transform: 'translate(-50%, -100%) translateY(-3px)' });
  };
  worte.forEach(w => { w.style.transition = `opacity ${dauer} ease`; w.style.opacity = '0'; });
  const zeigWorte = () => {
    worte.forEach(w => { const n = +w.getAttribute('data-welle'); setze(w, n, gross); w.style.opacity = n === ziel && Math.abs(g - ziel) < .3 ? '1' : '0'; });
    if (!schluss) return;
    schluss.style.transition = `opacity ${dauer} ease`;
    if (handy.matches || ziel >= K.length) schluss.style.opacity = ''; else if (schluss.style.opacity === '' && !schluss.dataset.da) schluss.style.opacity = '0';
    if (ziel >= K.length) schluss.dataset.da = 'ja';
  };
  let g = still ? 1 : 0, ziel = 1, lauf = false, bereit = still, vor = 0;
  const zeichne = () => { male(gross, g, Math.max(0, ziel - 1)); zeigWorte(); };
  const los = () => {
    if (!bereit || lauf) return;
    lauf = true; vor = performance.now();
    takt(t => {
      const dt = Math.min(50, t - vor) / JE, weg = ziel - g; vor = t;
      /* Liegt das Ziel weiter weg (Klick auf einen entfernten Begriff), läuft die Welle schneller. Zurück geht es doppelt so schnell. */
      const v = dt * (weg > 0 ? Math.max(1, weg) : Math.max(2, -weg * 2));
      g = Math.abs(weg) <= v ? ziel : g + Math.sign(weg) * v;
      zeichne();
      if (g !== ziel) return true;
      lauf = false; return false;
    });
  };
  const folge = () => {
    if (handy.matches) return;
    const i = K.findIndex(k => k.classList.contains('is-aktiv'));
    if (i < 0) return;
    if (ziel !== i + 1) { ziel = i + 1; if (still) g = ziel; if (!lauf) zeichne(); }
    if (g !== ziel) los();
  };
  const io = new MutationObserver(folge); K.forEach(k => io.observe(k, { attributes: true, attributeFilter: ['class'] }));
  if (!still) sobaldNahe(el, () => { bereit = true; if (!handy.matches) { zeichne(); los(); } }, '0px 0px -30% 0px');

  /* Handy: in jedem Text ein kleines Bild, es kommt aus dem Stand davor */
  let klein = null;
  const baueKlein = () => {
    klein = T.map((t, i) => {
      const h = document.createElement('div'), c = leinwand(); Object.assign(h.style, { height: '14.5rem', margin: '0 0 1rem' }); h.append(c); t.prepend(h);
      const wort = worte.find(w => +w.getAttribute('data-welle') === i + 1), w = wort && wort.cloneNode(true);
      if (w) { h.style.position = 'relative'; w.style.opacity = '1'; h.append(w); }
      let stand = still ? i + 1 : i;
      const fertig = () => { male(c, stand, i); if (w) setze(w, i + 1, c); };
      requestAnimationFrame(fertig);
      if (!still) sobaldNahe(h, () => { const t0 = performance.now(); takt(z => { const p = clamp((z - t0) / (JE * 1.25), 0, 1); stand = i + easeInOut(p); fertig(); return p < 1; }); }, '0px 0px -30% 0px');
      return { h, fertig };
    });
  };
  let war = null;
  const stelle = () => {
    const neu = war !== null ? war !== handy.matches : handy.matches; war = handy.matches;
    if (handy.matches) { if (!klein) baueKlein(); klein.forEach(k => { k.h.style.display = ''; k.fertig(); }); }
    else { if (klein) klein.forEach(k => { k.h.style.display = 'none'; }); folge(); zeichne(); }
    if (neu) rahmen.dispatchEvent(new Event('etappen-neu'));
  };
  addEventListener('resize', stelle); handy.addEventListener('change', stelle);
  stelle();
}
