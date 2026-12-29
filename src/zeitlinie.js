/* Zeitlinie (ab 1.88.0), zuerst auf «Über uns», Abschnitt «Unsere Geschichte»: data-grafik="zeitlinie" an der hohen Strecke, darin eine
   stehende Bühne (position: sticky). Beim Scrollen füllt sich die Linie [data-zeit="fortschritt"], die Etappe [data-etappe] an ihrer Spitze
   erhält die Klasse is-aktiv und zeigt ihren Text. Ein Klick auf eine Etappe fährt dorthin. Auf dem Handy stehen alle Etappen untereinander,
   die Linie füllt sich nach unten. Ohne Skript: Computer erste Etappe, Handy alles sichtbar. */
import { reduziert, clamp } from './util.js';

export function zeitlinie(el) {
  const E = [...el.querySelectorAll('[data-etappe]')], linie = el.querySelector('[data-zeit="fortschritt"]'), n = E.length;
  if (!n) return;
  const flach = () => matchMedia('(max-width: 767px)').matches;
  let akt = -1, wartet = false;
  const lage = () => {
    wartet = false;
    const r = el.getBoundingClientRect(), hy = flach();
    const p = hy ? clamp((innerHeight * .7 - r.top) / r.height, 0, 1) : clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const i = Math.min(n - 1, Math.floor(p * n));
    if (linie) linie.style.transform = hy ? `scaleY(${p.toFixed(4)})` : `scaleX(${clamp((p * n - .5) / n + .5 / n, 0, 1).toFixed(4)})`;
    if (i !== akt) { akt = i; E.forEach((e, k) => { [e, ...e.querySelectorAll('.weg_punkt, .weg_detail')].forEach(x => x.classList.toggle('is-aktiv', k === i)); e.setAttribute('aria-current', k === i ? 'step' : 'false'); }); }
  };
  const an = () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } };
  E.forEach((e, k) => e.addEventListener('click', () => {
    if (flach()) return;
    const r = el.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (k + .5) / n, behavior: reduziert() ? 'auto' : 'smooth' });
  }));
  addEventListener('scroll', an, { passive: true }); addEventListener('resize', an);
  lage();
}
