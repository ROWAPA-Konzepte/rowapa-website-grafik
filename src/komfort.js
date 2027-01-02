/* Die Komfortzone wächst (ab 2.20.0, Entscheid 773). Auf /verkaufstrainings, /broker-excellence und /e-learnings, prozessorientierte Ausbildung.
   Drei Kreise: Komfortzone, Entwicklungszone, Stresszone. Sieben Personen als Punkte.
     1 Entwicklungsphase           sie treten an den Rand der Komfortzone und finden ihr Warum (Punkt in Plum)
     2 Trainings- und Praxisphase  sie gehen in die Entwicklungszone und wechseln zwischen Training (rechts) und Praxis (links)
     3 Umsetzungsphase             die Komfortzone ist so gross wie vorher die Entwicklungszone, dazu die Zertifizierung
   data-grafik="komfort" am Bildrahmen, im Abschnitt mit data-grafik="etappen-klapp". Der Stand folgt dem aktiven [data-etappe="kopf"].
   data-worte = zehn Wörter mit | getrennt: Komfortzone | Entwicklungszone | Stresszone | Ihr Team | Mein Warum | Training | Praxis |
   Die neue Komfortzone | Start | Zertifizierung. data-ich="ja": Eine Person ist hervorgehoben (Seiten in der Du-Form), die anderen sind hell.
   Auf dem Handy steht in jedem offenen Text ein eigenes kleines Bild. Ohne Skript bleibt das Bild im Rahmen stehen (Stand 3).
   Bei «Bewegung reduzieren» wechselt das Bild ohne Bewegung. Die drei Zonen sind ein Denkbild, kein Beleg (Entscheid 759). */
import { reduziert, sobaldNahe, sichtbar } from './util.js';

const NS = 'http://www.w3.org/2000/svg', R = [95, 190, 262];
const auf = (r, g) => [Math.cos(g * Math.PI / 180) * r, Math.sin(g * Math.PI / 180) * r];
/* Lage der sieben Personen je Stand, Mitte = 0/0 */
const LAGE = [
  [[0, -6], [30, 18], [-32, 14], [16, -44], [-22, -42], [-4, 46], [50, -16]],
  [-64, -40, -16, 8, 32, 56, 80].map(g => auf(95, g)),
  [-62, -38, -14, 10, 34, 58, 82].map(g => auf(150, g)),
  [[62, -90], [140, 62], [132, 12], [132, -38], [140, 122], [132, 172], [20, 90]].map(a => auf(...a))
];
const KURVE = 'cubic-bezier(.35,.05,.2,1)';

