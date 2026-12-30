/* Schichten (ab 1.92.0, ans Scrollen gekoppelt ab 1.95.0, Entscheid 593), auf «Über uns», Abschnitt «Qualität»: data-grafik="schichten" an der
   Liste. Jeder Eintrag [data-schicht] enthält eine Platte (Bild) und seinen Text. Im Dokument steht die oberste Stufe zuerst; der letzte Eintrag
   beginnt. Beim Scrollen kommt von unten nach oben Stufe um Stufe dazu, beim Zurückscrollen gehen sie wieder weg.
   Steht die Liste in einer Bühne [data-schichten="buehne"] (position: sticky, im hohen Rahmen), bestimmt der Rahmen den Weg. Ohne stehende Bühne
   (Tablet, Handy, zu kleines Fenster) zählt die Lage der Liste im Fenster. Ohne Skript und bei «Bewegung reduzieren» steht der Stapel fertig da. */
import { reduziert, clamp, easeInOut } from './util.js';
import { schrittfolge, schrittBei } from './schrittfolge.js';
import { buehnePlatz } from './kopfleiste.js';

export function schichten(el) {
  const S = [...el.querySelectorAll('[data-schicht]')].reverse(), n = S.length;
  if (!n || reduziert()) return;
  const B = el.closest('[data-schichten="buehne"]'), R = B && B.parentElement;
  const teile = S.map(s => ({ platte: s.querySelector('img'), text: s.querySelector('[data-schicht-text]') }));
  let steht = false, wartet = false;
  /* Stand 0 = noch keine Stufe, Stand n = alle */
  const da = (i, von, nach, f) => { const a = i < von ? 1 : 0, b = i < nach ? 1 : 0; return a + (b - a) * f; };
  const zeichne = (von, nach, f) => teile.forEach(({ platte, text }, i) => {
    const e = easeInOut(da(i, von, nach, f));
    if (platte) { platte.style.opacity = clamp(e * 1.6, 0, 1); platte.style.transform = e < 1 ? `translateY(${(e - 1) * 4}rem)` : 'none'; }
    if (text) text.style.opacity = steht ? .3 + .7 * e : ''; /* ohne stehende Bühne bleibt der Text immer lesbar (ab 1.95.2) */
  });
  const F = schrittfolge({ zeichne, dauer: 420, halt: 90 });
  const lage = () => {
    wartet = false;
    let i;
    if (steht) {
      const r = R.getBoundingClientRect(), weg = r.height - B.offsetHeight;
      /* Die erste Stufe liegt schon, wenn die Bühne stehen bleibt */
      i = r.top > innerHeight * .12 ? 0 : 1 + schrittBei(clamp(-r.top, 0, weg), weg, n, Math.max(0, F.ziel() - 1));
      if (r.top > innerHeight || r.bottom < 0) { F.ruhe(i); return; }
    } else {
      /* Der Stapel steht fertig da, sobald seine oberste Stufe in der Mitte des Fensters ist */
      const r = el.getBoundingClientRect();
      i = clamp(Math.floor((.9 - r.top / innerHeight) / .1), 0, n);
      if (r.top > innerHeight || r.bottom < 0) { F.ruhe(r.bottom < 0 ? n : 0); return; }
    }
    F.bis(i);
  };
  const messen = () => {
    if (B) {
      R.style.height = B.style.position = B.style.height = '';
      steht = getComputedStyle(B).position === 'sticky' && [...B.children].reduce((s, c) => s + c.offsetHeight, 0) <= innerHeight + 1;
      if (!steht) { R.style.height = B.style.height = 'auto'; B.style.position = 'relative'; }
    }
    lage();
  };
  const platz = B ? buehnePlatz(B, () => steht) : () => {};
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 991 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); platz(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { messen(); platz(); });
  F.ruhe(0); messen(); platz();
}
