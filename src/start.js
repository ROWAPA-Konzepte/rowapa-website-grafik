/* Start (ab 1.72.0), zuerst auf «Anker», Abschnitt «So starten wir gemeinsam».
   data-grafik="schritte"  am Raster mit [data-start-teil="schritt"]: Die Linie zeichnet sich von links nach rechts, bei jedem Punkt
                           erscheint der Schritt. Untereinander stehende Schritte erscheinen einzeln beim Scrollen.
   data-grafik="ausbau"    am Raster mit [data-start-teil="stufe"]: dreimal dasselbe Tablet, am Anker hängt eine Kette. Je Stufe wächst die
                           Kette von oben nach unten, jedes verbundene Glied leuchtet auf, neue Glieder in Plum (ab 1.73.0).
                           Klassen: sk-schirm, sk-zeile, sk-kette, sk-knoten, sk-label, sk-icon, sk-neu, je mit is-neu oder is-aus.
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
  const T = reihen(el, 1100, (t, w) => {
    spiele(t.querySelector('.sk-schirm'), AUF, 700, w);
    let n = 0;
    t.querySelectorAll('.sk-zeile').forEach(z => {
      const k = z.querySelector('.sk-knoten'); if (!k || k.matches('.is-aus')) return;
      const neu = k.matches('.is-neu'), a = w + 450 + (n += neu ? 190 : 80), g = z.querySelector('.sk-kette'), m = z.querySelector('.sk-neu');
      g.style.transformOrigin = '50% 0';
      g.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: neu ? 260 : 140, delay: a, easing: 'linear', fill: 'backwards' });
      k.animate(PLOPP, { duration: 450, delay: a + 120, easing: WEICH, fill: 'backwards' });
      z.querySelectorAll('.sk-icon,.sk-label').forEach(e => e.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 400, delay: a + 120, fill: 'backwards' }));
      if (m) m.animate(AUF, { duration: 450, delay: a + 260, easing: WEICH, fill: 'backwards' });
    });
  });
  T.forEach(t => { const s = t.querySelector('.sk-schirm'); if (s) s.style.opacity = 0; });
}