function zeichnung(el, klein) {
  const W = (el.getAttribute('data-worte') || '').split('|').map(t => t.trim()), ich = el.getAttribute('data-ich') === 'ja', still = reduziert();
  const mach = (n, a, zu, t) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (t) e.textContent = t; zu.appendChild(e); return e; };
  const weich = (e, was) => { e.style.transition = still ? 'none' : was; return e; }, mitte = e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; return e; };
  const S = klein ? 24 : 15;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', klein ? '-282 -276 564 552' : '-300 -276 600 552'); svg.setAttribute('role', 'img');
  const alt = el.querySelector('img'); svg.setAttribute('aria-label', (alt && alt.alt) || W.join(', '));
  svg.style.cssText = `display:block;width:100%;height:100%;overflow:visible;font:600 ${S}px/1 inherit;font-family:inherit`;
  mach('circle', { r: R[2], fill: 'none', stroke: '#A0C4DF', 'stroke-opacity': .5, 'stroke-width': 1.5, 'stroke-dasharray': '3 8' }, svg);
  mach('circle', { r: R[1], fill: '#486EA3', 'fill-opacity': .34 }, svg);
  const zone = mitte(mach('circle', { r: R[0], fill: '#486EA3' }, svg));
  mach('circle', { r: R[0], fill: 'none', stroke: '#D9E7F2', 'stroke-opacity': .7, 'stroke-width': 1.5, 'stroke-dasharray': '5 6' }, svg);
  const wort = (t, x, y, ab, bis, farbe = '#D9E7F2', fein) => { const e = weich(mach('text', { x, y, fill: farbe, 'text-anchor': 'middle', 'font-size': S, 'font-weight': fein ? 400 : 600 }, svg, t), 'opacity .5s ease'); return { e, ab, bis }; };
  const T = [
    wort(W[2], 0, klein ? -226 : -234, 0, 3, '#A0C4DF', true), wort(W[1], 0, -155, 0, 2), wort(W[0], klein ? 0 : -16, 6, 0, 1, '#FFFFFF'),
    /* Auf dem Handy stehen die grossen Wörter näher an der Mitte, damit nichts über den Rand läuft */
    ich ? wort(W[3], klein ? 132 : 124, klein ? 20 : 18, 1, 1, '#FFFFFF') : wort(W[3], klein ? 176 : 146, -62, 1, 1, '#FFFFFF'),
    wort(W[4], klein ? 190 : 212, klein ? 176 : 146, 1, 1, '#FFFFFF'),
    wort(W[5], 234, 6, 2, 2, '#FFFFFF'), wort(W[6], klein ? -232 : -228, 6, 2, 2, '#FFFFFF'),
    wort(W[7], klein ? -36 : 0, klein ? -116 : -146, 3, 3, '#FFFFFF'), wort(W[8], 0, klein ? 84 : 80, 3, 3, '#FFFFFF', true), wort(W[9], klein ? 190 : 222, klein ? -188 : -150, 3, 3, '#FFFFFF')
  ];
  if (klein) T[7].e.setAttribute('font-size', 22);
  /* Die gepunktete Linie der Stresszone setzt hinter diesen vier Wörtern aus (ab 2.20.2) */
  [4, 5, 6, 9].forEach(i => Object.assign(T[i].e.style, { paintOrder: 'stroke', stroke: '#1D3149', strokeWidth: '7px', strokeLinejoin: 'round' }));
  /* Linie vom Wort zum Punkt: bei «Du» zur hervorgehobenen Person, sonst zum Rand der Gruppe */
  const ende = ich ? [auf(95, 8)[0] + 8, auf(95, 8)[1] + 16] : [100, 66];
  const strich = weich(mach('path', { d: klein ? `M178 150L${ende}` : `M166 128L${ende}`, stroke: '#B93E70', 'stroke-width': 2, fill: 'none' }, svg), 'opacity .5s ease');
  const P = LAGE[0].map((_, i) => {
    const g = weich(mach('g', {}, svg), `transform .9s ${KURVE}`), h = mach('g', {}, g), dabei = !ich || i === 3;
    mach('circle', { r: ich ? (dabei ? 16 : 11) : 13, fill: dabei ? '#FFFFFF' : '#A0C4DF', 'fill-opacity': dabei ? 1 : .75 }, h);
    const k = dabei ? weich(mitte(mach('circle', { r: ich ? 8 : 6, fill: '#AA1351' }, h)), 'transform .6s ease .5s') : null;
    return { g, h, k, i };
  });
  if (ich) svg.appendChild(P[3].g);
  const haken = weich(mitte(mach('g', {}, svg)), 'transform .5s ease');
  mach('circle', { cx: 134, cy: -134, r: 30, fill: '#AA1351' }, haken); mach('path', { d: 'M121 -134l9 9 17-19', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, haken);
  let stand = -1, lauf = [], da = true;
  /* Wechsel zwischen Training und Praxis: alle gehen einmal hinüber und zurück, leicht versetzt, danach ruht das Bild (ab 2.20.1, keine Dauerbewegung) */
  const pendeln = an => {
    lauf.forEach(a => a.cancel()); lauf = [];
    if (!an || still) return;
    lauf = P.map(p => { const w = { transform: `translate(${-2 * LAGE[2][p.i][0]}px,0)` }, null_ = { transform: 'translate(0,0)' }, e = 'cubic-bezier(.45,0,.3,1)'; return p.h.animate([{ ...null_, easing: e }, { ...w, offset: .38 }, { ...w, offset: .56, easing: e }, null_], { duration: 3200, delay: 250 + p.i * 40 }); });
    if (!da) lauf.forEach(a => a.pause());
  };
  const zeige = n => {
    if (n === stand) return;
    stand = n;
    P.forEach(p => { p.g.style.transform = `translate(${LAGE[n][p.i][0].toFixed(1)}px,${LAGE[n][p.i][1].toFixed(1)}px)`; if (p.k) p.k.style.transform = n ? 'none' : 'scale(0)'; });
    if (!still) zone.style.transition = 'transform 1.1s cubic-bezier(.2,.6,.2,1)';
    zone.style.transform = `scale(${[1, 1, 1.5, 2][n]})`;
    T.forEach(w => { const an = n >= w.ab && n <= w.bis; w.e.style.transitionDelay = an && w.ab ? '.25s' : '0s'; w.e.style.opacity = an ? 1 : 0; });
    strich.style.transitionDelay = n === 1 ? '.3s' : '0s'; strich.style.opacity = n === 1 ? 1 : 0;
    haken.style.transform = n === 3 ? 'none' : 'scale(0)'; haken.style.transitionDelay = n === 3 && !still ? '.3s' : '0s';
    pendeln(n === 2);
  };
  sichtbar(svg, v => { da = v; lauf.forEach(a => { if (a.playState !== 'finished') v ? a.play() : a.pause(); }); });
  /* Die Wörter bleiben auch in einer kleinen Zeichnung mindestens 13 px gross, zum Beispiel auf dem Tablet (ab 2.20.3) */
  const schrift = () => {
    if (klein) return;
    const b = svg.getBoundingClientRect(), m = Math.min(b.width / 600, b.height / 552);
    if (m) T.forEach(w => w.e.setAttribute('font-size', Math.min(20, Math.max(S, 13.1 / m)).toFixed(1)));
  };
  zeige(0);
  return { svg, zeige, schrift };
}

