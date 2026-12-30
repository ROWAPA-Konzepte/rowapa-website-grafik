/* Schrittfolge (ab 1.95.0): gemeinsamer Antrieb für Szenen, die beim Scrollen Schritt für Schritt weitergehen (etappen, schichten).
   Das Scrollen bestimmt, welcher Schritt an der Reihe ist. Gezeigt wird immer einer nach dem anderen: Jeder Schritt läuft ganz ab und bleibt
   kurz stehen, auch wenn das Mausrad gleich zwei Schritte überspringt. So geht keiner verloren, und nichts bleibt halb offen stehen.
   zeichne(von, nach, f)  Übergang zeichnen; f läuft von 0 bis 1, in Ruhe ist von = nach und f = 1 */
import { reduziert, clamp, takt } from './util.js';

export function schrittfolge({ zeichne, dauer = 380, halt = 130, start = 0 }) {
  let von = start, nach = start, f = 1, ziel = start, direkt = false, frei = 0, alt = 0, laeuft = false, seit = 1;
  const ruhe = i => { von = nach = ziel = i; f = 1; direkt = false; seit = 1; zeichne(i, i, 1); };
  const bild = t => {
    /* Wer schneller scrollt, als die Schritte laufen, sieht sie schneller; sonst kommt der letzte erst, wenn sich die Bühne schon löst (ab 1.96.0) */
    const dt = Math.min(50, alt ? t - alt : 16), rest = Math.abs(ziel - nach), schnell = rest > 1 ? 3 : rest ? 1.9 : 1;
    alt = t;
    if (f < 1) {
      /* Umkehren mitten im Übergang: denselben Weg zurück, kein Sprung */
      if (!direkt && ziel !== nach && Math.sign(ziel - nach) === Math.sign(von - nach)) { [von, nach] = [nach, von]; f = 1 - f; }
      f = Math.min(1, f + dt / dauer * schnell);
      if (f >= 1) { von = nach; direkt = false; frei = t + halt / schnell; seit = performance.now(); }
      zeichne(von, nach, f);
      return true;
    }
    if (nach !== ziel) {
      if (t < frei) return true;
      nach = direkt ? ziel : nach + Math.sign(ziel - nach); f = 0;
      return true;
    }
    laeuft = false; alt = 0;
    return false;
  };
  const los = () => { if (!laeuft) { laeuft = true; alt = 0; takt(bild); } };
  return {
    ruhe,
    /* Schritt für Schritt bis i */
    bis(i) { if (i === ziel) return; ziel = i; direkt = false; if (reduziert()) ruhe(i); else los(); },
    /* ohne Zwischenschritte zu i (Klick) */
    springen(i) { if (reduziert()) { ruhe(i); return; } if (i === ziel && i === nach) return; if (f < 1) { von = f < .5 ? von : nach; } ziel = i; direkt = true; if (von === i) { ruhe(i); return; } nach = i; f = 0; los(); },
    stand: () => (f < .5 ? von : nach),
    ziel: () => ziel,
    laeuft: () => laeuft,
    /* seit wann der Schritt am Ziel ganz offen ist (ms), 0 solange noch etwas läuft */
    fertig: () => (f >= 1 && nach === ziel ? seit : 0),
  };
}

/* Welcher Schritt gehört zum Scrollweg? Alle Schritte sind gleich lang, der erste und der letzte haben etwas mehr Raum.
   An den Grenzen gilt ein kleiner Spielraum, damit der Schritt nicht hin und her springt. */
export function schrittBei(px, weg, n, bisher) {
  const L = weg / (n + .7), grenze = i => (i + .4) * L; /* Beginn von Schritt i */
  let i = clamp(Math.floor(px / L - .4), 0, n - 1);
  if (i === bisher - 1 && px > grenze(bisher) - L * .12) i = bisher;
  return i;
}
/* Bremse (ab 1.97.0, Entscheid 616): Beim Weiterscrollen kommt immer nur ein Schritt dazu, gleich mit welcher Maus. Wer schneller scrollt, bleibt am Ende des
   nächsten Schritts stehen, bis dieser ganz offen ist und «pause» ms gestanden hat. Weil die Bühne ohnehin steht, sieht man davon nichts ausser dem Tempo.
   Gebremst wird nur, was von Mausrad, Trackpad, Finger oder Blättertasten kommt. Klick, Menü, «nach oben», Bildlaufleiste, Pos1 und Ende laufen frei durch,
   ebenso das Zurückscrollen. Gibt die erlaubte Lage in px zurück. */
let hand = 0;
const TASTEN = { ' ': 1, PageDown: 1, ArrowDown: 1 };
const merke = () => { hand = performance.now(); }, frei = () => { hand = 0; };
if (typeof addEventListener === 'function') {
  addEventListener('wheel', merke, { passive: true }); addEventListener('touchmove', merke, { passive: true });
  addEventListener('keydown', e => { if (TASTEN[e.key]) merke(); else if (e.key === 'End' || e.key === 'Home') frei(); }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') frei(); }, { passive: true }); addEventListener('click', frei, { passive: true });
}
export function gebremst(px, weg, n, F, pause = 260) {
  const L = weg / (n + .7), jetzt = performance.now();
  if (px <= 0 || jetzt - hand > 2500) return px;
  const i = F.ziel(), da = F.fertig(), ruht = da && jetzt - da >= pause, bis = ruht ? i + 1 : i;
  if (bis >= n) return px;
  /* Bei den letzten Schritten schon kurz nach ihrem Beginn halten: Was ein schnelles Rad darüber hinausschiesst, bleibt so in der stehenden Bühne
     unsichtbar. Vorher blitzte der nächste Abschnitt für ein Bild auf (ab 1.97.2). */
  const frueh = Math.max((bis + .45) * L, weg - 360), ende = bis === n - 1 ? frueh : Math.min((bis + 1.4) * L - 2, frueh);
  return Math.min(px, ende);
}
export const mitteVon = (i, weg, n) => (i === 0 ? .7 : i === n - 1 ? n + .05 : i + .9) * weg / (n + .7);
