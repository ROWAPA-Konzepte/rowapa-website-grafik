/* Schichten (ab 1.92.0, neu gebaut in 1.96.1, Entscheide 593 und 606), auf «Über uns», Abschnitt «Qualität»: data-grafik="schichten" an der
   Liste. Jeder Eintrag [data-schicht] enthält eine Platte (Bild) und seinen Text. Im Dokument steht die oberste Stufe zuerst; der letzte Eintrag
   beginnt. Der Text ist immer lesbar, es bewegen sich nur die Platten.
   Jede Platte hat ihre feste Stelle im Scrollweg. Wird sie erreicht, legt sich die Platte in einer Bewegung ab (0,4 s), ohne auf die andern zu
   warten und ohne halb stehen zu bleiben. Zurück geht sie erst 40 px weiter oben, damit ein kleines Zittern nichts auslöst.
   Steht die Liste in einer Bühne [data-schichten="buehne"] (position: sticky, im hohen Rahmen): Die erste Platte liegt, bevor die Bühne stehen
   bleibt, die letzte bei 70 % des Weges; danach steht der Stapel ruhig da. Ohne stehende Bühne (Tablet, Handy, zu kleines Fenster) zählt, wie
   weit die unterste Platte im Bild ist. Ohne Skript und bei «Bewegung reduzieren» steht der Stapel fertig da. */
import { reduziert, clamp, easeInOut, takt } from './util.js';
import { buehnePlatz } from './kopfleiste.js';

const DAUER = 400, ZURUECK = 40;

export function schichten(el) {
  const S = [...el.querySelectorAll('[data-schicht]')].reverse(), n = S.length;
  if (!n) return;
  /* ab 2.9.2: Stellt die Seite die Liste auf dem Handy um (Klasse is-von-unten, erste Stufe oben), zeigt jede Stufe ihre Platte auf den Platten
     davor. So wächst der Stapel beim Lesen mit. Jede Platte kommt dann an ihrer eigenen Stelle. */
  const umgestellt = () => getComputedStyle(el).flexDirection === 'column-reverse';
  if (el.classList.contains('is-von-unten')) {
    const B = S.map(s => s.querySelector('img')), stapel = [];
    S.forEach((s, i) => {
      if (!i || !B[i]) return;
      const h = document.createElement('div'); B[i].before(h); h.append(B[i]);
      B[i].style.position = 'relative'; B[i].style.zIndex = n;
      for (let j = i - 1; j >= 0; j--) { const c = B[j].cloneNode(); Object.assign(c.style, { position: 'relative', zIndex: j, marginTop: '-29.5%' }); c.alt = ''; h.append(c); stapel.push(c); }
    });
    const zeige = () => stapel.forEach(c => { c.style.display = umgestellt() ? '' : 'none'; });
    zeige(); addEventListener('resize', zeige);
  }
  if (reduziert()) return;
  const B = el.closest('[data-schichten="buehne"]'), R = B && B.parentElement;
  const P = S.map(s => ({ platte: s.querySelector('img'), da: false, p: 0 }));
  let steht = false, wartet = false, laeuft = false, alt = 0;
  const zeichne = ({ platte, p }) => {
    if (!platte) return;
    const e = easeInOut(p);
    platte.style.opacity = clamp(p * 2.2, 0, 1);
    platte.style.transform = p < 1 ? `translateY(${(e - 1) * 3}rem)` : 'none';
  };
  const bild = t => {
    const dt = Math.min(50, alt ? t - alt : 16); alt = t;
    let weiter = false;
    P.forEach(x => {
      const ziel = x.da ? 1 : 0;
      if (x.p === ziel) return;
      x.p = clamp(x.p + (x.da ? dt : -dt) / DAUER, 0, 1);
      zeichne(x);
      if (x.p !== ziel) weiter = true;
    });
    if (!weiter) { laeuft = false; alt = 0; }
    return weiter;
  };
  /* Wie viele Pixel ist die Stelle der Platte i schon überschritten? */
  const ueber = i => {
    if (umgestellt()) return innerHeight * .82 - S[i].getBoundingClientRect().top;
    if (!steht) return innerHeight * (.98 - .09 * i) - el.getBoundingClientRect().bottom;
    const r = R.getBoundingClientRect(), weg = Math.max(1, r.height - B.offsetHeight);
    return i ? -r.top - weg * (.1 + .6 * (i - 1) / Math.max(1, n - 2)) : innerHeight * .4 - r.top;
  };
  const lage = sofort => {
    wartet = false;
    const r = (steht ? R : el).getBoundingClientRect(), weg = r.top > innerHeight || r.bottom < 0;
    let neu = false;
    P.forEach((x, i) => {
      const u = ueber(i), da = x.da ? u > -ZURUECK : u >= 0;
      if (da !== x.da) { x.da = da; neu = true; }
      if (sofort === true || weg) { x.p = x.da ? 1 : 0; zeichne(x); }
    });
    if (neu && !laeuft) { laeuft = true; alt = 0; takt(bild); }
  };
  const messen = () => {
    if (B) {
      R.style.height = B.style.position = B.style.height = '';
      steht = getComputedStyle(B).position === 'sticky' && [...B.children].reduce((s, c) => s + c.offsetHeight, 0) <= innerHeight + 1;
      if (!steht) { R.style.height = B.style.height = 'auto'; B.style.position = 'relative'; }
    }
    lage(true);
  };
  const platz = B ? buehnePlatz(B, () => steht) : () => {};
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 991 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); platz(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { messen(); platz(); });
  messen(); platz();
}
