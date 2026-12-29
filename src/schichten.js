/* Schichten (ab 1.92.0), auf «Über uns», Abschnitt «Qualität»: data-grafik="schichten" an der Liste. Jeder Eintrag [data-schicht] enthält eine
   Platte (Bild) und seinen Text. Die Platten legen sich von unten nach oben aufeinander, der Text folgt der Platte. Im Dokument steht die oberste
   Stufe zuerst; der letzte Eintrag beginnt. Läuft einmal. Ohne Skript und bei «Bewegung reduzieren» steht der Stapel fertig da. */
import { reduziert } from './util.js';

export function schichten(el) {
  const S = [...el.querySelectorAll('[data-schicht]')].reverse();
  if (!S.length || reduziert()) return;
  const teile = S.map(s => ({ platte: s.querySelector('img'), text: s.querySelector('[data-schicht-text]') || s.lastElementChild }));
  teile.forEach(({ platte, text }) => {
    if (platte) { platte.style.opacity = '0'; platte.style.transform = 'translateY(-5rem)'; }
    if (text) { text.style.opacity = '0'; text.style.transform = 'translateX(1rem)'; }
  });
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    teile.forEach(({ platte, text }, i) => {
      const t = .1 + i * .55;
      if (platte) { platte.style.transition = `transform .8s cubic-bezier(.2,.8,.3,1) ${t}s, opacity .4s ease ${t}s`; platte.style.opacity = '1'; platte.style.transform = 'none'; }
      if (text) { text.style.transition = `transform .6s cubic-bezier(.2,.8,.3,1) ${t + .3}s, opacity .5s ease ${t + .3}s`; text.style.opacity = '1'; text.style.transform = 'none'; }
    });
  }, { threshold: .4 });
  io.observe(el);
}
