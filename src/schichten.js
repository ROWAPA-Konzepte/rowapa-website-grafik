/* Schichten (ab 1.92.0, neu gekoppelt ab 1.96.0, Entscheide 593 und 606), auf «Über uns», Abschnitt «Qualität»: data-grafik="schichten" an der
   Liste. Jeder Eintrag [data-schicht] enthält eine Platte (Bild) und seinen Text. Im Dokument steht die oberste Stufe zuerst; der letzte Eintrag
   beginnt. Das Scrollen bewegt die Platten direkt: Wer scrollt, legt sie auf, wer zurückscrollt, hebt sie ab, ohne Wartezeit.
   Weg: Die erste Stufe liegt, sobald die Bühne stehen bleibt. Die übrigen folgen gleichmässig auf den ersten 80 % des Weges, danach steht der
   fertige Stapel ruhig da, bevor sich die Bühne löst. Bleibt die Seite mitten in einem Schritt stehen, legt sich die Platte in Laufrichtung ab.
   Steht die Liste in einer Bühne [data-schichten="buehne"] (position: sticky, im hohen Rahmen), bestimmt der Rahmen den Weg. Ohne stehende Bühne
   (Tablet, Handy, zu kleines Fenster) zählt die Lage der Liste im Fenster. Ohne Skript und bei «Bewegung reduzieren» steht der Stapel fertig da. */
import { reduziert, clamp, easeInOut, takt } from './util.js';
import { buehnePlatz } from './kopfleiste.js';

export function schichten(el) {
  const S = [...el.querySelectorAll('[data-schicht]')].reverse(), n = S.length;
  if (!n || reduziert()) return;
  const B = el.closest('[data-schichten="buehne"]'), R = B && B.parentElement;
  const teile = S.map(s => ({ platte: s.querySelector('img'), text: s.querySelector('[data-schicht-text]') }));
  let steht = false, wartet = false, laeuft = false, alt = 0, ruhe = 0;
  let da = 0, ziel = 0, gemessen = 0, abgelegt = null, vor = true; /* Stand 0 = keine Stufe, n = alle */
  const zeichne = () => teile.forEach(({ platte, text }, i) => {
    const e = easeInOut(clamp(da - i, 0, 1));
    if (platte) { platte.style.opacity = clamp(e * 1.6, 0, 1); platte.style.transform = e < 1 ? `translateY(${(e - 1) * 3}rem)` : 'none'; }
    if (text) text.style.opacity = steht ? .4 + .6 * e : ''; /* ohne stehende Bühne bleibt der Text immer lesbar (ab 1.95.2) */
  });
  const bild = t => {
    const dt = Math.min(50, alt ? t - alt : 16); alt = t;
    da += (ziel - da) * (1 - Math.exp(-dt / 80));
    if (Math.abs(ziel - da) < .004) da = ziel;
    zeichne();
    if (da !== ziel) return true;
    laeuft = false; alt = 0;
    return false;
  };
  const los = () => { if (!laeuft && da !== ziel) { laeuft = true; alt = 0; takt(bild); } };
  const setze = x => { abgelegt = null; gemessen = da = ziel = x; zeichne(); };
  /* kurze Ruhe zwischen zwei Stufen, damit jede einmal ganz daliegt */
  const stufe = x => { const i = Math.floor(x); return i + clamp((x - i - .12) / .76, 0, 1); };
  const stand = () => {
    if (!steht) return clamp((.9 - el.getBoundingClientRect().top / innerHeight) / .1, 0, n);
    const r = R.getBoundingClientRect(), weg = Math.max(1, r.height - B.offsetHeight);
    if (r.top > 0) return clamp((.5 - r.top / innerHeight) / .42, 0, 1);
    return Math.min(n, 1 + stufe(-r.top / (weg * .8) * (n - 1)));
  };
  const ablegen = () => { abgelegt = clamp(vor ? Math.ceil(gemessen - .1) : Math.floor(gemessen + .1), 0, n); ziel = abgelegt; los(); };
  const lage = () => {
    wartet = false;
    const r = (steht ? R : el).getBoundingClientRect(), x = stand();
    if (r.top > innerHeight || r.bottom < 0) { setze(x); return; }
    if (x !== gemessen) vor = x > gemessen;
    gemessen = x;
    /* Schon abgelegte Platten gehen nicht zurück, solange in derselben Richtung weitergescrollt wird */
    if (abgelegt !== null && (vor ? x >= abgelegt : x <= abgelegt)) abgelegt = null;
    ziel = abgelegt === null ? x : vor ? Math.max(x, abgelegt) : Math.min(x, abgelegt);
    los();
    clearTimeout(ruhe); ruhe = setTimeout(ablegen, 160);
  };
  const messen = () => {
    if (B) {
      R.style.height = B.style.position = B.style.height = '';
      steht = getComputedStyle(B).position === 'sticky' && [...B.children].reduce((s, c) => s + c.offsetHeight, 0) <= innerHeight + 1;
      if (!steht) { R.style.height = B.style.height = 'auto'; B.style.position = 'relative'; }
    }
    setze(stand());
  };
  const platz = B ? buehnePlatz(B, () => steht) : () => {};
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 991 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); platz(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { messen(); platz(); });
  messen(); platz();
}
