/* Stuhlkreis (ab 2.10.0, Entscheid 711): Ein Auftrag, vier Aufgaben. Auf /education-partner, Abschnitt «Deine Arbeit».
   Ein Raum aus Punkten in vier Zuständen, passend zu den vier Begriffen daneben:
     1 Vorbereiten  leere Stühle, der Partner steht am Flipchart
     2 Trainieren   alle Plätze sind besetzt
     3 Begleiten    ein Kundengespräch am Tisch, der Partner sitzt dabei
     4 Auswerten    die Stühle sind wieder leer, der Partner steht vor acht Karten, eine Rückmeldung je Person
   data-grafik="stuhlkreis" am Bildrahmen im Abschnitt mit data-grafik="etappen-wechsel". Der Zustand folgt dem aktiven [data-etappe="kopf"].
   Auf dem Handy öffnen die Begriffe untereinander: Dort steht in jedem offenen Text ein eigenes kleines Bild, der grosse Rahmen ist ausgeblendet.
   Ohne Skript bleibt das Bild im Rahmen stehen (Zustand 2). Bei «Bewegung reduzieren» wechselt das Bild ohne Bewegung.
   Der Partner ist immer Plum, Teilnehmende sind dunkelblau, die Kundin im Gespräch mittelblau, Möbel heller. Keine Gesichter, keine Dauerbewegung.
   Ab 2.10.1: Wer geht, verblasst am Platz, Möbel blenden über. Nur der Partner und die zwei Personen im Gespräch bewegen sich, als Ganzes und ohne
   Punktwolke. Folgen sich die Begriffe schnell, läuft das Bild vom gerade sichtbaren Stand weiter und springt nicht. */
import { reduziert, clamp, easeInOut, takt, sobaldNahe } from './util.js';

const TAU = Math.PI * 2, DUNKEL = [29, 49, 73], BLAU = [72, 110, 163], ROT = [170, 19, 81];
const kugel = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const ARM = Array.from({ length: 44 }, (_, i) => [i % 2, ((i >> 1) + .5) / 22, i * 2.39996]), KOPF = kugel(70), RUMPF = Array.from({ length: 170 }, (_, i) => [(i + .5) / 170, i * 2.39996]), BEIN = Array.from({ length: 72 }, (_, i) => [i % 2, ((i >> 1) + .5) / 36, i * 2.39996]);

