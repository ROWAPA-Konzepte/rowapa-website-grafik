/* Woche und Agenda (Runde 230, Entscheid 706). Auf /fit-for-leadership.

   data-grafik="woche" am Rahmen (woche_weg): eine Woche als Kalender. Ein Tag ist aufgeschlagen, die anderen zeigen nur ihren Termin.
     Computer (ab 1280 px): Der Abschnitt bleibt stehen, beim Scrollen wandert der offene Tag von Montag bis Freitag, einer nach dem anderen
     (gleicher Antrieb und gleiche Bremse wie etappen, Entscheid 616). Klick, Eingabetaste und Pfeiltasten öffnen einen Tag direkt.
     Passt der Inhalt nicht in den Bildschirm, bleibt nichts stehen; die Tage öffnen dann nur beim Anklicken.
     Darunter: fünf Zeilen untereinander, Antippen öffnet und schliesst. Montag ist offen.
     [data-woche="buehne"] sticky · [data-woche="raster"] · [data-woche="stunden"] · [data-woche="tag"] mit [data-woche="kopf"],
     [data-woche="termin"], [data-woche="zeichen"] (Plus und Minus, nur unter 1280 px sichtbar) und [data-woche="blatt"]
     data-schritt = Scrollweg je Tag in px (Standard 200)
   Im Designer und ohne Skript stehen alle fünf Blätter offen untereinander (Klassen is-untereinander und is-aufgeschlagen). Das Skript nimmt diese Klassen weg.
   Bei «Bewegung reduzieren» bleibt die Liste, alles ist lesbar.

   data-grafik="agenda" an der Liste (agenda_liste): Die Blöcke [data-agenda="block"] wachsen einmal nacheinander auf ihre Länge.
   Gehört in index.js: woche zu BEDIENUNG (prüft «Bewegung reduzieren» selbst), agenda zu BEWEGUNG. */
import { reduziert, clamp, easeInOut, zahl } from './util.js';
import { schrittfolge, schrittBei, mitteVon, gebremst } from './schrittfolge.js';
import { buehnePlatz } from './kopfleiste.js';

