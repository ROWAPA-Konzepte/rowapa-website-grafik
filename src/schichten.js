/* Schichten (ab 1.92.0), auf «Über uns», Abschnitt «Qualität»: data-grafik="schichten" an der Liste. Jeder Eintrag [data-schicht] enthält eine
   Platte (Bild) und seinen Text. Die Platten legen sich von unten nach oben aufeinander. Der Text steht ab 1.93.0 von Anfang an. Im Dokument steht die oberste
   Stufe zuerst; der letzte Eintrag beginnt. Läuft einmal. Ohne Skript und bei «Bewegung reduzieren» steht der Stapel fertig da. */
import { reduziert } from './util.js';

export function schichten(el) {
  const S = [...el.querySelectorAll('[data-schicht]')].reverse();
  if (!S.length || reduziert()) return;
  const platten = S.map(s => s.querySelector('img')).filter(Boolean);
  platten.forEach(p => { p.style.opacity = '0'; p.style.transform = 'translateY(-5rem)'; });
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    platten.forEach((p, i) => {
      const t = .1 + i * .4;
      p.style.transition = `transform .8s cubic-bezier(.2,.8,.3,1) ${t}s, opacity .4s ease ${t}s`; p.style.opacity = '1'; p.style.transform = 'none';
    });
  }, { threshold: .4 });
  io.observe(el);
}
