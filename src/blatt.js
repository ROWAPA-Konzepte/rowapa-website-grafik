/* Blatt (ab 1.92.0), auf «Performance-Dialog», Abschnitt «Ihr Ergebnis»: data-grafik="blatt" um beide Spalten.
   Die Erklärungen [data-blatt="punkt"] schreiben nacheinander ihren Teil [data-blatt="teil"] auf das Blatt [data-blatt="blatt"]. Danach erscheint
   [data-blatt="hand"]. Läuft einmal, sobald der Abschnitt im Bild ist; ein Klick auf eine Erklärung zeigt ihren Teil sofort.
   Aktive Elemente erhalten die Klasse is-aktiv. Ohne Skript und bei «Bewegung reduzieren» steht alles fertig da. */
import { reduziert } from './util.js';

export function blatt(el) {
  const alle = n => [...el.querySelectorAll(`[data-blatt="${n}"]`)];
  const P = alle('punkt'), T = alle('teil'), hand = alle('hand')[0], ruhig = reduziert(), n = Math.min(P.length, T.length);
  if (!n) return;
  let uhr = [], steht = T.map(() => ruhig);
  const zeilen = t => [...t.querySelectorAll('p')];
  if (!ruhig) {
    T.forEach(t => { t.style.opacity = '.14'; t.style.transition = 'opacity .5s ease, background-color .4s, border-color .4s'; zeilen(t).forEach(z => { z.style.clipPath = 'inset(0 100% 0 0)'; }); });
    if (hand) { hand.style.opacity = '0'; hand.style.transform = 'translateY(1.5rem)'; hand.style.transition = 'opacity .6s ease .3s, transform .7s cubic-bezier(.2,.8,.3,1) .3s'; }
  }
  const schreib = i => {
    if (steht[i]) return;
    steht[i] = true; T[i].style.opacity = '1';
    zeilen(T[i]).forEach((z, k) => { z.style.transition = `clip-path .8s ease ${k * .26}s`; z.style.clipPath = 'inset(0 0 0 0)'; });
    if (hand && steht.every(Boolean)) { hand.style.opacity = '1'; hand.style.transform = 'none'; }
  };
  const zeig = i => {
    P.forEach((p, k) => { p.classList.toggle('is-aktiv', k === i); p.setAttribute('aria-pressed', k === i); });
    T.forEach((t, k) => t.classList.toggle('is-aktiv', k === i));
    for (let k = 0; k <= Math.min(i, n - 1); k++) schreib(k);
  };
  P.forEach((p, i) => {
    p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('aria-pressed', 'false'); p.style.cursor = 'pointer';
    const f = () => { uhr.forEach(clearTimeout); for (let k = i + 1; k < n; k++) schreib(k); zeig(i); };
    p.addEventListener('click', f);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
  });
  if (ruhig) return;
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    uhr = [...Array(n)].map((_, i) => setTimeout(() => zeig(i), 300 + i * 1400));
    uhr.push(setTimeout(() => zeig(-1), 300 + n * 1400 + 600));
  }, { threshold: .35 });
  io.observe(el);
}
