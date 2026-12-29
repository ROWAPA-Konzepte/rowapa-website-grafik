/* Register (ab 1.89.0), zuerst auf «Individuelle Lösungen», Abschnitt «Zwölf Ideen»: data-grafik="register" an der Liste der Karten,
   data-register="reiter" am Titelbalken jeder Karte. Die Karten schieben sich allein mit CSS (position: sticky) übereinander;
   das Skript macht nur die Balken bedienbar: Klick, Enter oder Leertaste führt zur Karte. */
import { reduziert } from './util.js';

export function register(el) {
  const K = [...el.children];
  /* Platz der Karte im Ablauf, ohne das Haften: dafür kurz lösen, messen, wieder haften */
  const platz = k => {
    const oben = parseFloat(getComputedStyle(k).top) || 0;
    K.forEach(x => { x.style.position = 'relative'; x.style.top = '0'; });
    const y = k.getBoundingClientRect().top + scrollY;
    K.forEach(x => { x.style.position = ''; x.style.top = ''; });
    return y - oben;
  };
  K.forEach(k => {
    const r = k.querySelector('[data-register="reiter"]');
    if (!r) return;
    r.style.cursor = 'pointer';
    r.tabIndex = 0;
    r.setAttribute('role', 'button');
    const hin = () => scrollTo({ top: platz(k) + 2, behavior: reduziert() ? 'auto' : 'smooth' });
    r.addEventListener('click', hin);
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hin(); } });
  });
}
