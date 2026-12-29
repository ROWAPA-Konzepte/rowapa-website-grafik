/* Kopfleiste: Die Navigation blendet beim Runterscrollen aus und beim Hochscrollen wieder ein (ab 1.22.0, Entscheid 390,
   nach dem Muster von Tresmares: 0,6 s, ein nach 200 px Hochscrollen oder am Seitenanfang).
   Webflow-Interaktionen kennen über die Schnittstelle keinen Auslöser «Scrollrichtung», darum dieses kleine Modul.

   Einschalten: ein Element in der Navigation mit data-grafik="kopfleiste" (navbar_container). Bewegt wird die ganze
   Navigation (.navbar_component).
     data-kopfleiste-ab="200"       erst ab dieser Scrolltiefe in px blendet sie aus (Standard 200)
     data-kopfleiste-zurueck="200"  so viele px Hochscrollen holen sie zurück (Standard 200; 0 = sofort)
   Elemente mit data-kopfleiste-folgt (z. B. eine klebende Leiste unter der Navigation) rücken mit nach oben.
   Bleibt sichtbar: am Seitenanfang (unter 10 px), solange ein Menü offen ist oder die Navigation den Tastatur-Fokus hat.
   Bei «Bewegung reduzieren» ohne Gleiten.
   Ab 1.47.0: data-kopfleiste-fest="immer" hält sie auf allen Breiten fest, "handy" nur bis 767 px.
   Ab 1.48.0 (Entscheid 441): Standard "nie", also auf allen Breiten gleich wie auf dem Desktop: beim Runterscrollen aus,
   beim Hochscrollen ein. Auf dem Handy genügen dafür 60 px Hochscrollen (data-kopfleiste-zurueck-handy, Standard 60).

   Ab 1.93.0: Stehende Titel (Klasse is-haft, position: sticky) rücken um die Höhe der Navigation nach unten, solange sie sichtbar ist.

   Ab 1.23.0 bewegt das Modul die CSS-Eigenschaft «translate» (Web Animations), nicht «transform». So bleibt es unabhängig
   von der Themen-Bühne der Startseite, die die Navigation über «transform» ausblendet. Nach dem Einblenden ist die
   Eigenschaft wieder leer, damit fixierte Elemente in der Navigation sich auf das Fenster beziehen. */
import { reduziert, zahl } from './util.js';

const KURVE = 'cubic-bezier(.33,1,.68,1)'; /* power2.out */

/* Wie viele Pixel verdeckt die Navigation gerade oben? 0, wenn sie ausgeblendet ist. */
export function kopfHoehe() {
  const nav = document.querySelector('.navbar_component');
  return !nav || document.documentElement.dataset.kopfleiste === 'weg' || !/sticky|fixed/.test(getComputedStyle(nav).position) ? 0 : nav.offsetHeight;
}

export function kopfleiste(el) {
  const nav = el.closest('.navbar_component') || el.closest('nav');
  if (!nav || nav.dataset.kopfleisteAktiv) return;
  nav.dataset.kopfleisteAktiv = 'ja';
  const ab = zahl(el, 'data-kopfleiste-ab', 200);
  const zurueckGross = Math.max(0, zahl(el, 'data-kopfleiste-zurueck', 200));
  const zurueckHandy = Math.max(0, zahl(el, 'data-kopfleiste-zurueck-handy', 60));
  const handy = matchMedia('(max-width: 767px)');
  const folger = () => [...document.querySelectorAll('[data-kopfleiste-folgt]')];
  const laufend = new Map();

  let versteckt = false, letzte = scrollY, wende = scrollY, richtung = 0, wartet = false;

  const offen = () => !!nav.querySelector('.w--open, :focus-visible');

  /* ein Element von seiner jetzigen Lage nach «bis» bewegen; bis = null heisst zurück in die Ruhelage */
  function bewegen(e, bis) {
    const alt = laufend.get(e);
    const jetzt = getComputedStyle(e).translate;
    if (alt) { alt.cancel(); laufend.delete(e); }
    e.style.translate = '';
    if (reduziert() || !e.animate) {
      if (bis) e.style.translate = bis;
      return;
    }
    const von = !jetzt || jetzt === 'none' ? '0px 0px' : jetzt;
    const a = e.animate([{ translate: von }, { translate: bis || '0px 0px' }], { duration: 600, easing: KURVE, fill: 'forwards' });
    laufend.set(e, a);
    a.onfinish = () => {
      if (laufend.get(e) !== a) return;
      laufend.delete(e);
      if (bis) e.style.translate = bis;
      a.cancel();
    };
  }

  /* Stehende Titel weichen der Navigation aus. Nur am Computer; auf Tablet und Handy stehen sie nicht. */
  function titel(an, sofort) {
    document.querySelectorAll('.is-haft').forEach(e => {
      e.style.transition = 'none'; e.style.top = '';
      const c = getComputedStyle(e), ruhe = parseFloat(c.top);
      if (c.position !== 'sticky' || Number.isNaN(ruhe)) { e.style.transition = ''; return; }
      const mit = `${ruhe + nav.offsetHeight}px`;
      e.style.top = an ? `${ruhe}px` : mit; void e.offsetTop;
      e.style.transition = sofort || reduziert() ? 'none' : 'top .6s cubic-bezier(.33,1,.68,1)';
      e.style.top = an ? mit : `${ruhe}px`;
    });
  }

  function zeigen(an) {
    if (an === !versteckt) return;
    versteckt = !an;
    const hoehe = nav.offsetHeight;
    /* ab 1.79.0: Titelzeilen in festgehaltenen Abschnitten rücken unter die Navigation (kopfHoehe) */
    document.documentElement.dataset.kopfleiste = an ? 'da' : 'weg';
    document.dispatchEvent(new CustomEvent('rowapa:kopfleiste'));
    titel(an);
    bewegen(nav, an ? null : '0px -100%');
    folger().forEach(f => bewegen(f, an ? null : `0px ${-hoehe}px`));
  }

  const fest = (el.getAttribute('data-kopfleiste-fest') || 'nie').trim().toLowerCase();
  const steht = () => fest === 'immer' || (fest === 'handy' && matchMedia('(max-width: 767px)').matches);

  function pruefen() {
    wartet = false;
    const y = scrollY;
    if (steht()) { zeigen(true); letzte = y; return; }
    const r = Math.sign(y - letzte);
    if (r && r !== richtung) { richtung = r; wende = letzte; }
    letzte = y;
    if (y < 10 || offen()) { zeigen(true); return; }
    if (richtung > 0 && y > ab) zeigen(false);
    else if (richtung < 0 && wende - y >= (handy.matches ? zurueckHandy : zurueckGross)) zeigen(true);
  }

  addEventListener('scroll', () => {
    if (!wartet) { wartet = true; requestAnimationFrame(pruefen); }
  }, { passive: true });
  /* Beim Laden ist die Navigation sichtbar, auch nach einem Sprung auf einen Abschnitt (#team) */
  titel(true, true);
  addEventListener('resize', () => titel(!versteckt, true));
  nav.addEventListener('focusin', () => { if (nav.querySelector(':focus-visible')) zeigen(true); });
  /* für Prüfungen von Hand: ROWAPAGrafik.kopfleiste.zeigen(true|false) */
  if (window.ROWAPAGrafik) window.ROWAPAGrafik.kopfleiste = { zeigen };
}
