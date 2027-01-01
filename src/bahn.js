/* Bahn (ab 2.16.0, Runde 233): «Vom ersten Kunden zur eigenen Firma» auf Broker Excellence. data-grafik="bahn" am Block.
   [data-bahn="linie"]  die Linie zeichnet sich von links nach rechts
   [data-bahn="punkt"] und [data-bahn="lot"]  Punkt und Lot je Station, in der Reihenfolge der Stationen
   [data-bahn="kopf"]   Kopf einer Station (anklickbar), [data-bahn="zeichen"] darin zeigt + oder –
   [data-bahn="zelle"]  Zeilen dieser Station; im Feld stehen sie nach ihrem Kopf
   Am Computer öffnet sich jede Station, sobald die Linie sie erreicht. Der Platz bleibt reserviert, die Seite springt nicht.
   Auf dem Handy öffnen sich die Stationen nacheinander, wenn sie ins Bild kommen. Überall lassen sie sich mit dem Plus auf- und zuklappen.
   data-dauer = Zeit für die ganze Linie (Standard 3600 ms). Ohne Skript und bei «Bewegung reduzieren» ist alles offen. */
import { reduziert, zahl } from './util.js';

const WEICH = 'cubic-bezier(.2,.7,.2,1)';
export function bahn(el) {
  const hol = n => [...el.querySelectorAll(`[data-bahn="${n}"]`)], linie = hol('linie')[0], K = hol('kopf');
  if (!K.length) return;
  const S = K.map((kopf, i) => {
    const zellen = []; let e = kopf.nextElementSibling;
    while (e && e.getAttribute('data-bahn') === 'zelle') { zellen.push(e); e = e.nextElementSibling; }
    return { kopf, zellen, zeichen: kopf.querySelector('[data-bahn="zeichen"]'), punkt: hol('punkt')[i], lot: hol('lot')[i], offen: true, fertig: false };
  });
  const handy = () => innerWidth < 768;
  const setz = (s, an, weich) => {
    s.offen = an;
    s.kopf.setAttribute('aria-expanded', an);
    if (s.zeichen) s.zeichen.textContent = an ? '–' : '+';
    s.zellen.forEach((z, i) => {
      z.getAnimations().forEach(a => a.cancel());
      z.style.display = !an && handy() ? 'none' : '';
      z.style.visibility = an ? '' : 'hidden';
      if (an && weich && !reduziert()) z.animate([{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 -2% 0)' }], { duration: 480, delay: i * 130, easing: WEICH, fill: 'backwards' });
    });
  };
  S.forEach(s => {
    s.kopf.setAttribute('role', 'button'); s.kopf.tabIndex = 0; s.kopf.style.cursor = 'pointer';
    const um = () => { s.fertig = true; setz(s, !s.offen, true); };
    s.kopf.addEventListener('click', um);
    s.kopf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); um(); } });
    setz(s, true);
  });
  if (reduziert() || el.getBoundingClientRect().top < innerHeight * .9) return;
  S.forEach(s => setz(s, false));
  if (handy()) {
    const io = new IntersectionObserver(E => E.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const s = S.find(x => x.kopf === e.target);
      if (!s.fertig) { s.fertig = true; setz(s, true, true); }
    }), { rootMargin: '0px 0px -30% 0px' });
    S.forEach(s => io.observe(s.kopf));
    return;
  }
  const dauer = zahl(el, 'data-dauer', 3600), A = [], spaet = (e, K, ms, delay) => { if (!e) return; const a = e.animate(K, { duration: ms, delay, easing: WEICH, fill: 'backwards' }); a.pause(); A.push(a); };
  if (linie) { const a = linie.animate([{ clipPath: 'inset(-5% 100% -5% 0)' }, { clipPath: 'inset(-5% 0 -5% 0)' }], { duration: dauer, easing: 'cubic-bezier(.45,.1,.55,.95)', fill: 'backwards' }); a.pause(); A.push(a); }
  const b = el.getBoundingClientRect();
  const zeit = s => { const x = ((s.punkt || s.kopf).getBoundingClientRect().left - b.left) / b.width; return dauer * (.08 + .84 * x); };
  S.forEach(s => {
    s.ab = zeit(s);
    spaet(s.punkt, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.5)', offset: .6 }, { opacity: 1, transform: 'none' }], 520, s.ab);
    spaet(s.lot, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 420, s.ab + 120);
    spaet(s.kopf, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 420, s.ab + 200);
  });
  const io = new IntersectionObserver(E => {
    if (!E.some(e => e.isIntersecting)) return;
    io.disconnect();
    A.forEach(a => a.play());
    S.forEach(s => setTimeout(() => { if (!s.fertig) { s.fertig = true; setz(s, true, true); } }, s.ab + 420));
  }, { threshold: .3 });
  io.observe(el);
}
