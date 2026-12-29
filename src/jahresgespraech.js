/* Beispiel «Jahresgespräch» auf der Werft-Seite (ab 1.85.0, Entscheid 545): data-grafik="jahresgespraech" an der Section. Darin:
   - [data-jg="wahl"]    ein Knopf je Thema, data-thema="wohnen"; mehrere dürfen gewählt sein
   - [data-jg="seite"]   eine Seite der gedruckten Mappe; data-thema leer = betrifft heute niemanden
   - [data-jg="thema"]   was der Bildschirm zum Thema zeigt
   - [data-jg="zaehler"] Satz unter der Mappe, [data-jg="leer"] Hinweis, wenn nichts gewählt ist
   - [data-jg="hinweis"] «Hier dürfen Sie klicken» (ab 1.87.0, Entscheid 557): der Punkt [data-jg="punkt"] pulsiert und die Knöpfe geben
     nacheinander einen kurzen Impuls, sobald sie im Bild sind, höchstens dreimal. Nach dem ersten Klick steht der Satz aus data-danach
     im Element [data-jg="hinweis-text"]. Bei «Bewegung reduzieren» steht der Hinweis ohne Bewegung.
   Vorgewählt ist, was im Designer die Klasse is-an trägt. Neue Themen oder Seiten brauchen keine Änderung am Skript.
   Ohne Skript stehen alle Themen untereinander. */
import { reduziert, sobaldNahe } from './util.js';

export function jahresgespraech(root) {
  const alle = n => [...root.querySelectorAll(`[data-jg="${n}"]`)], thema = e => e.getAttribute('data-thema');
  const wahl = alle('wahl'), seiten = alle('seite'), themen = alle('thema'), [zaehler] = alle('zaehler'), [leer] = alle('leer');
  if (!wahl.length || !themen.length) return;
  const ruhig = reduziert(), an = new Set(wahl.filter(w => w.classList.contains('is-an')).map(thema)), ohne = zaehler && zaehler.textContent, feld = themen[0].parentElement;
  const zeige = neu => {
    wahl.forEach(w => { const j = an.has(thema(w)); w.classList.toggle('is-an', j); w.setAttribute('aria-pressed', j ? 'true' : 'false'); });
    seiten.forEach(s => { const j = an.has(thema(s)); s.classList.toggle('is-an', j); s.style.opacity = !an.size || j ? '' : '.45'; });
    themen.forEach(t => {
      t.style.display = an.has(thema(t)) ? '' : 'none';
      if (!ruhig && neu === thema(t) && t.animate) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    if (leer) leer.style.display = an.size ? 'none' : '';
    if (zaehler) zaehler.textContent = an.size ? `${seiten.filter(s => an.has(thema(s))).length} von ${seiten.length} Seiten betreffen diese Kundin oder diesen Kunden.` : ohne;
  };
  /* Neben der Mappe Platz für alle Themen freihalten, damit die Seite beim Antippen nicht springt. Gestapelt (unter 992 px) wächst der Schirm nach unten, sonst bliebe er halb leer */
  let breite = 0;
  const messen = () => {
    if (breite === innerWidth) return;
    breite = innerWidth; feld.style.minHeight = '';
    themen.forEach(t => { t.style.display = ''; });
    if (innerWidth > 991) feld.style.minHeight = feld.offsetHeight + 'px';
    zeige();
  };
  const [hinweis] = alle('hinweis'), [punkt] = alle('punkt'), [hinweisText] = alle('hinweis-text');
  const impulse = [];
  let geklickt = false;
  if (hinweis && !ruhig && wahl[0].animate) sobaldNahe(wahl[0], () => {
    if (geklickt) return;
    if (punkt) impulse.push(punkt.animate([{ boxShadow: '0 0 0 0 rgba(170,19,81,.45)' }, { boxShadow: '0 0 0 12px rgba(170,19,81,0)' }], { duration: 1400, iterations: 6, easing: 'ease-out' }));
    wahl.forEach((w, i) => impulse.push(w.animate([{ transform: 'none' }, { transform: 'scale(1.05)', offset: .12 }, { transform: 'none', offset: .28 }, { transform: 'none' }], { duration: 2800, delay: 500 + i * 220, iterations: 3, easing: 'ease-in-out' })));
  }, '0px 0px -25% 0px');
  const erster = () => {
    if (geklickt) return;
    geklickt = true;
    impulse.forEach(a => a.cancel());
    const danach = hinweis && hinweis.getAttribute('data-danach');
    if (danach && hinweisText) hinweisText.textContent = danach;
  };
  wahl.forEach(w => {
    w.setAttribute('role', 'button');
    const um = () => { erster(); const t = thema(w); if (an.has(t)) an.delete(t); else an.add(t); zeige(t); };
    w.addEventListener('click', um);
    w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); um(); } });
  });
  if (zaehler) zaehler.setAttribute('aria-live', 'polite');
  messen();
  addEventListener('resize', messen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { breite = 0; messen(); });
}
