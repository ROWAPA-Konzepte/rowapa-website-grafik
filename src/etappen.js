/* Etappen (ab 1.92.0): Ein Abschnitt bleibt stehen, beim Scrollen öffnet sich ein Eintrag nach dem anderen. Der Weg bis zum Wechsel ist kurz
   (Entscheide 582 und 586). Zuerst auf «Über uns» (Unsere Geschichte) und «Performance-Dialog» (Vier Fragen).
   data-grafik="etappen-klapp"   Eintrag klappt unter seiner Zeile auf (Geschichte)
   data-grafik="etappen-wechsel" Begriffe links, die Texte wechseln rechts an derselben Stelle (Vier Fragen); auf dem Handy klappt es wie oben
   Am hohen Rahmen das Attribut, darin [data-etappe="buehne"] (position: sticky). Die Höhe des Rahmens in Webflow bestimmt den Weg.
   [data-etappe="kopf"]   Zeile oder Begriff, Klick und Eingabetaste springen dorthin
   [data-etappe="text"]   der Text dazu, gleiche Reihenfolge
   [data-etappe="mit"]    weitere Elemente im selben Listeneintrag, die mitwechseln (Punkt, Jahr)
   [data-etappe="linie"]  füllt sich nach unten
   Aktive Elemente erhalten die Klasse is-aktiv. Im Designer sind alle Texte offen und lassen sich dort bearbeiten; das Schliessen macht
   erst dieses Skript. Auf dem Handy und wenn der Inhalt höher ist als der Bildschirm, bleibt nichts stehen: Dann öffnet ein Tippen. */
import { reduziert, clamp } from './util.js';

export function etappen(el, art) {
  const alle = n => [...el.querySelectorAll(`[data-etappe="${n}"]`)];
  const B = alle('buehne')[0], K = alle('kopf'), T = alle('text'), L = alle('linie')[0], n = K.length;
  if (!B || !n || T.length !== n) return;
  const ruhig = reduziert(), weich = t => (ruhig ? 'none' : t), kurve = 'cubic-bezier(.3,.8,.3,1)';
  const M = K.map(k => { const e = k.closest('li'); return e ? [...e.querySelectorAll('[data-etappe="mit"]')] : []; });
  let akt = -1, steht = true, klapp = true, hoehe = 0, wartet = false, breite = innerWidth, hoch = innerHeight;
  K.forEach((k, i) => {
    if (!T[i].id) T[i].id = `etappe-${Math.random().toString(36).slice(2, 7)}-${i + 1}`;
    k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); k.setAttribute('aria-controls', T[i].id); k.style.cursor = 'pointer';
  });
  if (L) { L.style.transformOrigin = '50% 0'; L.style.transition = weich(`transform .45s ${kurve}`); }
  const zeig = i => {
    if (i === akt) return;
    akt = i;
    K.forEach((k, j) => {
      const an = j === i, s = T[j].style;
      [k, T[j], ...M[j]].forEach(x => x.classList.toggle('is-aktiv', an));
      k.setAttribute('aria-expanded', an);
      s.opacity = an ? '1' : '0'; s.visibility = an ? 'visible' : 'hidden';
      if (klapp) s.height = an ? (steht ? hoehe : T[j].scrollHeight) + 'px' : '0px';
      else s.transform = an ? 'none' : `translateY(${j > i ? 1 : -1}rem)`;
    });
    if (L) L.style.transform = `scaleY(${(i + 1) / n})`;
  };
  const lage = () => {
    wartet = false;
    if (!steht) return;
    const r = el.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - B.offsetHeight), 0, 1);
    zeig(Math.min(n - 1, Math.floor(p * n)));
  };
  /* Aufbau und Masse. Beim Aufklappen erhalten alle offenen Texte dieselbe Höhe, damit die Zeilen darunter an ihrem Platz bleiben.
     Passt der Inhalt nicht in den Bildschirm, bleibt nichts stehen. */
  const messen = () => {
    const handy = matchMedia('(max-width: 767px)').matches, vorher = Math.max(akt, 0);
    klapp = handy || art === 'etappen-klapp';
    el.style.height = B.style.position = B.style.height = '';
    T.forEach((t, i) => {
      Object.assign(t.style, { transition: 'none', transform: '', height: '', overflow: klapp ? 'hidden' : '', gridArea: klapp ? '' : `1 / 2 / ${n + 1} / 3` });
      K[i].style.gridArea = klapp ? '' : `${i + 1} / 1 / ${i + 2} / 2`;
    });
    if (klapp) { hoehe = Math.max(...T.map(t => t.offsetHeight)); T.forEach((t, i) => { t.style.height = i === vorher ? hoehe + 'px' : '0px'; }); }
    steht = !handy && [...B.children].reduce((s, c) => s + c.offsetHeight, 0) <= innerHeight + 1;
    if (!steht) { el.style.height = B.style.height = 'auto'; B.style.position = 'relative'; }
    akt = -1; zeig(vorher); lage();
    void B.offsetHeight;
    T.forEach(t => { t.style.transition = weich(klapp ? `height .45s ${kurve}, opacity .3s ease, visibility .45s` : `opacity .35s ease, transform .45s ${kurve}, visibility .35s`); });
  };
  const zu = i => {
    if (!steht) { zeig(i); return; }
    const r = el.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - B.offsetHeight) * (i + .5) / n, behavior: ruhig ? 'auto' : 'smooth' });
  };
  K.forEach((k, i) => {
    k.addEventListener('click', () => zu(i));
    k.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zu(i); }
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d && K[i + d]) { e.preventDefault(); K[i + d].focus({ preventScroll: true }); zu(i + d); }
    });
  });
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  /* Auf dem Handy ändert sich die Fensterhöhe beim Scrollen mit der Adressleiste; dann nicht neu messen. */
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 767 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(messen);
  messen();
}
