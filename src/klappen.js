/* Reiter am Computer, Aufklappzeilen auf dem Handy, mit demselben HTML (ab 2.12.0): data-grafik="klappen".
   Zuerst für die Angebote auf «Fit for Sales» und «Fit for Leadership» und die vier Sätze auf «Standortbestimmung & Wachstum».
   Im Block wechseln sich [data-wahl="knopf"] (Link auf die Kennung der Tafel) und [data-wahl="tafel"] (mit eigener Kennung) ab.
   Die offene Zeile und ihre Tafel tragen is-aktiv. [data-wahl="zeichen"] zeigt + oder –. [data-wahl="teil"] in der Tafel blendet kurz ein.
   data-klapp-bis = Breite in px, bis zu der aufgeklappt wird (Standard 991). Dort ist am Anfang alles zu, darüber ist die erste Tafel offen.
   Ein Link auf die Kennung einer Tafel (#angebote-3) öffnet sie, auch von einer anderen Seite. Ohne Skript sind alle Tafeln offen. */
import { reduziert, zahl } from './util.js';

export function klappen(el) {
  const K = [...el.querySelectorAll('[data-wahl="knopf"]')], T = [...el.querySelectorAll('[data-wahl="tafel"]')];
  if (!K.length || K.length !== T.length) return;
  const schmal = matchMedia(`(max-width: ${zahl(el, 'data-klapp-bis', 991)}px)`);
  const zeig = (n, weich) => {
    K.forEach((k, i) => {
      const an = i === n, z = k.querySelector('[data-wahl="zeichen"]');
      k.classList.toggle('is-aktiv', an); T[i].classList.toggle('is-aktiv', an);
      k.setAttribute('aria-expanded', an); if (z) z.textContent = an ? '–' : '+';
    });
    if (weich && !reduziert() && T[n]) T[n].querySelectorAll('[data-wahl="teil"]').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: i * 40, easing: 'ease-out', fill: 'backwards' }));
  };
  K.forEach((k, i) => {
    k.setAttribute('role', 'button');
    if (T[i].id) k.setAttribute('aria-controls', T[i].id);
    k.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const offen = k.classList.contains('is-aktiv'), y = k.getBoundingClientRect().top;
      if (offen && !schmal.matches) return;
      zeig(offen ? -1 : i, true);
      if (schmal.matches) scrollBy({ top: k.getBoundingClientRect().top - y, behavior: 'instant' }); /* die angetippte Zeile bleibt, wo sie ist */
    });
    k.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); k.click(); }
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d && !schmal.matches) { e.preventDefault(); const n = (i + d + K.length) % K.length; zeig(n, true); K[n].focus(); }
    });
  });
  const start = () => zeig(schmal.matches ? -1 : 0);
  start(); schmal.addEventListener('change', start);
  const sprung = (hash, sanft) => {
    const n = T.findIndex(t => t.id && '#' + t.id === hash);
    if (n < 0) return false;
    zeig(n, sanft);
    const sek = el.closest('section'), ziel = () => (schmal.matches || !sek ? K[n].getBoundingClientRect().top - 88 : sek.getBoundingClientRect().top);
    scrollTo({ top: scrollY + ziel(), behavior: sanft && !reduziert() ? 'smooth' : 'instant' });
    K[n].focus({ preventScroll: true });
    if (!sanft) {   /* Beim Laden kann darüber noch etwas wachsen: nachrichten, bis jemand selbst scrollt */
      let frei = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(x => addEventListener(x, () => { frei = true; }, { once: true, passive: true }));
      [150, 600, 1500].forEach(ms => setTimeout(() => { const d = ziel(); if (!frei && Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); }, ms));
    }
    return true;
  };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href*="#"]'); if (a && !K.includes(a) && a.pathname === location.pathname && sprung(a.hash, true)) e.preventDefault(); });
  if (location.hash) setTimeout(() => sprung(location.hash, false), 60);
}
