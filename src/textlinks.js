/* Textlinks (ab 1.95.0, Entscheid 596): läuft auf jeder Seite von selbst. Fährt die Maus über einen Link im Text, wird er Plum und leuchtet kurz
   auf. Gestaltung in Webflow: Klasse textlink-hover (auf dunklem Grund zusätzlich is-dunkel: Text bleibt weiss, der Schein ist Plum). Die Klasse
   setzt dieses Skript beim ersten Darüberfahren. Knöpfe, Karten, Menü und Footer sind ausgenommen.
   Bei «Bewegung reduzieren» wechselt nur die Farbe. */
import { reduziert } from './util.js';

const AUS = '.button, .w-button, .w-lightbox, [role="button"], .themen_link, .dl-leiste_link, [data-kein-schein]';

function dunkel(e) {
  for (; e && e.nodeType === 1; e = e.parentElement) {
    const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([^)]+)\)/), a = m && m[1].split(/[ ,/]+/).map(parseFloat);
    if (a && (a.length < 4 || a[3] > .5)) return .2126 * a[0] + .7152 * a[1] + .0722 * a[2] < 118;
  }
  return false;
}

export function textlinks() {
  const kennt = new WeakMap();
  document.addEventListener('mouseover', e => {
    const a = e.target.closest && e.target.closest('main a');
    if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
    if (!kennt.has(a)) {
      const ja = !a.matches(AUS) && !a.querySelector('img, svg, video, div, h1, h2, h3, h4, p') && a.textContent.trim().length > 2;
      kennt.set(a, ja && { d: dunkel(a) });
      if (ja) { a.classList.add('textlink-hover'); if (kennt.get(a).d) a.classList.add('is-dunkel'); }
    }
    const k = kennt.get(a);
    if (!k || reduziert() || !a.animate) return;
    const s = (r, d) => `0 0 ${r}px rgba(${k.d ? '185,62,112' : '170,19,81'},${d})`;
    a.animate([{ textShadow: `${s(0, 0)}, ${s(0, 0)}` }, { textShadow: `${s(6, k.d ? 1 : .55)}, ${s(18, k.d ? 1 : .6)}`, offset: .35 }, { textShadow: `${s(10, 0)}, ${s(26, 0)}` }], { duration: 900, easing: 'ease-out' });
  }, { passive: true });
}
