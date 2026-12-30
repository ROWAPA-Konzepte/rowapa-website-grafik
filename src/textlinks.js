/* Textlinks (ab 1.95.0, ohne Leuchten ab 1.96.0, Entscheid 607): läuft auf jeder Seite von selbst. Fährt die Maus über einen Link, wechselt er
   die Farbe auf Plum, mehr nicht. Gestaltung in Webflow: Klasse textlink-hover mit is-auf-hell oder is-auf-dunkel (dort der hellere Plum-Ton,
   weil Plum Perfect auf Dunkelblau kaum lesbar ist). Beide Kombinationen setzen sich gegen die eigene Farbe der Links durch. Die Klasse setzt dieses Skript beim ersten Darüberfahren.
   Ausgenommen sind Knöpfe, ganze Karten, Bilder und die Reiter mit eigenem Zustand. */
const AUS = '.button, .w-button, .w-lightbox, [role="button"], .themen_link, .nach-oben, .navbar_lang-link.is-current, .card, .platz_karte, .team_mehr, .orbit_tile, [data-kein-schein]';

function dunkel(e) {
  for (; e && e.nodeType === 1; e = e.parentElement) {
    const s = getComputedStyle(e), m = s.backgroundColor.match(/rgba?\(([^)]+)\)/), a = m && m[1].split(/[ ,/]+/).map(parseFloat);
    if (a && (a.length < 4 || a[3] > .5)) return .2126 * a[0] + .7152 * a[1] + .0722 * a[2] < 118;
  }
  return false;
}

export function textlinks() {
  const kennt = new WeakSet();
  /* ab 2.0.1: Links in Texten aus dem CMS haben keine Klasse und wären sonst im Blau des Browsers. Sie übernehmen die Textfarbe der Fläche. */
  document.querySelectorAll('.w-richtext a:not([class])').forEach(a => { a.style.color = 'inherit'; a.style.textUnderlineOffset = '.2em'; });
  document.addEventListener('mouseover', e => {
    const a = e.target.closest && e.target.closest('a');
    if (!a || kennt.has(a)) return;
    kennt.add(a);
    if (a.matches(AUS) || a.querySelector('img, svg, video, h1, h2, h3, h4, p') || a.textContent.trim().length < 2) return;
    if (a.style.color === 'inherit') a.style.color = '';
    a.classList.add('textlink-hover', dunkel(a) ? 'is-auf-dunkel' : 'is-auf-hell');
  }, { passive: true });
}
