/* Profil (ab 1.65.0): Ein Profil baut sich aus einzelnen Bausteinen auf, zuerst auf «Anker».
   data-grafik="profil-kopf"  Profil im Header: die Bausteine [data-profil="teil"] setzen sich einmal zusammen.
   data-grafik="profil-lose"  lose Blätter [data-profil="blatt"]: rücken beim Scrollen leicht auseinander.
   data-grafik="profil"       Kernszene an der Section. Darin:
   - [data-profil="buehne"]   bleibt am Computer stehen, solange der Abschnitt läuft
   - [data-profil="schritt"]  Text je Phase (aktiv: heller Titel und Linie in Sea Cliff) mit seinem Baustein [data-profil="ebene"]
   - [data-profil="stapel"]   leeres Feld: hier liegen am Computer die Bausteine übereinander und öffnen sich am Schluss räumlich
   - [data-profil="schluss"]  Satz, der zum geöffneten Profil gehört
   - [data-profil="linie"]    leeres Feld: hier zeichnet das Skript die Entwicklungskurve
   Auf Tablet und Handy steht nichts still: Jeder Baustein bleibt unter seinem Text, am Schluss folgt das geöffnete Profil.
   Ohne Skript und bei «Bewegung reduzieren» stehen Texte und Bausteine einfach untereinander. */
import { reduziert, clamp, easeOut, easeInOut, lerp, takt, sichtbar } from './util.js';

const LINIE = 'M2 60 C40 56 58 50 86 47 S140 40 168 31 S232 20 298 8';
const NS = 'http://www.w3.org/2000/svg';

