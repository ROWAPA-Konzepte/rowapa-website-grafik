/* Lernpfad (ab 2.5.0): Drei Etappen mit Punkten auf einer Linie. data-grafik="lernpfad" am Raster, [data-pfad="linie"] = die Linie.
   Beim Erreichen läuft die Linie einmal von Punkt zu Punkt (auf dem Handy nach unten). Ist sie bei einem Punkt, füllt er sich.
   Die Icons darunter zeichnen sich selbst (linien.js). Der Text steht immer da. */
import { reduziert, takt, clamp, easeInOut } from './util.js';

export function lernpfad(el) {
  const L = el.querySelector('[data-pfad="linie"]'), P = [...el.querySelectorAll('.pfad_punkt')];
  if (!L || !P.length || reduziert() || el.getBoundingClientRect().top < innerHeight * .75) return;
  const hoch = () => innerWidth < 768, setze = t => {
    L.style.transform = hoch() ? `scaleY(${t})` : `scaleX(${t})`;
    P.forEach((p, i) => { const an = t >= (i / P.length) - .001 && t > 0; p.style.backgroundColor = an ? '' : 'var(--_theme---hintergrund, #fff)'; p.style.transform = an ? 'scale(1)' : 'scale(.72)'; });
  };
  P.forEach(p => { p.style.transition = 'background-color .25s ease, transform .35s cubic-bezier(.2,.7,.2,1)'; });
  setze(0);
  const io = new IntersectionObserver(e => {
    if (!e.some(x => x.isIntersecting)) return;
    io.disconnect(); const t0 = performance.now(), dauer = hoch() ? 3200 : 2600;
    takt(t => { const f = clamp((t - t0) / dauer, 0, 1); setze(easeInOut(f) * .4 + f * .6); return f < 1; });
  }, { rootMargin: '0px 0px -30% 0px' });
  io.observe(el);
}