/* Ein Mensch: gleiche Punkte in jeder Haltung, damit er aufstehen und sich setzen kann */
export function mensch(x, z, blick, sitzt, o = {}) {
  const P = [], c = Math.cos(blick), s = Math.sin(blick), h = sitzt ? .46 : .9, kopf = h + .78, dreh = (a, y, v, n) => P.push({ p: [x + a * c + v * s, y, z - a * s + v * c], n: n && [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c], f: o.f || DUNKEL });
  KOPF.forEach(k => dreh(k[0] * .115, kopf + k[1] * .145, k[2] * .125 + .02, k));
  RUMPF.forEach(([t, a]) => { const b = .15 + .07 * t - (t > .84 ? (t - .84) * 1.05 : 0), ca = Math.cos(a), sa = Math.sin(a); dreh(ca * b, h + t * .6, sa * b * .58, [ca, .1, sa]); });
  ARM.forEach(([seite, t, a]) => { const q = seite ? 1 : -1, ca = Math.cos(a) * .042, sa = Math.sin(a) * .042, vor = sitzt ? Math.max(0, t - .5) * .62 : t * .06, tief = sitzt ? Math.min(t, .55) * .62 : t * .58; dreh(q * (.235 + .03 * Math.sin(t * 3)) + ca, h + .5 - tief, vor + sa, [ca * 2 + q * .3, .1, sa * 2 + .2]); });
  BEIN.forEach(([seite, t, a]) => {
    const q = seite ? .09 : -.09, ca = Math.cos(a) * .065, sa = Math.sin(a) * .065;
    if (sitzt) { if (t < .5) dreh(q + ca, .47 + sa, .04 + t * .9, [ca, sa + .03, 0]); else dreh(q + ca * .8, .46 * (2 - t * 2), .47 + sa * .8, [ca, 0, sa + .03]); }
    else dreh(q + ca * (1.1 - t * .35), .92 * (1 - t), sa * (1.1 - t * .35) + (o.geht ? (seite ? 1 : -1) * t * .15 : 0), [ca, 0, sa]);
  });
  return P;
}
export function stuhl(x, z, blick) {
  const P = [], c = Math.cos(blick), s = Math.sin(blick), d = (a, y, v) => P.push({ p: [x + a * c + v * s, y, z - a * s + v * c], f: BLAU });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) d((i / 6 - .5) * .44, .44, (j / 5 - .5) * .42);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) d((i / 6 - .5) * .42, .58 + j * .085, -.23 - j * .012);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, v]) => { for (let j = 0; j < 6; j++) d(a * .2, .04 + j * .07, v * .19); });
  return P;
}
function flipchart(x, z, b = .74, leer = false) {
  const P = [], k = b / .74, d = (a, y, f = BLAU, al) => P.push({ p: [x + a, y, z], f, a: al });
  for (let i = 0; i <= 12; i++) { d((i / 12 - .5) * b, 1.9); d((i / 12 - .5) * b, .92); }
  for (let j = 1; j < 16; j++) { d(-b / 2, .92 + j * .06125); d(b / 2, .92 + j * .06125); }
  for (let j = 0; j < 14; j++) { d((-.3 - j * .007) * k, .88 - j * .066); d((.3 + j * .007) * k, .88 - j * .066); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 9 - i * 2; j++) d(-.25 + j * .06, 1.68 - i * .2, i ? BLAU : ROT, leer ? 0 : 1);
  return P;
}
/* Acht Karten an der Tafel, eine je Teilnehmende */
function karten(x, z, da) {
  const P = [];
  for (let k = 0; k < 8; k++) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) P.push({ p: [x + (k % 4 - 1.5) * .31 + (i / 4 - .5) * .19, 1.62 - (k >> 2) * .42 + (j / 4 - .5) * .24 + (k % 3 - 1) * .02, z + .02], f: ROT, a: da ? 1 : 0 });
  return P;
}
function tisch(x, z, n) {
  const P = [], rand = 34; for (let i = 0; i < n; i++) { const r = i < rand ? 1 : Math.sqrt((i - rand + .5) / (n * .86 - rand)) * .9, a = i < rand ? i / rand * TAU : i * 2.39996; P.push(i < n * .86 ? { p: [x + Math.cos(a) * r * .62, .74, z + Math.sin(a) * r * .46], f: BLAU } : { p: [x + Math.cos(a) * .035, .04 + (i - n * .86) / (n * .14) * .68, z + Math.sin(a) * .035], f: BLAU }); }
  return P;
}

