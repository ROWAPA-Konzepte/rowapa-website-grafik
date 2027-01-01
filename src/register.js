/* Register (ab 1.89.0), auf «Individuelle Lösungen» («Zwölf Ideen») und «Unsere Kunden» («Vier Welten»): data-grafik="register" an der Liste
   der Karten, data-register="reiter" am Titelbalken jeder Karte. Die Karten schieben sich allein mit CSS (position: sticky) übereinander;
   das Skript macht die Balken bedienbar: Klick, Enter oder Leertaste führt zur Karte.
   Ab 1.91.0: Ist eine Karte höher als der Bildschirm (kleines Handy), haftet sie erst, wenn ihr unteres Ende sichtbar ist. So bleibt jeder Text lesbar. */
import { sprung } from './sprung.js';

export function register(el) {
  const K = [...el.children];
  /* kleinste sichtbare Höhe, auf dem Handy mit eingeblendeter Browserleiste */
  const hoehe = () => {
    const m = document.createElement('div');
    m.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
    document.body.append(m);
    const h = m.offsetHeight || innerHeight;
    m.remove();
    return h;
  };
  let breite = 0;
  const haften = () => {
    if (breite === innerWidth) return;
    breite = innerWidth;
    const h = hoehe();
    K.forEach(k => {
      k.style.top = '';
      const frei = h - k.offsetHeight - 8;
      if (frei < (parseFloat(getComputedStyle(k).top) || 0)) k.style.top = frei + 'px';
    });
    /* Handy: Muss eine Karte höher haften, haften alle auf derselben Linie. So deckt jede die vorige sauber zu (ab 2.6.3). */
    if (innerWidth < 768 && K.some(k => k.style.top)) { const y = Math.min(...K.map(k => parseFloat(getComputedStyle(k).top) || 0)); K.forEach(k => { k.style.top = y + 'px'; }); }
  };
  haften();
  addEventListener('resize', haften);
  addEventListener('load', () => { breite = 0; haften(); });
  /* Karten mit eigener Kennung anspringen: aus dem Menü (z. B. /unsere-kunden#banken, ab 1.97.1) und von Links auf derselben Seite (ab 2.17.2) */
  const hinZu = sprung(K, k => { const r = k.querySelector('[data-register="reiter"]'); if (r) r.focus({ preventScroll: true }); });
  K.forEach(k => {
    const r = k.querySelector('[data-register="reiter"]');
    if (!r) return;
    r.style.cursor = 'pointer';
    r.tabIndex = 0;
    r.setAttribute('role', 'button');
    const hin = () => hinZu(k);
    r.addEventListener('click', hin);
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hin(); } });
  });
}
