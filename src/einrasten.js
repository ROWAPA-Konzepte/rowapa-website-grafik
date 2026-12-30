/* Einrasten (ab 1.59.0): Ein Abschnitt, der genau einen Bildschirm füllt, richtet sich von selbst aus, wenn das Scrollen
   knapp daneben endet. Das Mausrad scrollt in festen Schritten und trifft den Abschnittsanfang sonst fast nie; darunter
   blitzt dann der nächste Abschnitt als Streifen hervor.
   Regeln, damit nichts festhält: nur in einer kleinen Zone um den Abschnittsanfang (data-zone, Anteil der Fensterhöhe,
   Standard 0.12, höchstens 90 px); nie, wenn die Scrollbewegung ausgerichtet begann oder sich vom Abschnitt entfernt;
   nur mit Maus oder Trackpad; nur, wenn der Abschnitt wirklich bildschirmhoch ist (Handy: aus); nicht auf Seiten mit der
   Themen-Bühne (Lenis). Ab 2.1.0 zieht nichts mehr zurück: Wer über den Abschnittsanfang hinaus gescrollt hat, bleibt, wo er ist.
   Eingerastet wird nur noch in Scrollrichtung. Bei «Bewegung reduzieren» springt die Seite ohne Fahrt an ihren Platz. */
import { clamp, zahl, reduziert, beiMaus } from './util.js';

export function einrasten(el) {
  const zone = clamp(zahl(el, 'data-zone', 0.12), 0.03, 0.2);
  beiMaus(() => {
    const lage = () => el.getBoundingClientRect().top; /* 0 = Abschnitt steht genau am oberen Rand */
    let ruhe = lage(), uhr = 0, faehrt = false;
    const pruefen = () => {
      const d = lage(), s = ruhe;
      ruhe = d;
      if (faehrt || document.documentElement.classList.contains('lenis')) return;
      const grenze = Math.min(90, innerHeight * zone);
      if (Math.abs(d) < 1 || Math.abs(d) > grenze) return;
      if (Math.abs(s) < 2 || Math.abs(d) >= Math.abs(s) || s * d < 0) return;    /* begann ausgerichtet, entfernt sich oder ist schon vorbei */
      if (Math.abs(el.offsetHeight - innerHeight) > innerHeight * 0.03) return; /* nicht bildschirmhoch */
      faehrt = true; ruhe = 0;
      scrollTo({ top: Math.round(scrollY + d), behavior: reduziert() ? 'auto' : 'smooth' });
      setTimeout(() => { faehrt = false; ruhe = lage(); }, 650);
    };
    addEventListener('scroll', () => { clearTimeout(uhr); uhr = setTimeout(pruefen, 170); }, { passive: true });
  });
}
