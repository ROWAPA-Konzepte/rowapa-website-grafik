/* Wege (ab 1.95.0, Entscheid 597): drei Blöcke bauen sich nacheinander auf, verbunden durch eine Linie.
   Am Raster: data-grafik="wege". Kinder: data-weg="eintrag" (Standard: direkte Kinder); darin data-weg="punkt", "karte" und "linie".
   Ablauf je Eintrag: Punkt → Karte → Linie läuft zum nächsten Punkt. data-dauer = Millisekunden je Schritt (Standard 420).
   Auf dem Handy startet jeder Eintrag, sobald er ins Bild kommt. Steht das Raster beim Laden schon im Bild, bleibt es sichtbar (514).
   Bei «Bewegung reduzieren» läuft das Modul nicht, alles steht sichtbar. */
import { zahl } from './util.js';

export function wege(el) {
  const E = [...el.querySelectorAll('[data-weg="eintrag"]')];
  const liste = E.length ? E : [...el.children];
  if (!liste.length || el.getBoundingClientRect().top < innerHeight * 0.9) return;
  const D = zahl(el, 'data-dauer', 420), senkrecht = matchMedia('(max-width: 991px)').matches, einzeln = matchMedia('(max-width: 767px)').matches;
  const teil = (k, n) => k.querySelector(`[data-weg="${n}"]`);
  const T = liste.map(k => ({ k, punkt: teil(k, 'punkt'), karte: teil(k, 'karte'), linie: teil(k, 'linie') }));
  const kurve = 'cubic-bezier(.33,1,.68,1)';
  T.forEach(t => {
    if (t.punkt) { t.punkt.style.transform = 'scale(0)'; t.punkt.style.transition = `transform ${D}ms ${kurve}`; }
    if (t.karte) { t.karte.style.opacity = '0'; t.karte.style.transform = 'translateY(1rem)'; t.karte.style.transition = `opacity ${D * 1.2}ms ease, transform ${D * 1.2}ms ${kurve}`; }
    if (t.linie) { t.linie.style.transformOrigin = senkrecht ? 'center top' : 'left center'; t.linie.style.transform = senkrecht ? 'scaleY(0)' : 'scaleX(0)'; t.linie.style.transition = `transform ${D}ms ease-in-out`; }
  });
  const zeige = (t, ab) => {
    const an = (e, w, f) => e && setTimeout(() => f(e.style), ab + w);
    an(t.punkt, 0, s => { s.transform = ''; });
    an(t.karte, D * 0.35, s => { s.opacity = ''; s.transform = ''; });
    an(t.linie, D * 0.9, s => { s.transform = ''; });
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (einzeln) zeige(T.find(t => t.k === e.target), 0);
    else T.forEach((t, i) => zeige(t, i * D * 1.9));
  }), { rootMargin: '0px 0px -14% 0px', threshold: einzeln ? 0.15 : 0.3 });
  if (einzeln) T.forEach(t => io.observe(t.k)); else io.observe(el);
}
