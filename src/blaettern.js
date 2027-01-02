/* Blättern (ab 1.92.0), auf «Unsere Kunden», Abschnitt «Unsere Erfolge»: data-grafik="blaettern", data-pro = Anzahl je Ansicht (Standard 3).
   Einträge [data-blaettern="eintrag"], Pfeile [data-blaettern="zurueck"] und [data-blaettern="weiter"], Zähler [data-blaettern="stand"].
   Die Liste behält die Höhe ihrer grössten Ansicht, darunter bewegt sich nichts. Ohne Skript stehen alle Einträge untereinander.
   data-zuerst="Künzli, Lienhard" stellt die Einträge, in denen einer dieser Namen steht, in dieser Reihenfolge nach vorne (ab 2.19.2).
   Mehrere Pfeile und Zähler sind möglich, zum Beispiel über und unter der Liste. Steht ein Pfeil unter einer Liste, die höher ist als der Bildschirm,
   springt die Ansicht nach dem Blättern an den Anfang der Liste (ab 2.19.3, Unterlagen auf dem Handy).
   Endet die Adresse auf #stimmen (Knopf «Alle Referenzen» der Startseite), beginnt die Liste mit der zweiten Ansicht (ab 1.95.2). */
import { reduziert } from './util.js';

export function blaettern(el) {
  const alle = n => [...el.querySelectorAll(`[data-blaettern="${n}"]`)];
  const E = alle('eintrag'), stand = alle('stand'), pro = Math.max(1, parseInt(el.getAttribute('data-pro'), 10) || 3), seiten = Math.ceil(E.length / pro);
  const Z = alle('zurueck'), W = alle('weiter'), liste = E[0] && E[0].parentElement;
  if (!liste) return;
  (el.getAttribute('data-zuerst') || '').split(',').map(n => n.trim()).filter(Boolean).reverse().forEach(n => {
    const i = E.findIndex(e => e.textContent.includes(n));
    if (i > 0) { const [e] = E.splice(i, 1); E.unshift(e); liste.prepend(e); }
  });
  if (seiten < 2) { [...Z, ...W, ...stand].forEach(x => { x.style.display = 'none'; }); return; }
  let s = location.hash === '#stimmen' ? 1 : 0, laeuft = 0;
  /* ab 2.1.0: Die letzte Ansicht ist immer voll, sie zeigt die letzten Einträge (z. B. 4 bis 5 von 5) */
  const erst = () => Math.min(s * pro, E.length - pro);
  const setz = () => E.forEach((e, i) => { e.style.display = i >= erst() && i < erst() + pro ? '' : 'none'; });
  const text = () => stand.forEach(x => { x.textContent = `${erst() + 1} bis ${erst() + pro} von ${E.length}`; });
  const mass = () => {
    const alt = s; let h = 0; liste.style.minHeight = '';
    for (s = 0; s < seiten; s++) { setz(); h = Math.max(h, liste.offsetHeight); }
    s = alt; setz(); liste.style.minHeight = h + 'px';
  };
  const zu = n => {
    s = (n + seiten) % seiten; text();
    if (reduziert()) { setz(); return; }
    const eigen = ++laeuft;
    liste.style.transition = 'opacity .22s ease'; liste.style.opacity = '0';
    setTimeout(() => { if (eigen !== laeuft) return; setz(); liste.style.opacity = '1'; }, 230);
  };
  const weiter = (k, d) => {
    zu(s + d);
    const unten = liste.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING;
    if (unten && liste.offsetHeight > innerHeight * 1.2) scrollTo({ top: liste.getBoundingClientRect().top + scrollY - 100, behavior: reduziert() ? 'auto' : 'smooth' });
  };
  if (stand[0]) stand[0].setAttribute('aria-live', 'polite');
  [...Z.map(k => [k, -1]), ...W.map(k => [k, 1])].forEach(([k, d]) => {
    k.setAttribute('role', 'button');
    k.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); weiter(k, d); });
    k.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); weiter(k, d); } });
  });
  let breite = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; mass(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mass);
  mass(); text();
}
