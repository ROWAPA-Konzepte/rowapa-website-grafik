/* Start (ab 1.72.0), zuerst auf «Anker», Abschnitt «So starten wir gemeinsam».
   data-grafik="schritte"  am Raster mit [data-start-teil="schritt"]: Die Linie zeichnet sich von links nach rechts, bei jedem Punkt
                           erscheint der Schritt. Untereinander stehende Schritte erscheinen einzeln beim Scrollen.
   data-grafik="ausbau"    am Raster mit [data-start-teil="stufe"]: Je Stufe erscheint zuerst das Zeichen, dann die Verbindung, dann die
                           Systeme, die neuen zuletzt. Klassen: sk-anker, sk-strang, sk-systeme, sk-system (is-neu).
   Läuft einmal. Ohne Skript und bei «Bewegung reduzieren» steht alles ruhig da. */
import { sichtbar } from './util.js';

const WEICH = 'cubic-bezier(.2,.7,.2,1)';
const spiele = (e, bilder, dauer, wann) => { e.style.opacity = ''; e.animate(bilder, { duration: dauer, delay: wann, easing: WEICH, fill: 'backwards' }); };
const AUF = [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }];
const PLOPP = [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: .7 }, { opacity: 1, transform: 'none' }];

/* Jeder Teil startet, wenn er ins Bild kommt; stehen mehrere in einer Reihe, folgen sie im Abstand «takt» aufeinander */
function reihen(el, takt, spiel) {
  const T = [...el.querySelectorAll('[data-start-teil]')];
  T.forEach(t => {
    let los = false;
    sichtbar(t, s => {
      if (!s || los) return;
      los = true;
      spiel(t, T.filter(x => x !== t && x.offsetTop === t.offsetTop && x.offsetLeft < t.offsetLeft).length * takt);
    }, '0px 0px -18% 0px');
  });
  return T;
}

export function schritte(el) {
  const L = new Map(), rest = t => [...t.children].filter(c => c !== L.get(t) && !c.classList.contains('st-punkt'));
  const T = reihen(el, 650, (t, w) => {
    spiele(L.get(t), [{ transform: 'scaleX(0)' }, { transform: 'none' }], 900, w);
    const p = t.querySelector('.st-punkt'); if (p) spiele(p, PLOPP, 450, w);
    rest(t).forEach((e, i) => spiele(e, AUF, 600, w + 120 + i * 90));
  });
  T.forEach(t => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'absolute', left: 0, right: 0, top: '-2px', height: '2px', background: '#1D3149', transformOrigin: '0 50%', opacity: 0 });
    t.style.borderTopColor = '#1D314924'; t.prepend(d); L.set(t, d);
    [...t.children].forEach(e => { e.style.opacity = 0; });
  });
}

export function ausbau(el) {
  const teile = t => ({ z: t.querySelector('.sk-anker'), s: t.querySelector('.sk-strang'), r: t.querySelector('.sk-systeme'), a: t.querySelector('.sk-allein'),
    alt: [...t.querySelectorAll('.sk-system:not(.is-neu)')], neu: [...t.querySelectorAll('.sk-system.is-neu')] });
  const T = reihen(el, 900, (t, w) => {
    const q = teile(t);
    if (q.z) spiele(q.z, PLOPP, 600, w);
    if (q.a) spiele(q.a, AUF, 600, w + 400);
    if (q.s) { q.s.style.transformOrigin = '50% 0'; spiele(q.s, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 350, w + 350); }
    if (q.r) spiele(q.r, [{ opacity: 0 }, { opacity: 1 }], 350, w + 600);
    q.alt.forEach((e, i) => spiele(e, AUF, 400, w + 650 + i * 60));
    q.neu.forEach((e, i) => spiele(e, PLOPP, 500, w + 850 + i * 160));
  });
  T.forEach(t => { const q = teile(t); [q.z, q.s, q.r, q.a, ...q.alt, ...q.neu].forEach(e => { if (e) e.style.opacity = 0; }); });
}
