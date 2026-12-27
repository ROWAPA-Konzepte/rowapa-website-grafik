/* Umfang (ab 1.70.0), zuerst auf «Anker»: ein Punkt je Leistung. data-grafik="umfang" am Feld, darin das Standbild (Bild aus Webflow).
   data-gesamt (Zahl aller Leistungen), data-start (davon zum Start, volle Punkte; der Rest sind leere Kreise),
   data-gezeigt (Nummern der Punkte in Plum, mit Komma), data-spalten (Standard 11).
   Die Punkte erscheinen einmal in einer Welle. Ohne Skript und bei «Bewegung reduzieren» steht das Bild. */
import { zahl, clamp, easeOut, sichtbar, takt } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
export function umfang(el) {
  const bild = el.querySelector('img'), n = zahl(el, 'data-gesamt', 0), start = zahl(el, 'data-start', n), s = zahl(el, 'data-spalten', 11), z = Math.ceil(n / s);
  const plum = (el.getAttribute('data-gezeigt') || '').split(',').map(Number);
  if (n < 1) return;
  const g = document.createElementNS(NS, 'svg');
  g.setAttribute('viewBox', `0 0 ${s * 40} ${z * 40}`); g.setAttribute('role', 'img'); g.setAttribute('aria-label', bild ? bild.alt : '');
  Object.assign(g.style, { display: 'block', width: '100%', height: 'auto', overflow: 'visible' });
  const P = Array.from({ length: n }, (_, i) => {
    const k = document.createElementNS(NS, 'circle'), voll = i < start, p = plum.includes(i + 1);
    const a = { cx: (i % s) * 40 + 20, cy: Math.floor(i / s) * 40 + 20, r: 0, fill: p ? '#AA1351' : voll ? '#1D3149' : 'none', stroke: voll ? 'none' : '#486EA3', 'stroke-width': 2 };
    for (const e in a) k.setAttribute(e, a[e]);
    g.appendChild(k);
    return { k, r: p ? 14 : voll ? 11 : 10, t: (i % s + Math.floor(i / s)) * .05 + (p ? .7 : 0) };
  });
  if (bild) bild.style.display = 'none';
  el.appendChild(g);
  let t0 = 0;
  const lauf = t => { t0 = t0 || t; const v = (t - t0) / 1000; P.forEach(p => { const a = clamp((v - p.t) / .5, 0, 1); p.k.setAttribute('r', (p.r * easeOut(a)).toFixed(2)); }); return v < 2.6; };
  const io = sichtbar(el, d => { if (d) { io.disconnect(); takt(lauf); } }, '-15% 0px');
}
