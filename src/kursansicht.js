/* Kursansicht (E-Learnings): Beispielkurs zum Durchklicken.
   data-grafik="kursansicht" am Bildschirm. Darin [data-kurs="reiter"] je Kurs und gleich viele [data-kurs="kurs"].
   Je Kurs: [data-kurs="kapitel"] mit data-umfang (Zahl der Themen), gleich viele [data-kurs="lektion"], dazu auf Wunsch eine letzte Lektion als
   Abschluss; [data-kurs="weiter"] in der Lektion öffnet die nächste; [data-kurs="zahl"] und [data-kurs="balken"] zeigen den Fortschritt.
   data-stand am Kurs = so viele Kapitel sind im Beispiel schon fertig. Fertig heisst: alles vor dem offenen Kapitel.
   Beim Erreichen läuft der Fortschritt einmal vom Anfang bis zu diesem Stand, danach geht es nur auf Klick weiter.
   Tastatur: Eingabe, Leertaste, Pfeile. Ohne Skript stehen alle Kapitel untereinander. Bei «Bewegung reduzieren» wechselt alles sofort. */
import { reduziert, sobaldNahe, clamp } from './util.js';

const taste = (e, f) => e.addEventListener('keydown', x => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); f(); } });
const pfeile = (L, wahl) => L.forEach((e, i) => e.addEventListener('keydown', x => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[x.key];
  if (d) { x.preventDefault(); const n = (i + d + L.length) % L.length; wahl(n); L[n].focus({ preventScroll: true }); }
}));

function kurs(el) {
  const teile = n => [...el.querySelectorAll(`[data-kurs="${n}"]`)];
  const K = teile('kapitel'), L = teile('lektion'), Z = teile('zahl')[0], B = teile('balken')[0];
  const U = K.map(k => parseFloat(k.dataset.umfang) || 1), summe = U.reduce((a, b) => a + b, 0), start = clamp(parseInt(el.dataset.stand, 10) || 0, 0, K.length - 1);
  let an = -1, zaehlt = 0;
  L.forEach(l => { l.style.gridArea = '1 / 1'; });
  if (B) B.style.transition = reduziert() ? 'none' : 'width .6s cubic-bezier(.3,.7,.2,1)';
  const zahl = ziel => {
    cancelAnimationFrame(zaehlt); if (!Z) return;
    const von = parseInt(Z.textContent, 10) || 0, t0 = performance.now();
    if (reduziert() || von === ziel) { Z.textContent = ziel; return; }
    const lauf = t => { const p = clamp((t - t0) / 550, 0, 1); Z.textContent = Math.round(von + (ziel - von) * p); if (p < 1) zaehlt = requestAnimationFrame(lauf); };
    zaehlt = requestAnimationFrame(lauf);
  };
  const geh = (i, ruhig) => {
    if (i === an || !L[i]) return;
    an = i;
    K.forEach((k, n) => {
      const nr = k.querySelector('.laptop_nummer');
      [k, nr].forEach(e => { if (e) { e.classList.toggle('is-aktiv', n === i); e.classList.toggle('is-fertig', n < i); } });
      if (n === i) k.setAttribute('aria-current', 'step'); else k.removeAttribute('aria-current');
    });
    L.forEach((l, n) => { l.style.visibility = n === i ? '' : 'hidden'; l.inert = n !== i; });
    const fertig = U.slice(0, i).reduce((a, b) => a + b, 0);
    zahl(fertig); if (B) B.style.width = fertig / summe * 100 + '%';
    if (!ruhig && !reduziert()) L[i].animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
  const weiter = i => { geh(i); if (K[i]) K[i].focus({ preventScroll: true }); else { L[i].tabIndex = -1; L[i].style.outline = 'none'; L[i].focus({ preventScroll: true }); } };
  K.forEach((k, i) => { k.addEventListener('click', () => geh(i)); taste(k, () => geh(i)); });
  pfeile(K, geh);
  teile('weiter').forEach(w => { const f = () => weiter(L.findIndex(l => l.contains(w)) + 1); w.addEventListener('click', e => { e.preventDefault(); f(); }); w.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); f(); } }); });
  return { geh, start };
}

export function kursansicht(el) {
  const R = [...el.querySelectorAll('[data-kurs="reiter"]')], E = [...el.querySelectorAll('[data-kurs="kurs"]')], K = E.map(kurs);
  if (!E.length) return;
  const zeig = i => {
    R.forEach((r, n) => { r.classList.toggle('is-aktiv', n === i); r.setAttribute('aria-pressed', n === i); });
    E.forEach((e, n) => { e.style.gridArea = '2 / 1'; e.style.visibility = n === i ? '' : 'hidden'; e.inert = n !== i; });
  };
  R.forEach((r, i) => { r.addEventListener('click', () => zeig(i)); taste(r, () => zeig(i)); });
  pfeile(R, zeig); zeig(0);
  K.forEach(k => k.geh(k.start, true));
  if (reduziert() || el.getBoundingClientRect().top < innerHeight * .8) return;

  /* Einmal vorführen: Kapitel für Kapitel bis zum Beispielstand. Wer selbst klickt, übernimmt. */
  let selbst = false; ['pointerdown', 'keydown'].forEach(n => el.addEventListener(n, () => { selbst = true; }, { once: true, capture: true }));
  K[0].geh(0, true);
  sobaldNahe(el, () => { for (let i = 1; i <= K[0].start; i++) setTimeout(() => { if (!selbst) K[0].geh(i); }, 350 + (i - 1) * 750); }, '0px 0px -45% 0px');
}