export function woche(el) {
  const teil = n => el.querySelector(`[data-woche="${n}"]`), alle = n => [...el.querySelectorAll(`[data-woche="${n}"]`)];
  const B = teil('buehne'), R = teil('raster'), U = teil('stunden'), T = alle('tag'), K = alle('kopf'), Z = alle('zeichen'), E = alle('termin'), L = alle('blatt'), n = T.length;
  if (!B || !R || !n || K.length !== n || L.length !== n || reduziert()) return;
  const klein = matchMedia('(max-width: 1279px)'), weg1 = zahl(el, 'data-schritt', 200), offen = new Set([0]);
  let steht = false, akt = 0, zuB = 0, offB = 0, wartet = false, letzte = scrollY, hinauf = false, geloest = 0, breite = 0, hoch = 0;

  K.forEach((k, i) => {
    if (!L[i].id) L[i].id = `woche-${Math.random().toString(36).slice(2, 7)}-${i + 1}`;
    k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); k.setAttribute('aria-controls', L[i].id);
  });
  const stand = (i, an) => {
    T[i].classList.toggle('is-aufgeschlagen', an); K[i].classList.toggle('is-aufgeschlagen', an);
    K[i].setAttribute('aria-expanded', an); if (Z[i]) Z[i].textContent = an ? '–' : '+';
  };
  /* Der Terminblock behält beim Wechsel seine Breite und blendet gegenläufig zum Blatt */
  const block = (i, da) => { if (E[i]) Object.assign(E[i].style, da == null ? { width: '', right: '', opacity: '' } : { width: zuB - 4 + 'px', right: 'auto', opacity: da }); };
  const verbirg = (i, zu) => Object.assign(L[i].style, { position: zu ? 'absolute' : '', visibility: zu ? 'hidden' : '', opacity: zu ? '0' : '' });

  /* Kalender: Übergang von einem Tag zum anderen. Das Blatt behält dabei seine Breite, damit der Text nicht umbricht. */
  const zeichne = (von, nach, f) => {
    const ruht = von === nach || f >= 1, e = easeInOut(f), i = f < .5 ? von : nach;
    T.forEach((t, j) => {
      const anteil = ruht ? +(j === nach) : j === nach ? e : j === von ? 1 - e : 0, s = L[j].style;
      t.style.flex = ruht ? '' : `0 0 ${(zuB + (offB - zuB) * anteil).toFixed(1)}px`;
      const da = ruht ? anteil : j === nach ? clamp((f - .35) / .65, 0, 1) : j === von ? 1 - clamp(f / .45, 0, 1) : 0;
      s.width = ruht ? '' : offB + 'px'; s.opacity = da === 1 ? '' : da; s.visibility = da > 0 ? '' : 'hidden'; s.position = da > 0 ? '' : 'absolute';
      block(j, ruht ? null : clamp(1 - da * 2.5, 0, 1));
      stand(j, j === i);
    });
    akt = i;
  };
  const F = schrittfolge({ zeichne, dauer: 520, halt: 140 });

  const lage = () => {
    wartet = false;
    if (!steht) return;
    const r = el.getBoundingClientRect(), weg = r.height - B.offsetHeight;
    let px = -r.top;
    if (!hinauf && r.bottom > 0) {
      const darf = gebremst(px, weg, n, F);
      if (darf < px - .5) { const y = Math.round(scrollY - (px - darf)); letzte = y; document.documentElement.dataset.bremse = 'an'; scrollTo({ top: y, behavior: 'instant' }); px = darf; clearTimeout(geloest); geloest = setTimeout(() => { delete document.documentElement.dataset.bremse; }, 180); }
    }
    const i = schrittBei(clamp(px, 0, weg), weg, n, F.ziel());
    if (r.bottom < 0 || r.top > innerHeight) { if (F.ziel() !== i || F.stand() !== i) F.ruhe(i); } else F.bis(i);
  };

  const messen = () => {
    const liste = klein.matches;
    el.style.height = R.style.minHeight = '';
    T.forEach(t => { t.style.flex = ''; }); L.forEach((b, i) => { b.style.width = ''; block(i, null); });
    R.classList.remove('is-untereinander'); if (U) U.classList.remove('is-untereinander');
    if (liste) { steht = false; T.forEach((_, i) => { stand(i, offen.has(i)); verbirg(i, false); L[i].style.display = offen.has(i) ? '' : 'none'; }); return; }
    L.forEach(b => { b.style.display = ''; });
    T.forEach((_, i) => { stand(i, i === akt); verbirg(i, i !== akt); });
    offB = T[akt].offsetWidth; zuB = T[akt ? 0 : 1].offsetWidth;
    /* Das höchste Blatt bestimmt die Höhe, damit beim Wechsel nichts springt */
    let h = 0;
    L.forEach(b => { b.style.width = offB + 'px'; b.style.height = 'auto'; b.style.alignSelf = 'flex-start'; h = Math.max(h, b.offsetHeight); b.style.width = b.style.height = b.style.alignSelf = ''; });
    h += K[akt].offsetHeight;
    if (h > R.offsetHeight) R.style.minHeight = h + 'px';
    steht = B.scrollHeight <= innerHeight + 1;
    if (steht) el.style.height = innerHeight + n * weg1 + 'px';
    F.ruhe(akt); lage();
  };
  const platz = buehnePlatz(B, () => steht);
  const zu = i => {
    if (klein.matches) { if (offen.has(i)) offen.delete(i); else offen.add(i); const an = offen.has(i); stand(i, an); L[i].style.display = an ? '' : 'none'; if (an) L[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease' }); return; }
    if (!steht) { F.springen(i); return; }
    const r = el.getBoundingClientRect(), weg = r.height - B.offsetHeight, fest = r.top <= 1 && r.top >= -weg - 1;
    if (fest) F.springen(i);
    scrollTo({ top: scrollY + r.top + mitteVon(i, weg, n), behavior: fest ? 'instant' : 'smooth' });
  };
  T.forEach((t, i) => t.addEventListener('click', e => { if (e.target.closest('a')) return; if (klein.matches ? K[i].contains(e.target) : !t.classList.contains('is-aufgeschlagen')) zu(i); }));
  K.forEach((k, i) => k.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zu(i); }
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d && K[i + d]) { e.preventDefault(); K[i + d].focus({ preventScroll: true }); if (!klein.matches) zu(i + d); }
  }));
  addEventListener('scroll', () => { const y = scrollY; if (y !== letzte) hinauf = y < letzte; letzte = y; if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  /* Auf dem Handy ändert sich die Fensterhöhe beim Scrollen mit der Adressleiste; dann nicht neu messen. */
  addEventListener('resize', () => { if (innerWidth !== breite || (!klein.matches && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); platz(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { messen(); platz(); });
  breite = innerWidth; hoch = innerHeight;
  messen(); platz();
}

export function agenda(el) {
  const A = [...el.querySelectorAll('[data-agenda="block"]')];
  if (reduziert() || !A.length || A[0].getBoundingClientRect().top < innerHeight * .85) return;
  /* Der Block wächst von links auf seine Länge, der Text darin steht still und bleibt lesbar gross */
  A.forEach(a => { a.style.clipPath = 'inset(0 100% 0 0)'; });
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    A.forEach((a, i) => { a.style.transition = `clip-path .7s cubic-bezier(.3,.8,.3,1) ${i * 500}ms`; a.style.clipPath = 'inset(0 0 0 0)'; a.addEventListener('transitionend', () => { a.style.clipPath = a.style.transition = ''; }, { once: true }); });
  }, { rootMargin: '0px 0px -20% 0px' });
  io.observe(A[0].parentElement);
}
