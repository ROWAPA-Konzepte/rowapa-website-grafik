/* Nach oben: Der Knopf erscheint, sobald man gut eine Bildschirmhöhe gescrollt hat (Klasse is-sichtbar,
   Gestaltung im Style-Panel: nach-oben › is-sichtbar). Klick führt sanft an den Seitenanfang.
   Auf dem Handy (bis 767 px) zeigt er sich nur beim Hochscrollen, damit er beim Lesen keinen Text verdeckt. */
import { reduziert } from './util.js';

export function nachoben(el) {
  let geplant = false, letzte = scrollY, hoch = false;
  const schmal = matchMedia('(max-width: 767px)');
  const stand = () => {
    geplant = false;
    const y = scrollY;
    if (Math.abs(y - letzte) > 6) { hoch = y < letzte; letzte = y; }
    el.classList.toggle('is-sichtbar', y > innerHeight * 0.8 && (!schmal.matches || hoch));
  };
  addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(stand); } }, { passive: true });
  stand();
  el.addEventListener('click', e => {
    e.preventDefault();
    const y0 = scrollY;
    scrollTo({ top: 0, behavior: reduziert() ? 'auto' : 'smooth' });
    /* falls das sanfte Scrollen bei hoher Last nicht anläuft: direkt springen */
    setTimeout(() => { if (scrollY >= y0 - 2) scrollTo(0, 0); }, 700);
    /* Tastatur: Fokus zurück an den Anfang der Seite */
    const erstes = document.querySelector('a[href]:not([tabindex="-1"]), button');
    if (erstes && erstes !== el) erstes.focus({ preventScroll: true });
  });
}
