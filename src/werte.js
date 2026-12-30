/* Werte (ab 2.2.0), auf den Ergebnisseiten der Selbstchecks mit Skala: data-grafik="werte" am Abschnitt (in Webflow ausgeblendet, Klasse
   is-verborgen). Der Link zum Ergebnis trägt die Werte hinter dem Zeichen #, z. B. #w=24-30-18-20-27-31&m=40. Beim Aufruf der
   Seite bleibt dieser Teil im Browser; er steht aber im Link, der mit dem Ergebnis an Typeform und in die E-Mail geht. Die Namen der Bereiche stehen im CMS (Feld «Bereiche», durch | getrennt, gleiche Reihenfolge wie die Buchstaben).
   [data-werte="namen"] = dieser Text, [data-werte="zeile"] = Muster mit [data-werte="name"], [data-werte="balken"], [data-werte="zahl"].
   Die höchsten Werte stehen zuoberst, der höchste ist dunkel, die Balken füllen sich, sobald man sie sieht. Fehlen Werte oder Namen, bleibt der Abschnitt ausgeblendet. */
import { reduziert, clamp } from './util.js';

export function werte(el) {
  const q = n => el.querySelector(`[data-werte="${n}"]`), M = q('zeile'), N = (q('namen') || {}).textContent || '';
  const p = new URLSearchParams(location.hash.slice(1)), w = (p.get('w') || '').split('-').map(Number), m = +p.get('m'), namen = N.split('|').map(s => s.trim()).filter(Boolean);
  if (!M || !m || w.length !== namen.length || w.some(x => !(x >= 0))) return;
  const liste = M.parentElement, teile = namen.map((n, i) => ({ n, w: Math.min(w[i], m) })).sort((a, b) => b.w - a.w);
  M.remove();
  const B = teile.map((t, i) => {
    const z = M.cloneNode(true), f = n => z.querySelector(`[data-werte="${n}"]`);
    z.style.display = ''; f('name').textContent = t.n; f('zahl').textContent = `${t.w} von ${m}`;
    const b = f('balken'); b.style.width = clamp(t.w / m * 100, 1, 100) + '%';
    if (!reduziert()) { b.style.transformOrigin = '0 50%'; b.style.transform = 'scaleX(0)'; b.style.transition = `transform .9s cubic-bezier(.2,.7,.2,1) ${i * 70}ms`; }
    if (t.w === teile[0].w) { b.style.backgroundColor = '#1D3149'; f('zahl').style.color = '#1D3149'; f('zahl').style.fontWeight = '600'; }   /* der stärkste Bereich, bei Gleichstand alle */
    liste.appendChild(z); return b;
  });
  /* Am Computer laufen die Zeilen spaltenweise von oben nach unten */
  const ordne = () => { const zwei = innerWidth > 767; liste.style.gridAutoFlow = zwei ? 'column' : ''; liste.style.gridTemplateRows = zwei ? `repeat(${Math.ceil(teile.length / 2)}, auto)` : ''; };
  ordne(); addEventListener('resize', ordne);
  el.style.display = 'block';
  if (reduziert()) return;
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); B.forEach(b => { b.style.transform = 'none'; }); } }, { threshold: .15 });
  io.observe(liste);
}
