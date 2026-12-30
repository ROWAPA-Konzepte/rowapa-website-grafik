/* Hundert Punkte (ab 1.88.0), auf «Unsere Kunden»: data-grafik="hundert" am leeren quadratischen Feld, data-wert = gefüllte Punkte (0 bis 100). Farbe ab 1.95.0: Great Serpent, einstellbar mit data-farbe.
   Die Punkte füllen sich beim ersten Erscheinen diagonal; was zu 100 fehlt, bleibt als Kreis in Plum. */
import { reduziert, clamp, zahl, farbe } from './util.js';

export function hundert(el) {
  const ton = `rgb(${farbe(el, 'data-farbe', 'great-serpent', '#486EA3').join(',')})`;
  const w = clamp(zahl(el, 'data-wert', 100), 0, 100), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), P = [];
  s.setAttribute('viewBox', '0 0 200 200'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', w + ' von 100 Punkten gefüllt'); s.style.cssText = 'display:block;width:100%;height:100%';
  for (let i = 0; i < 100; i++) {
    const c = document.createElementNS(NS, 'circle'), voll = i < w;
    Object.entries({ cx: 10 + i % 10 * 20, cy: 10 + Math.floor(i / 10) * 20, r: voll ? 7 : 6, fill: voll ? ton : 'none', stroke: voll ? 'none' : '#AA1351', 'stroke-width': 2 }).forEach(([k, v]) => c.setAttribute(k, v));
    s.appendChild(c); P.push(c);
  }
  el.appendChild(s);
  if (reduziert() || el.getBoundingClientRect().top < innerHeight) return;
  /* Ab 1.97.0: Der Aufbau beginnt erst, wenn das ganze Feld im Bild steht, sonst ist er vorbei, bevor jemand hinschaut. Zuerst liegen nur kleine helle Punkte da,
     dann wachsen sie von oben links nach unten rechts in rund zwei Sekunden. */
  P.forEach(c => { c.style.cssText = 'transform-box:fill-box;transform-origin:center;transform:scale(.36);opacity:.35'; });
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting && e.intersectionRatio >= .98)) return;
    io.disconnect();
    P.forEach((c, i) => { const w = 150 + (i % 10 + Math.floor(i / 10)) * 85; c.style.transition = `opacity .35s ease ${w}ms, transform .5s cubic-bezier(.3,1.5,.5,1) ${w}ms`; c.style.opacity = 1; c.style.transform = 'none'; });
  }, { rootMargin: '0px 0px -12% 0px', threshold: [.98, 1] });
  io.observe(el);
}