function kurven(root) {
  return [...root.querySelectorAll('[data-profil="linie"]')].map(f => {
    f.innerHTML = '<svg viewBox="0 0 300 72" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style="display:block;overflow:visible"><path d="M2 70H298M2 46H298M2 22H298" stroke="#E8E9E9" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    const p = document.createElementNS(NS, 'path');
    Object.entries({ d: LINIE, fill: 'none', stroke: '#486EA3', 'stroke-width': 3, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', pathLength: 1 }).forEach(([k, v]) => p.setAttribute(k, v));
    f.firstChild.appendChild(p);
    return p;
  });
}
/* Kurve von 0 bis 1 gezeichnet; mit non-scaling-stroke zählt die Strichlänge in Pixeln, darum über eine Maske */
const zeichne = (p, t) => { p.style.clipPath = t >= 1 ? '' : 'inset(-10px ' + (100 - 100 * t).toFixed(1) + '% -10px -4px)'; };

function kopf(el) {
  const T = [...el.querySelectorAll('[data-profil="teil"]')], K = kurven(el), fl = el.firstElementChild;
  if (!fl) return;
  const gross = () => innerWidth >= 992;
  if (reduziert()) { if (gross()) fl.style.transform = 'rotateY(-14deg) rotateX(5deg)'; return; }
  const W = [...el.querySelectorAll('.pr-balken_wert')];
  const weg = [[-70, -90, 220, -8], [-190, 40, 320, -12], [170, -60, 380, 10], [210, 60, 260, 14], [-60, 150, 300, 6]];
  fl.style.transformStyle = 'preserve-3d';
  W.forEach(w => { w.style.transformOrigin = '0 50%'; });
  let t0 = 0;
  takt(t => {
    t0 = t0 || t;
    const s = (t - t0) / 1000, k = gross() ? 1 : .35;
    const g = easeOut(clamp(s / 2.4, 0, 1)), dreh = gross() ? 1 : 0;
    fl.style.transform = `rotateY(${(-26 + 12 * g) * dreh}deg) rotateX(${(12 - 7 * g) * dreh}deg)`;
    T.forEach((e, i) => {
      const [x, y, z, r] = weg[i % weg.length], a = clamp((s - i * .14) / 1.5, 0, 1), u = 1 - easeInOut(a);
      e.style.opacity = clamp(a * 2.2, 0, 1);
      e.style.transform = u ? `translate3d(${x * u * k}px,${y * u * k}px,${z * u * k}px) rotate(${r * u * k}deg)` : '';
    });
    W.forEach((w, i) => { w.style.transform = `scaleX(${easeOut(clamp((s - 1.5 - i * .12) / .9, 0, 1))})`; });
    K.forEach(p => zeichne(p, easeInOut(clamp((s - 1.8) / 1.4, 0, 1))));
    return s < 3.4;
  });
}

function lose(el) {
  if (reduziert()) return;
  const B = [...el.querySelectorAll('[data-profil="blatt"]')];
  const basis = [[0, 0, -7], [0, 20, 4], [0, -12, 9]], drift = [[-22, 26, -5], [6, -30, 4], [22, 30, 5]];
  let da = false, wert = -1;
  const lauf = () => {
    const r = el.getBoundingClientRect(), z = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
    wert = wert < 0 ? z : lerp(wert, z, .1);
    const k = innerWidth >= 992 ? 1 : .3;
    B.forEach((b, i) => { const a = basis[i % 3], d = drift[i % 3], v = wert * 2 - .6; b.style.transform = `translate(${a[0] + d[0] * v * k}px,${a[1] + d[1] * v * k}px) rotate(${a[2] + d[2] * v}deg)`; });
    return da;
  };
  sichtbar(el, s => { if (s && !da) { da = true; takt(lauf); } da = s; }, '100px');
}

/* Der Stapel: vier Ebenen auf einer Glasplatte. q läuft von 0 bis 5: je 1 pro Phase, am Schluss öffnet sich das Profil. */
const B = 440, H = 600, ABSTAND = 150;
function stapel(feld, ebenen) {
  feld.setAttribute('aria-hidden', 'true');
  Object.assign(feld.style, { position: 'relative', height: H + 'px', perspective: '2800px' });
  const s = document.createElement('div');
  Object.assign(s.style, { position: 'absolute', left: '50%', top: '50%', width: B + 'px', height: H + 'px', transformStyle: 'preserve-3d', willChange: 'transform' });
  const platte = () => {
    const p = document.createElement('div');
    Object.assign(p.style, { position: 'absolute', inset: '0', borderRadius: '16px', transformStyle: 'preserve-3d' });
    const glas = document.createElement('div');
    Object.assign(glas.style, { position: 'absolute', inset: '0', borderRadius: '16px', background: 'rgba(160,196,223,.07)', boxShadow: 'inset 0 0 0 1px rgba(160,196,223,.32)' });
    p.appendChild(glas); s.appendChild(p);
    return { p, glas };
  };
  const P = ebenen.map(e => {
    const o = platte();
    Object.assign(e.style, { position: 'absolute', left: '16px', right: '16px', maxWidth: 'none' });
    o.e = e; o.p.appendChild(e);
    o.punkt = document.createElement('div');
    Object.assign(o.punkt.style, { position: 'absolute', right: '4px', width: '8px', height: '8px', borderRadius: '50%', background: '#AA1351', opacity: '0' });
    o.p.appendChild(o.punkt);
    return o;
  });
  /* ein feiner Faden verbindet alle Ebenen: dieselben Daten */
  const faden = document.createElement('div');
  Object.assign(faden.style, { position: 'absolute', left: B - 9 + 'px', top: '0', width: '2px', height: ABSTAND * (P.length - 1) + 'px', background: '#AA1351', transformOrigin: '50% 0', opacity: '0' });
  /* leere Plätze auf der Grundplatte zeigen, wo noch etwas dazukommt */
  const plaetze = ebenen.map(() => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'absolute', left: '16px', right: '16px', borderRadius: '8px', border: '1px dashed rgba(160,196,223,.3)', boxSizing: 'border-box' });
    P[0].glas.appendChild(d); return d;
  });
  s.appendChild(faden);
  feld.appendChild(s);
  let y = 16;
  const messen = () => {
    y = 16;
    P.forEach((o, i) => { const h = o.e.offsetHeight; o.e.style.top = plaetze[i].style.top = y + 'px'; plaetze[i].style.height = h + 'px'; y += h + 12; });
    const h = y + 4;
    s.style.height = h + 'px'; [faden, ...P.map(o => o.punkt)].forEach((f, i) => { f.style.top = h * .62 - (i ? 4 : 0) + 'px'; });
    return h;
  };
  let hoehe = messen();
  const K = P.map(o => [...o.p.querySelectorAll('.pr-balken_wert')]), L = P.map(o => [...o.p.querySelectorAll('[data-profil="linie"] path:last-child')]);
  P.forEach((o, i) => K[i].forEach(w => { w.style.transformOrigin = '0 50%'; }));
  return {
    messen: () => { hoehe = messen(); return hoehe; },
    setze(q, mass) {
      const auf = easeInOut(clamp((q - 4) / .75, 0, 1)), ruhe = Math.sin(clamp(q / 4, 0, 1) * Math.PI);
      const m = lerp(mass, Math.min(mass * .84, feld.offsetWidth / (B + (innerWidth < 768 ? 320 : 260))), auf);
      s.style.transform = `translate(-50%,-50%) translate(${(-auf * 24 * m).toFixed(1)}px,${(auf * 165 * m).toFixed(1)}px) scale(${m.toFixed(3)}) rotateX(${(8 - 2 * ruhe + 42 * auf).toFixed(2)}deg) rotateY(${(-14 * (1 - auf)).toFixed(2)}deg) rotateZ(${(-30 * auf).toFixed(2)}deg)`;
      P.forEach((o, i) => {
        const a = clamp((q - i + .15) / .7, 0, 1), k = easeOut(a);
        o.p.style.transform = `translate3d(0,${(60 * (1 - k)).toFixed(1)}px,${(340 * (1 - k) + ABSTAND * (P.length - 1 - i) * auf + i).toFixed(1)}px)`;
        o.e.style.opacity = clamp(a * 2, 0, 1).toFixed(2);
        o.glas.style.opacity = i ? auf.toFixed(2) : '1';
        K[i].forEach((w, j) => { w.style.transform = `scaleX(${easeOut(clamp((q - i - .3 - j * .08) / .5, 0, 1)).toFixed(3)})`; });
        plaetze[i].style.opacity = ((1 - k) * (1 - auf)).toFixed(2);
        L[i].forEach(p => zeichne(p, clamp((q - i - .3) / .5, 0, 1)));
      });
      [faden, ...P.map(o => o.punkt)].forEach(f => { f.style.opacity = auf.toFixed(2); });
      faden.style.transform = `rotateX(90deg) scaleY(${auf.toFixed(3)})`;
    }
  };
}

