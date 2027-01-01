/* Register (ab 1.89.0), auf «Individuelle Lösungen» («Zwölf Ideen») und «Unsere Kunden» («Vier Welten»): data-grafik="register" an der Liste
   der Karten, data-register="reiter" am Titelbalken jeder Karte. Die Karten schieben sich allein mit CSS (position: sticky) übereinander;
   das Skript macht die Balken bedienbar: Klick, Enter oder Leertaste führt zur Karte.
   Ab 1.91.0: Ist eine Karte höher als der Bildschirm (kleines Handy), haftet sie erst, wenn ihr unteres Ende sichtbar ist. So bleibt jeder Text lesbar. */
import { reduziert } from './util.js';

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
  /* Platz der Karte im Ablauf, ohne das Haften: dafür kurz lösen, messen, wieder haften */
  const platz = k => {
    const oben = parseFloat(getComputedStyle(k).top) || 0, vorher = K.map(x => x.style.top);
    K.forEach(x => { x.style.position = 'relative'; x.style.top = '0'; });
    const y = k.getBoundingClientRect().top + scrollY;
    K.forEach((x, i) => { x.style.position = ''; x.style.top = vorher[i]; });
    return y - Math.max(oben, 0);
  };
  /* Ab 1.97.1: Karte mit eigener Kennung direkt aus dem Menü anspringen (z. B. /unsere-kunden#banken). Der Browser landet bei haftenden Karten daneben. */
  const zurKarte = weich => {
    const k = K.find(x => x.id && '#' + x.id === decodeURIComponent(location.hash));
    if (k) scrollTo({ top: platz(k) + 2, behavior: weich && !reduziert() ? 'smooth' : 'instant' });
    return !!k;
  };
  addEventListener('hashchange', () => zurKarte(false));
  if (location.hash.length > 1 && zurKarte(false)) {
    let frei = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { frei = true; }, { once: true, passive: true }));
    [200, 700, 1700].forEach(ms => setTimeout(() => { if (!frei) zurKarte(false); }, ms));
  }
  /* Ab 2.17.2: Link auf derselben Seite, der zu einer Karte führt (z. B. die Auswahl auf /verkaufstrainings). Ohne das landet der Sprung um die
     Hafthöhe zu tief, die nächste Karte verdeckt dann den unteren Rand. Links im Hauptmenü bleiben wie bisher (hashchange). */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.closest('.w-nav')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash.length < 2) return;
    const k = K.find(x => x.id && '#' + x.id === decodeURIComponent(u.hash));
    if (!k) return;
    e.preventDefault(); e.stopPropagation();
    if (location.hash !== u.hash) history.pushState(null, '', u.hash);
    scrollTo({ top: platz(k) + 2, behavior: reduziert() ? 'auto' : 'smooth' });
    const r = k.querySelector('[data-register="reiter"]');
    if (r) r.focus({ preventScroll: true });
  }, true);
  K.forEach(k => {
    const r = k.querySelector('[data-register="reiter"]');
    if (!r) return;
    r.style.cursor = 'pointer';
    r.tabIndex = 0;
    r.setAttribute('role', 'button');
    const hin = () => scrollTo({ top: platz(k) + 2, behavior: reduziert() ? 'auto' : 'smooth' });
    r.addEventListener('click', hin);
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hin(); } });
  });
}
