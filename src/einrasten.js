/* Einrasten (ab 1.59.0): Ein Abschnitt, der genau einen Bildschirm füllt, richtet sich von selbst aus, wenn das Scrollen
   knapp daneben endet. Das Mausrad scrollt in festen Schritten und trifft den Abschnittsanfang sonst fast nie; darunter
   blitzt dann der nächste Abschnitt als Streifen hervor.
   Ab 2.16.0 (Entscheid 732) gilt das für alle bildschirmhohen Abschnitte (Klasse is-schirm), nicht nur für die grossen Fotos mit
   data-grafik="einrasten". Ausgenommen sind Abschnitte mit Fragen oder Formular, dort würde es beim Lesen und Ausfüllen stören.
   Regeln, damit nichts festhält: nur in einer kleinen Zone um den Abschnittsanfang (data-zone, Anteil der Fensterhöhe,
   Standard 0.12, höchstens 90 px); nie, wenn die Scrollbewegung ausgerichtet begann oder sich vom Abschnitt entfernt;
   nur mit Maus oder Trackpad; nur, wenn der Abschnitt wirklich bildschirmhoch ist (Handy: aus); nicht auf Seiten mit der
   Themen-Bühne (Lenis). Ab 2.1.0 zieht nichts mehr zurück: Wer über den Abschnittsanfang hinaus gescrollt hat, bleibt, wo er ist.
   Bei «Bewegung reduzieren» ist es ab 2.16.0 ganz aus. */
import { clamp, zahl, reduziert, beiMaus } from './util.js';

const L = new Map();
let bereit = false;
export function einrasten(el) { L.set(el, clamp(zahl(el, 'data-zone', 0.12), 0.03, 0.2)); los(); }
export function einrastenAlle() {
  document.querySelectorAll('.padding-section-large.is-schirm').forEach(e => {
    const s = e.closest('section');
    if (s && !L.has(s) && !s.querySelector('form, [class*="faq"]')) L.set(s, 0.12);
  });
  if (L.size) los();
}
function los() {
  if (bereit || reduziert()) return;
  bereit = true;
  beiMaus(() => {
    let vorher = scrollY, uhr = 0, faehrt = false;
    const pruefen = () => {
      const ab = vorher, jetzt = scrollY;
      vorher = jetzt;
      if (faehrt || document.documentElement.classList.contains('lenis')) return;
      for (const [el, zone] of L) {
        const d = el.getBoundingClientRect().top, s = d + jetzt - ab;             /* Abstand jetzt und vor der Scrollbewegung */
        if (Math.abs(d) < 1 || Math.abs(d) > Math.min(90, innerHeight * zone)) continue;
        if (Math.abs(s) < 2 || Math.abs(d) >= Math.abs(s) || s * d < 0) continue;  /* begann ausgerichtet, entfernt sich oder ist schon vorbei */
        if (Math.abs(el.offsetHeight - innerHeight) > innerHeight * 0.03) continue; /* nicht bildschirmhoch */
        faehrt = true;
        scrollTo({ top: Math.round(jetzt + d), behavior: 'smooth' });
        setTimeout(() => { faehrt = false; vorher = scrollY; }, 650);
        return;
      }
    };
    addEventListener('scroll', () => { clearTimeout(uhr); uhr = setTimeout(pruefen, 170); }, { passive: true });
  });
}
