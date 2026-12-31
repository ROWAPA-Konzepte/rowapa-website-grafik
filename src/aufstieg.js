/* Aufstieg (Broker Excellence): Ein Weg führt über drei Stationen nach oben, an jeder hängt ein Programm.
   data-grafik="aufstieg" am Raster. Darin je Station [data-aufstieg="station"] (Knopf, mit [data-aufstieg="punkt"]) und gleich danach
   [data-aufstieg="tafel"] mit ihren Teilen [data-aufstieg="teil"]. [data-aufstieg="weg"] ist das Bild mit der roten Linie.
   Beim Erreichen zeichnet sich die Linie einmal bis zur ersten Station, beim Anwählen weiter bis zur gewählten. Dann baut sich das Programm auf.
   Bis 991 px stehen die Stationen untereinander und klappen auf. Tastatur: Eingabe, Leertaste, Pfeile.
   Ein Link auf #abschnitt-2 öffnet die zweite Station. Ohne Skript stehen alle Programme untereinander.
   Bei «Bewegung reduzieren» wechselt alles sofort. */
import { reduziert, sobaldNahe } from './util.js';

export function aufstieg(el) {
  const teile = n => [...el.querySelectorAll(`[data-aufstieg="${n}"]`)];
  const S = teile('station'), T = teile('tafel'), W = teile('weg')[0], P = S.map(s => s.querySelector('[data-aufstieg="punkt"]'));
  if (!S.length || S.length !== T.length) return;
  const schmal = matchMedia('(max-width: 991px)'), id = el.closest('section')?.id;
  let an = 0, offen = true, da = reduziert();

  /* Anteil der roten Linie: bis zur Mitte des Punkts, gemessen am Bild */
  const weit = i => { const b = W.getBoundingClientRect(), p = P[i].getBoundingClientRect(); return b.width ? (p.left + p.width / 2 - b.left) / b.width : 1; };
  const linie = (f, ms) => { if (!W) return; W.style.transition = ms && !reduziert() ? `clip-path ${ms}ms cubic-bezier(.45,.05,.25,1)` : 'none'; W.style.clipPath = `inset(-10% ${(100 - f * 100).toFixed(2)}% -10% 0)`; };

  const stelle = () => {
    const eng = schmal.matches;
    S.forEach((s, i) => {
      const auf = i === an && (offen || !eng);
      s.classList.toggle('is-aktiv', auf); P[i]?.classList.toggle('is-aktiv', auf);
      s.setAttribute(eng ? 'aria-expanded' : 'aria-pressed', auf); s.removeAttribute(eng ? 'aria-pressed' : 'aria-expanded');
      const t = T[i]; t.inert = !auf;
      /* breit: alle Tafeln in derselben Zelle, die höchste bestimmt die Höhe; schmal: zugeklappt */
      t.style.gridArea = eng ? '' : '1 / 1'; t.style.display = eng && !auf ? 'none' : ''; t.style.visibility = auf ? '' : 'hidden';
    });
  };
  const bauAuf = (i, warte) => {
    if (reduziert()) return;
    T[i].querySelectorAll('[data-aufstieg="teil"]').forEach((e, n) => e.animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: warte + n * 110, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  };
  const geh = i => {
    const eng = schmal.matches;
    if (i === an && !eng) return;
    if (eng && i === an) { offen = !offen; stelle(); return; }
    const oben = S[i].getBoundingClientRect().top, weg = Math.abs(i - an);
    an = i; offen = true; stelle();
    if (eng) { scrollBy({ top: S[i].getBoundingClientRect().top - oben, behavior: 'instant' }); bauAuf(i, 0); return; } /* die angetippte Zeile bleibt unter dem Finger */
    linie(weit(i), 420 + weg * 260); bauAuf(i, 200 + weg * 160);
  };

  S.forEach((s, i) => {
    s.addEventListener('click', () => geh(i));
    s.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); geh(i); return; }
      const d = { ArrowRight: 1, ArrowUp: schmal.matches ? -1 : 1, ArrowLeft: -1, ArrowDown: schmal.matches ? 1 : -1 }[e.key];
      if (!d) return;
      e.preventDefault(); const n = (i + d + S.length) % S.length;
      if (!schmal.matches) geh(n);
      S[n].focus({ preventScroll: true });
    });
  });

  stelle();
  const setze = () => linie(da ? weit(an) : 0, 0);
  setze(); addEventListener('resize', setze); schmal.addEventListener('change', () => { offen = true; stelle(); setze(); });
  if (!da && el.getBoundingClientRect().top < innerHeight * .5) { da = true; setze(); }
  if (!da) sobaldNahe(el, () => { da = true; linie(weit(an), 900); bauAuf(an, 350); }, '0px 0px -45% 0px');

  /* Sprung von aussen: #programme-2 */
  const oeffne = h => {
    const n = id && h.startsWith('#' + id + '-') ? parseInt(h.slice(id.length + 2), 10) : 0;
    if (!S[n - 1]) return false;
    da = true; if (n - 1 !== an) geh(n - 1); setze();
    (schmal.matches ? S[n - 1] : el.closest('section')).scrollIntoView({ behavior: 'instant', block: 'start' }); return true;
  };
  document.addEventListener('click', e => { const a = e.target.closest?.(`a[href*="#${id}-"]`); if (a && a.pathname === location.pathname && oeffne(a.hash)) e.preventDefault(); });
  if (location.hash) setTimeout(() => oeffne(location.hash), 60);
}
