/* Zeichnung (ab 2.4.0): Eine Strichzeichnung zeichnet sich beim Scrollen einmal von oben nach unten auf und bleibt dann ruhig stehen.
   data-grafik="zeichnen" am Bild. data-dauer in Sekunden (Standard 1.6), data-verzug in Sekunden (Standard 0) für mehrere Bilder nebeneinander.
   Was beim Laden schon zu sehen ist, bleibt sofort ganz sichtbar. Bei reduzierter Bewegung und ohne Skript steht das Bild einfach da. */
import { reduziert, zahl } from './util.js';

export function zeichnen(el) {
  const rahmen = el.parentElement;
  if (reduziert() || !rahmen || !el.animate || rahmen.getBoundingClientRect().top < innerHeight) return;
  const dauer = zahl(el, 'data-dauer', 1.6) * 1000, verzug = zahl(el, 'data-verzug', 0) * 1000;
  el.style.clipPath = 'inset(0 0 100% 0)';
  const blick = new IntersectionObserver(e => {
    if (!e.some(x => x.isIntersecting)) return;
    blick.disconnect();
    const a = el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: dauer, delay: verzug, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'backwards' });
    el.style.clipPath = '';
    a.onfinish = () => a.cancel();
  }, { rootMargin: '0px 0px -18% 0px' });
  blick.observe(rahmen);
}
