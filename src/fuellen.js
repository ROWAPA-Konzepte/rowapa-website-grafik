/* Füllen (ab 2.2.0): Balken und Felder füllen sich beim Scrollen von links nach rechts, eines nach dem anderen. data-grafik="fuellen" am Behälter,
   data-fuell an jedem Element, das sich füllt (Reihenfolge wie auf der Seite). Fertig ist alles, wenn der Abschnitt oben anliegt.
   Es geht nur vorwärts: Wer zurückscrollt, sieht das fertige Bild. Die Seite wird nie gebremst. Eingesetzt auf der CAS-Seite (Module, «Und danach»).
   Ohne Skript, bei «Bewegung reduzieren» oder wenn der Behälter beim Start schon sichtbar ist, steht das fertige Bild da. */
import { reduziert, clamp } from './util.js';

export function fuellen(el) {
  const T = [...el.querySelectorAll('[data-fuell]')], n = T.length;
  if (!n || reduziert() || el.getBoundingClientRect().top < innerHeight * 0.9) return;
  const sek = el.closest('section') || el, breit = 1 / Math.min(n, 4);          /* höchstens vier füllen sich gleichzeitig */
  let hoch = 0, takt = 0;
  const setz = p => T.forEach((t, i) => {
    const a = (i / n) * (1 - breit) * (n / Math.max(1, n - 1)), q = clamp((p - Math.min(a, 1 - breit)) / breit, 0, 1);
    t.style.clipPath = q >= 1 ? '' : `inset(0 ${((1 - q) * 100).toFixed(2)}% 0 0)`;
  });
  const lauf = () => {
    takt = 0;
    const oben = el.getBoundingClientRect().top, versatz = oben - sek.getBoundingClientRect().top;
    const start = innerHeight * 0.86, ziel = Math.min(versatz + innerHeight * 0.06, innerHeight * 0.55);
    const p = clamp((start - oben) / Math.max(1, start - ziel), 0, 1);
    if (p <= hoch) return;
    hoch = p; setz(p);
    if (p >= 1) { removeEventListener('scroll', los); removeEventListener('resize', los); }
  };
  const los = () => { if (!takt) takt = requestAnimationFrame(lauf); };
  setz(0);
  addEventListener('scroll', los, { passive: true }); addEventListener('resize', los); los();
}