/* Vier Plätze links, vier rechts. Hinten in der Mitte steht das Flipchart, vorne ist der Kreis offen. */
const GRAD = [-50, -17, 17, 50], N = 8, WINKEL = i => (i < 4 ? GRAD[i] : 180 - GRAD[i - 4]) * TAU / 360, R = 1.9;
const weg = P => P.map(q => ({ ...q, a: 0 }));
function zustaende() {
  const S = [], M = [], tafel = flipchart(.34, -1.5), leise = (P, a) => P.map(q => ({ ...q, a: q.a === 0 ? 0 : a }));
  for (let i = 0; i < N; i++) { const w = WINKEL(i), x = Math.cos(w) * R * 1.5, z = Math.sin(w) * R, b = Math.atan2(-x, -z); S.push(stuhl(x, z, b)); M.push([x, z, b]); }
  const sitzend = M.map(m => mensch(m[0], m[1], m[2], true)), Z = [];
  /* 1 */ Z.push([S.flat(), sitzend.map(weg).flat(), mensch(-.42, -1.3, .5, false, { f: ROT }), tafel, karten(.34, -1.5)]);
  /* 2 */ Z.push([leise(S.flat(), .5), sitzend.flat(), mensch(-.1, .1, .15, false, { f: ROT }), leise(tafel, .8), karten(.34, -1.5)]);
  /* 3 Beraterin links, Kundin rechts, der Partner sitzt zurückgesetzt daneben */
  const platz = { 5: [-.48, .15, Math.PI / 2 - .1], 1: [1.28, .15, -Math.PI / 2 + .1], 6: [-1.42, -.6, .95] };
  Z.push([S.map((q, i) => platz[i] ? leise(stuhl(...platz[i]), .6) : weg(q)).flat(), sitzend.map((q, i) => i === 5 || i === 1 ? mensch(...platz[i], true, { f: i === 1 ? BLAU : DUNKEL }) : weg(q)).flat(), mensch(...platz[6], true, { f: ROT }), leise(tisch(.4, .2, tafel.length), .75), karten(.34, -1.5)]);
  /* 4 */ const leer = { 5: [-1.5, -.4, .9], 6: [-1.85, .28, 1.3], 2: [1.72, -.4, -.9], 1: [2.0, .28, -1.3] };
  Z.push([S.map((q, i) => leer[i] ? leise(stuhl(...leer[i]), .4) : weg(q)).flat(), sitzend.map(weg).flat(), mensch(-.68, .1, .62, false, { f: ROT }), flipchart(.38, -.35, 1.36, true), karten(.38, -.35, true)]);
  return Z.map(z => z.flat());
}
/* Kamera: leicht von oben. Im Gespräch am Tisch geht sie näher heran. */
const KAMERA = [{ n: .33, h: .62, g: 1 }, { n: .33, h: .62, g: 1 }, { n: .26, h: .66, g: 1.5 }, { n: .2, h: .93, g: 1.42 }], FERN = 9.5;
function bildpunkte(z, k) {
  const c = Math.cos(k.n), s = Math.sin(k.n);
  return z.map(q => {
    const y = q.p[1] - k.h, y2 = y * c - q.p[2] * s, t = y * s + q.p[2] * c, f = FERN / (FERN - t);
    let a = q.a === undefined ? 1 : q.a;
    if (q.n) { const v = q.n[1] * s + q.n[2] * c; a *= v < -.12 ? 0 : clamp(.6 + v * .7, .5, 1); } /* Rückseiten bleiben leer, sonst wirkt die Figur durchsichtig */
    return [q.p[0] * f * k.g, -y2 * f * k.g, f * (k.g > 1 ? 1.25 : 1), a, q.f, t, q.a === 0];
  });
}

