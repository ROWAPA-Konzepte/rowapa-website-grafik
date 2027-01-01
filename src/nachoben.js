/* Nach oben: Der Knopf erscheint, sobald man gut eine Bildschirmhöhe gescrollt hat (Klasse is-sichtbar,
   Gestaltung im Style-Panel: nach-oben › is-sichtbar). Klick führt sanft an den Seitenanfang.
   Bis 1679 px Breite zeigt er sich nur beim Hochscrollen, damit er beim Lesen nichts verdeckt (Handy seit jeher, Laptop ab 2.15.0).
   Liegt darunter ein Knopf, ein Link, eine Frage oder ein Feld, weicht er aus: Er blendet aus, bis die Stelle frei ist (ab 2.6.2). */
import { reduziert } from './util.js';

export function nachoben(el) {
  let geplant = false, letzte = scrollY, hoch = false;
  const schmal = matchMedia('(max-width: 1679px)');   // ab 2.15.0 auch auf Laptops: neben dem Inhalt ist dort kein Platz für den Knopf
  const BEDIENBAR = 'a[href],button,summary,input,select,textarea,[role="button"],iframe';
  const stoert = () => {
    const r = el.getBoundingClientRect(), dy = (parseFloat(getComputedStyle(el).bottom) || 0) + r.height / 2;
    return [[r.left + 2, innerHeight - dy], [r.left + 2, innerHeight - dy + r.height / 2 - 2], [r.left + r.width / 2, innerHeight - dy]].some(([x, y]) => {
      const u = document.elementsFromPoint(x, y).find(e => !el.contains(e) && e !== el), b = u && u.closest(BEDIENBAR);
      return !!b && !el.contains(b) && b.getBoundingClientRect().height < 130;   // grosse, ganz verlinkte Karten zählen nicht
    });
  };
  const stand = () => {
    geplant = false;
    const y = scrollY;
    if (Math.abs(y - letzte) > 6) { hoch = y < letzte; letzte = y; }
    el.classList.toggle('is-sichtbar', y > innerHeight * 0.8 && (!schmal.matches || hoch) && !stoert());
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
