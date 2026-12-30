/* Hundert Punkte (ab 1.88.0), auf «Unsere Kunden»: data-grafik="hundert" am leeren quadratischen Feld, data-wert = gefüllte Punkte (0 bis 100). Farbe ab 1.95.0: Great Serpent, einstellbar mit data-farbe.
   Die Punkte füllen sich beim ersten Erscheinen diagonal; was zu 100 fehlt, bleibt als Kreis in Plum. */
import { reduziert, sichtbar, clamp, zahl, farbe } from './util.js';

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
  P.forEach(c => { c.style.opacity = .15; });
  let los = false;
  sichtbar(el, da => {
    if (!da || los) return;
    los = true;
    P.forEach((c, i) => { c.style.transition = 'opacity .5s ease ' + (i % 10 + Math.floor(i / 10)) * 50 + 'ms'; c.style.opacity = 1; });
  }, '0px 0px -25% 0px');
}