const DAUER = 450;
export function stuhlkreis(el) {
  const rahmen = el.closest('[data-grafik="etappen-wechsel"]') || el.parentElement, K = [...rahmen.querySelectorAll('[data-etappe="kopf"]')], T = [...rahmen.querySelectorAll('[data-etappe="text"]')];
  const Z = zustaende().map((z, i) => bildpunkte(z, KAMERA[i])), handy = matchMedia('(max-width: 767px)'), n = Z[0].length, eins = KOPF.length + RUMPF.length + ARM.length + BEIN.length, stuehle = N * stuhl(0, 0, 0).length;
  const ordnung = Z.map(z => z.map((_, i) => i).sort((a, b) => z[a][5] - z[b][5])), fest = Array.from({ length: n }, (_, i) => i < stuehle || i >= stuehle + (N + 1) * eins); /* Stühle, Tafel, Tisch und Karten bewegen sich nicht */

  /* Ein Punkt zwischen zwei Ständen: [x, y, Grösse, Deckkraft, Farbe, –, weg]. Möbel blenden über, dafür braucht es zwei Punkte.
     «weg» heisst: Die ganze Person oder das Möbel ist in diesem Stand nicht da und verblasst am Platz. */
  const weich = (a, b, e) => a + (b - a) * e;
  const zwischen = (a, b, e, still) => {
    if (e <= 0) return [a]; if (e >= 1) return [b];
    if (b[6]) return [[a[0], a[1], a[2], a[3] * (1 - e), a[4], 0, a[6]]];
    if (a[6]) return [[b[0], b[1], b[2], b[3] * e, b[4], 0, e < .05]];
    if (still && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > .02) return [[a[0], a[1], a[2], a[3] * clamp(1 - e * 1.6, 0, 1), a[4]], [b[0], b[1], b[2], b[3] * clamp(e * 1.6 - .6, 0, 1), b[4]]];
    return [[weich(a[0], b[0], e), weich(a[1], b[1], e), weich(a[2], b[2], e), weich(a[3], b[3], e), e < .5 ? a[4] : b[4]]];
  };
  const male = (c, A, nach, p) => {
    const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d'), m = Math.min(w / 7.1, h / 3.2) * dpr, mx = c.width / 2, my = c.height * .555, B = Z[nach], r = Math.max(.62, m / dpr * .0155) * dpr, e = easeInOut(clamp(p, 0, 1));
    g.clearRect(0, 0, c.width, c.height);
    for (const i of ordnung[nach]) for (const q of zwischen(A[i], B[i], e, fest[i])) {
      if (q[3] < .02) continue;
      g.fillStyle = `rgba(${q[4][0]},${q[4][1]},${q[4][2]},${q[3].toFixed(2)})`;
      g.beginPath(); g.arc(mx + q[0] * m, my + q[1] * m, r * q[2], 0, TAU); g.fill();
    }
  };
  const leinwand = () => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); Object.assign(c.style, { display: 'block', width: '100%', height: '100%' }); return c; };

  /* Grosses Bild: folgt dem aktiven Begriff */
  const gross = leinwand(); gross.style.position = 'absolute'; gross.style.inset = '0';
  const bild = el.querySelector('img'); if (bild) bild.style.visibility = 'hidden';
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(gross);
  const lage = { von: Z[0], nach: 0, p: 1, t0: 0, an: false };
  const zeig = i => {
    if (i < 0 || i === lage.nach) return;
    /* Mitten im Wechsel: vom sichtbaren Stand aus weiter */
    const e = easeInOut(lage.p), B = Z[lage.nach];
    lage.von = lage.p >= 1 ? B : lage.von.map((a, k) => { const q = zwischen(a, B[k], e, fest[k]); return q.length > 1 && q[1][3] > q[0][3] ? q[1] : q[0]; });
    lage.nach = i;
    if (reduziert()) { lage.p = 1; male(gross, Z[i], i, 1); return; }
    lage.p = 0; lage.t0 = performance.now();
    if (lage.an) return;
    lage.an = true;
    takt(t => { lage.p = clamp((t - lage.t0) / DAUER, 0, 1); male(gross, lage.von, lage.nach, lage.p); if (lage.p < 1) return true; lage.an = false; return false; });
  };
  const folge = () => { if (!handy.matches) zeig(K.findIndex(k => k.classList.contains('is-aktiv'))); };
  const io = new MutationObserver(folge); K.forEach(k => io.observe(k, { attributes: true, attributeFilter: ['class'] }));

  /* Handy: in jedem Text ein kleines Bild, es kommt aus dem Zustand davor */
  let klein = null;
  const baueKlein = () => {
    klein = T.map((t, i) => {
      const h = document.createElement('div'), c = leinwand(); Object.assign(h.style, { height: '11.5rem', margin: '0 0 1rem' }); h.append(c); t.prepend(h);
      const fertig = () => male(c, Z[i], i, 1);
      let gespielt = reduziert() || !i;
      const starte = () => { if (gespielt) return; gespielt = true; const t0 = performance.now(); takt(z => { const p = clamp((z - t0) / (DAUER * 1.4), 0, 1); male(c, Z[i - 1], i, p); return p < 1; }); };
      if (gespielt) requestAnimationFrame(fertig); else { requestAnimationFrame(() => { if (!gespielt) male(c, Z[i - 1], i - 1, 1); }); sobaldNahe(h, starte, '0px 0px -25% 0px'); }
      return { h, fertig: () => { if (gespielt) fertig(); } };
    });
  };
  let war = null;
  const stelle = () => {
    const neu = war !== null ? war !== handy.matches : handy.matches; war = handy.matches;
    if (handy.matches) { if (!klein) baueKlein(); klein.forEach(k => { k.h.style.display = ''; k.fertig(); }); }
    else { if (klein) klein.forEach(k => { k.h.style.display = 'none'; }); folge(); male(gross, lage.von, lage.nach, lage.p); }
    if (neu) rahmen.dispatchEvent(new Event('etappen-neu'));
  };
  addEventListener('resize', stelle); handy.addEventListener('change', stelle);
  stelle();
}
