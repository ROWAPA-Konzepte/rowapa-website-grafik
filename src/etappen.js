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
   erst dieses Skript. Auf dem Handy und wenn der Inhalt höher ist als der Bildschirm, bleibt nichts stehen. Ab 1.93.0 öffnet sich dort jeder
   Eintrag, sobald seine Zeile 60 % der Bildhöhe erreicht, und bleibt offen. So schliesst oben nichts, und die Seite springt nicht.
   Antippen öffnet und schliesst einen einzelnen Eintrag. Bei «Bewegung reduzieren» sind dort alle Einträge offen. */
import { reduziert, clamp } from './util.js';
import { kopfHoehe } from './kopfleiste.js';

export function etappen(el, art) {
  const alle = n => [...el.querySelectorAll(`[data-etappe="${n}"]`)];
  const B = alle('buehne')[0], K = alle('kopf'), T = alle('text'), L = alle('linie')[0], n = K.length;
  if (!B || !n || T.length !== n) return;
  const ruhig = reduziert(), weich = t => (ruhig ? 'none' : t), kurve = 'cubic-bezier(.3,.8,.3,1)';
  const M = K.map(k => { const e = k.closest('li'); return e ? [...e.querySelectorAll('[data-etappe="mit"]')] : []; });
  const offen = new Set(), zugetippt = new Set(); /* nur ohne stehende Bühne */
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
  /* Ohne stehende Bühne: Einträge öffnen nacheinander und bleiben offen. Gerechnet wird mit den Höhen nach der Bewegung,
     sonst öffnen alle Einträge auf einmal, weil die Zeilen darunter noch nicht nach unten gerückt sind. */
  const rest = j => (offen.has(j) ? T[j].scrollHeight : 0) - T[j].offsetHeight;
  const malen = () => {
    K.forEach((k, j) => {
      const an = offen.has(j), s = T[j].style;
      [k, T[j], ...M[j]].forEach(x => x.classList.toggle('is-aktiv', an));
      k.setAttribute('aria-expanded', an);
      s.opacity = an ? '1' : '0'; s.visibility = an ? 'visible' : 'hidden'; s.height = an ? T[j].scrollHeight + 'px' : '0px';
    });
    if (L && offen.size) {
      const l = Math.max(...offen), r = K[l].getBoundingClientRect(), o = el.getBoundingClientRect();
      const vor = K.reduce((s, _, j) => s + (j < l ? rest(j) : 0), 0), alles = K.reduce((s, _, j) => s + rest(j), 0);
      const ziel = r.bottom - o.top + vor + T[l].scrollHeight, ganz = o.height + alles;
      L.style.transform = `scaleY(${l === n - 1 ? 1 : clamp(ziel / Math.max(1, ganz), 0, 1)})`;
    }
  };
  const nacheinander = () => {
    let neu = false, plus = 0;
    K.forEach((k, j) => {
      const y = k.getBoundingClientRect().top + plus;
      if (!offen.has(j) && !zugetippt.has(j) && y > 0 && y < innerHeight * .6) { offen.add(j); neu = true; }
      plus += rest(j);
    });
    if (neu) malen();
  };
  const lage = () => {
    wartet = false;
    if (!steht) { if (klapp) nacheinander(); return; }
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
    akt = -1;
    if (!steht && klapp) { if (ruhig) K.forEach((_, j) => offen.add(j)); else offen.add(0); malen(); } else { offen.clear(); zugetippt.clear(); zeig(vorher); }
    lage();
    void B.offsetHeight;
    T.forEach(t => { t.style.transition = weich(klapp ? `height .45s ${kurve}, opacity .3s ease, visibility .45s` : `opacity .35s ease, transform .45s ${kurve}, visibility .35s`); });
  };
  /* Ab 1.94.0: Solange die Navigation sichtbar ist, rückt der stehende Inhalt nach unten, so weit unten Platz ist. */
  const C = B.firstElementChild, titel = C && C.querySelector('.section-head');
  const ausweichen = () => {
    if (!titel) return;
    const h = steht ? kopfHoehe() : 0, vor = parseFloat((C.style.translate || '0 0').split(' ')[1]) || 0;
    C.style.transition = 'none'; C.style.translate = 'none';
    const b = B.getBoundingClientRect(), oben = titel.getBoundingClientRect().top - b.top, unten = b.bottom - C.getBoundingClientRect().bottom;
    const y = h ? Math.max(0, Math.min(h + 16 - oben, unten - 8)) : 0;
    C.style.translate = `0 ${vor}px`; void C.offsetTop;
    C.style.transition = weich('translate .6s cubic-bezier(.33,1,.68,1)');
    C.style.translate = `0 ${y}px`;
  };
  document.addEventListener('rowapa:kopfleiste', ausweichen);
  const zu = i => {
    if (!steht && klapp) { if (offen.has(i)) { offen.delete(i); zugetippt.add(i); } else { offen.add(i); zugetippt.delete(i); } malen(); return; }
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
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 767 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); ausweichen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(messen);
  messen(); ausweichen();
}
