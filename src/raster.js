/* Raster (ab 2.2.0), auf der Übersicht der Selbstchecks: data-grafik="raster" am Behälter, [data-raster="feld"] = das Gitter, darin die Karten
   [data-raster="karte"] mit data-gruppe, zuletzt die Zusatzkarte [data-raster="zusatz"] («Welcher Test passt zu mir?»).
   Das Gitter geht immer auf: Je nach Anzahl der Karten werden es drei oder vier Spalten; bleibt eine Lücke, wird die letzte Karte breiter.
   [data-raster="text"] und [data-raster="beispiel"] liegen übereinander; beim Darüberfahren erscheint die Beispielfrage.
   So sieht die Seite mit 3, 4, 6, 7 oder 12 Tests gleich sauber aus, ohne dass jemand etwas einstellt.
   data-spalten="2" am Gitter (ab 2.3.0) legt die Zahl der Spalten fest: grössere Karten, der Titel mit dem Filter bleibt links stehen,
   die Beispielfrage steht dauernd unter der Beschreibung.
   [data-raster="filter"] mit data-gruppe (leer = alle) zeigt eine Gruppe, daneben steht die Anzahl. Die Karten gleiten an ihren neuen Platz. */
import { reduziert } from './util.js';

export const spalten = (n, breite) => {
  if (breite < 640) return 1;
  if (breite < 992) return Math.min(n, 2);
  if (n <= 3) return n;
  const l3 = (3 - n % 3) % 3, l4 = (4 - n % 4) % 4;
  return l4 < l3 || (l4 === l3 && n > 6) ? 4 : 3;
};

export function raster(el) {
  const G = el.querySelector('[data-raster="feld"]'), K = [...el.querySelectorAll('[data-raster="karte"]')], Z = el.querySelector('[data-raster="zusatz"]'), F = [...el.querySelectorAll('[data-raster="filter"]')];
  if (!G || !K.length) return;
  const A = Z ? [...K, Z] : K, huelle = k => k.closest('.w-dyn-item') || k;
  let gruppe = '';
  const fest = parseInt(G.getAttribute('data-spalten'), 10) || 0;
  const ordne = () => {
    const S = A.filter(k => k === Z || !gruppe || k.getAttribute('data-gruppe') === gruppe), c = fest ? (innerWidth < 768 ? 1 : Math.min(fest, S.length)) : spalten(S.length, innerWidth), rest = (c - S.length % c) % c;
    A.forEach(k => { const h = huelle(k); h.style.display = S.includes(k) ? '' : 'none'; h.style.gridColumn = ''; });
    G.style.gridTemplateColumns = `repeat(${c}, minmax(0, 1fr))`;
    if (rest) huelle(S[S.length - 1]).style.gridColumn = `span ${rest + 1}`;
    return S;
  };
  const wechsle = g => {
    if (g === gruppe) return;
    const oben = (el.closest('section') || el).getBoundingClientRect().top; el.style.overflowAnchor = 'none';
    const vorher = new Map(A.map(k => [k, k.getBoundingClientRect()])), da = new Set(A.filter(k => huelle(k).style.display !== 'none'));
    /* Der Abschnitt behält seine Höhe, darum verschiebt sich nichts. Gefilterte Karten sind höher und zeigen die Beispielfrage dauernd. */
    const gross = !fest && innerWidth > 991, voll = Math.max(G.offsetHeight, parseFloat(G.style.minHeight) || 0);
    G.style.minHeight = g && gross ? voll + 'px' : ''; G.style.alignContent = 'start';
    if (!fest) K.forEach(k => { const b = k.querySelector('[data-raster="beispiel"]'); if (b) { const an = g && gross; b.style.gridRow = an ? '2' : ''; b.style.marginTop = an ? '1rem' : ''; b.style.opacity = an ? '1' : '0'; b.style.transform = 'none'; } });
    gruppe = g; F.forEach(f => { const an = (f.getAttribute('data-gruppe') || '') === g; f.classList.toggle('is-aktiv', an); f.setAttribute('aria-pressed', String(an)); });
    const S = ordne();
    G.style.gridTemplateRows = g && gross && S.length <= 4 ? `minmax(${Math.round(voll * .7)}px, auto)` : '';
    /* Mit fester Spaltenzahl wird der Abschnitt kürzer: an seinen Anfang gehen, die Karten gleiten von dort, wo sie standen. */
    const ab = el.closest('section') || el, y = ab.getBoundingClientRect().top;
    if (fest && Math.abs(y - oben) > 1) { if (oben < -1) ab.scrollIntoView({ behavior: 'instant', block: 'start' }); else scrollBy({ top: y - oben, behavior: 'instant' }); } else if (fest && oben < -1) ab.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (reduziert()) return;
    S.forEach((k, i) => {
      const a = vorher.get(k), b = k.getBoundingClientRect(), o = { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' };
      if (da.has(k)) k.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], o);
      else k.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { ...o, delay: 60 + i * 45, fill: 'backwards' });
    });
  };
  F.forEach(f => {
    f.setAttribute('role', 'button'); f.tabIndex = 0;
    if (fest) { const g = f.getAttribute('data-gruppe'), n = document.createElement('span'); n.textContent = K.filter(k => !g || k.getAttribute('data-gruppe') === g).length; n.style.cssText = 'font-weight:400;font-size:.9375rem;color:#4a5a70'; f.append(n); }
    const los = e => { e.preventDefault(); e.stopPropagation(); wechsle(f.getAttribute('data-gruppe') || ''); };
    f.addEventListener('click', los); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') los(e); });
    f.setAttribute('aria-pressed', String(!f.getAttribute('data-gruppe')));
  });
  /* Beim Darüberfahren zeigt die Karte statt der Beschreibung eine Beispielfrage */
  if (!fest && matchMedia('(hover: hover)').matches) K.forEach(k => {
    const a = k.querySelector('[data-raster="text"]'), b = k.querySelector('[data-raster="beispiel"]');
    if (!a || !b || !b.textContent.trim()) return;
    [a, b].forEach(e => { e.style.transition = reduziert() ? 'none' : 'opacity .24s ease, transform .3s cubic-bezier(.2,.7,.2,1)'; });
    const zeige = an => { if (!fest && gruppe && innerWidth > 991) return; a.style.opacity = an ? '0' : '1'; a.style.transform = an ? 'translateY(-8px)' : 'none'; b.style.opacity = an ? '1' : '0'; b.style.transform = an ? 'none' : 'translateY(8px)'; };
    zeige(false);
    k.addEventListener('mouseenter', () => zeige(true)); k.addEventListener('mouseleave', () => zeige(false));
    k.addEventListener('focus', () => zeige(k.matches(':focus-visible'))); k.addEventListener('blur', () => zeige(false));
  });
  ordne();
  let breite = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; ordne(); } });
  /* Aufbau: Die Karten kommen nacheinander, sobald das Gitter ins Bild rückt. Was beim Laden schon sichtbar ist, bleibt stehen. */
  if (reduziert() || G.getBoundingClientRect().top < innerHeight * 0.92) return;
  A.forEach(k => { k.style.opacity = '0'; });
  const io = new IntersectionObserver(e => {
    if (!e.some(x => x.isIntersecting)) return;
    io.disconnect();
    A.filter(k => huelle(k).style.display !== 'none').forEach((k, i) => { k.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); });
    A.forEach(k => { k.style.opacity = ''; });
  }, { threshold: .06 });
  io.observe(G);
}