function kern(sec) {
  const wahl = n => sec.querySelector('[data-profil="' + n + '"]');
  const buehne = wahl('buehne'), feld = wahl('stapel'), schluss = wahl('schluss');
  const S = [...sec.querySelectorAll('[data-profil="schritt"]')], E = S.map(s => s.querySelector('[data-profil="ebene"]'));
  if (!buehne || !feld || S.length < 2 || E.some(e => !e)) return;
  kurven(sec);
  if (reduziert()) { feld.style.display = 'none'; return; }
  const n = S.length, D = 2.9;
  let art = '', st = null, q = -1, da = false, akt = -1;
  /* is = null: alle Phasen in der Grundfarbe */
  const markiere = is => S.forEach((s, i) => {
    const x = s.firstElementChild, h = x.querySelector('h3'), an = is && is(i);
    x.style.transition = 'border-color .4s'; x.style.borderLeftColor = an ? '#A0C4DF' : '';
    if (h) { h.style.transition = 'color .4s'; h.style.color = !is || an ? '' : 'rgba(255,255,255,.7)'; }
  });
  const heim = () => { E.forEach((e, i) => { e.removeAttribute('style'); e.querySelectorAll('.pr-balken_wert,path').forEach(x => { x.style.transform = ''; x.style.clipPath = ''; }); S[i].appendChild(e); }); feld.innerHTML = ''; feld.removeAttribute('style'); st = null; };
  const oben = () => sec.getBoundingClientRect().top;
  const ziel = () => {
    if (art === 'steht') return clamp(-oben() / (sec.offsetHeight - innerHeight), 0, 1) * 5;
    return clamp((innerHeight * .85 - feld.getBoundingClientRect().top) / (innerHeight * .55), 0, 1) + 4;
  };
  const mass = () => Math.min(1.12, (art === 'steht' ? innerHeight - 96 : 9999) / (st.hoehe + 40), feld.offsetWidth / (B + (art === 'steht' ? 40 : 60)));
  const zeige = () => {
    st.setze(q, st.mass);
    if (art !== 'steht') return;
    const a = clamp(Math.floor(q + .15), 0, n);
    if (a === akt) return;
    akt = a;
    markiere(i => a === n || i === a);
    if (schluss) { schluss.style.transition = 'opacity .5s'; schluss.style.opacity = a === n ? '1' : '0'; }
  };
  const lauf = () => {
    const z = ziel();
    if (Math.abs(z - q) > .0005) { q = q < 0 ? z : lerp(q, z, .14); zeige(); }
    return da;
  };
  const bauen = () => {
    heim();
    sec.style.height = ''; Object.assign(buehne.style, { position: '', top: '', height: '', display: '', flexDirection: '', justifyContent: '' });
    akt = -1; q = -1;
    if (schluss) schluss.style.opacity = '';
    const breit = innerWidth >= 992;
    if (breit) { st = stapel(feld, E); art = 'steht'; }
    if (!breit || buehne.offsetHeight > innerHeight + 64) {
      if (breit) heim();
      art = 'fliesst';
      markiere(null);
      st = stapel(feld, E.map(e => e.cloneNode(true)));
    }
    st.hoehe = st.messen();
    st.mass = mass();
    if (art === 'steht') {
      sec.style.height = Math.round(innerHeight * (1 + D)) + 'px';
      Object.assign(buehne.style, { position: 'sticky', top: '0', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'clip' });
    } else { feld.style.height = Math.round(st.mass * 680) + 'px'; buehne.style.overflow = 'clip'; }
    q = ziel(); zeige();
  };
  bauen();
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; bauen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (st) { st.hoehe = st.messen(); st.mass = mass(); zeige(); } });
  sichtbar(sec, s => { if (s && !da) { da = true; takt(lauf); } da = s; }, '100px');
}

export function profil(el, art) {
  if (art === 'profil-kopf') kopf(el);
  else if (art === 'profil-lose') lose(el);
  else kern(el);
}