export function komfort(el) {
  const rahmen = el.closest('[data-grafik="etappen-klapp"]') || el.parentElement, K = [...rahmen.querySelectorAll('[data-etappe="kopf"]')], T = [...rahmen.querySelectorAll('[data-etappe="text"]')];
  const handy = matchMedia('(max-width: 767px)'), still = reduziert(), ersatz = el.querySelector('img');
  const gross = zeichnung(el, false);
  let bereit = still, klein = null, war = null;
  if (ersatz) ersatz.style.display = 'none';
  el.append(gross.svg);
  const folge = () => { const i = K.findIndex(k => k.classList.contains('is-aktiv')); if (bereit && !handy.matches && i >= 0) gross.zeige(i + 1); };
  const io = new MutationObserver(folge); K.forEach(k => io.observe(k, { attributes: true, attributeFilter: ['class'] }));
  if (!still) sobaldNahe(el, () => { bereit = true; folge(); }, '0px 0px -30% 0px');
  const baueKlein = () => T.map((t, i) => {
    const h = document.createElement('div'), z = zeichnung(el, true); h.style.margin = '.5rem 0 1rem'; h.style.aspectRatio = '564 / 552'; h.append(z.svg); t.prepend(h);
    if (i) z.zeige(i);
    if (still) z.zeige(i + 1); else sobaldNahe(h, () => z.zeige(i + 1), '0px 0px -35% 0px');
    return h;
  });
  const stelle = () => {
    const neu = war !== null ? war !== handy.matches : handy.matches; war = handy.matches;
    if (handy.matches && !klein) klein = baueKlein();
    if (klein) klein.forEach(h => { h.style.display = handy.matches ? '' : 'none'; });
    gross.schrift();
    folge();
    if (neu) rahmen.dispatchEvent(new Event('etappen-neu'));
  };
  addEventListener('resize', stelle); handy.addEventListener('change', stelle);
  stelle();
}
