/* Skala (ab 2.5.0): Beispielantworten in einem Fragebogen. data-grafik="skala" am Blatt.
   In jeder Zeile wandert der gewählte Punkt (Klasse is-an) einmal von links bis zu seinem Platz, Zeile für Zeile. Ohne Skript steht er dort. */
import { reduziert } from './util.js';

export function skala(el) {
  const Z = [...el.querySelectorAll('.is-an')].map(z => ({ z, reihe: [...z.parentElement.children].filter(c => c.classList[0] === z.classList[0]) }));
  if (reduziert() || !Z.length || el.getBoundingClientRect().top < innerHeight * .8) return;
  Z.forEach(({ z }) => z.classList.remove('is-an'));
  const io = new IntersectionObserver(e => {
    if (!e.some(x => x.isIntersecting)) return;
    io.disconnect();
    Z.forEach(({ z, reihe }, n) => {
      const ziel = reihe.indexOf(z), schritt = 420 / Math.max(3, ziel + 1);
      for (let i = 0; i <= ziel; i++) setTimeout(() => { reihe.forEach((p, k) => p.classList.toggle('is-an', k === i)); }, 250 + n * 420 + i * schritt);
    });
  }, { threshold: .45 });
  io.observe(el);
}
