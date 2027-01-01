/* Etappen (ab 1.92.0, neuer Antrieb ab 1.95.0): Ein Abschnitt bleibt stehen, beim Scrollen öffnet sich ein Eintrag nach dem anderen
   (Entscheide 582, 586 und 592). Auf «Über uns» (Unsere Geschichte) und «Performance-Dialog» (Vier Fragen).
   data-grafik="etappen-klapp"   Eintrag klappt unter seiner Zeile auf (Geschichte)
   data-grafik="etappen-wechsel" Begriffe links, die Texte wechseln rechts an derselben Stelle (Vier Fragen); auf dem Handy klappt es wie oben
   Am hohen Rahmen das Attribut, darin [data-etappe="buehne"] (position: sticky). Die Höhe des Rahmens in Webflow bestimmt den Weg:
   Alle Etappen sind gleich lang, die erste und die letzte haben etwas mehr Raum. Gut sind rund 110 px je Etappe (gut eine Raste am Mausrad; bis 2.17.3 waren es 200).
   [data-etappe="kopf"]   Zeile oder Begriff, Klick und Eingabetaste springen dorthin
   [data-etappe="text"]   der Text dazu, gleiche Reihenfolge
   [data-etappe="mit"]    weitere Elemente im selben Listeneintrag, die mitwechseln (Punkt, Jahr)
   [data-etappe="linie"]  füllt sich nach unten
   Ab 1.97.0 bremst der Abschnitt beim Weiterscrollen: ein Eintrag nach dem andern, jeder steht kurz, gleich mit welcher Maus (gebremst in schrittfolge.js).
   Ab 1.95.0 läuft jede Etappe ganz ab, keine wird übersprungen (schrittfolge.js). Beim Wechsel verschiebt sich nichts mehr: Die Höhen zweier
   Einträge ergeben zusammen immer gleich viel, und die Texte der Vier Fragen blenden nur noch. Der Inhalt steht fest; hat er unter der
   Navigation keinen Platz, bleibt sie ausgeblendet, solange die Bühne steht (html[data-buehne]).
   Aktive Elemente erhalten die Klasse is-aktiv. Im Designer sind alle Texte offen und lassen sich dort bearbeiten; das Schliessen macht
   erst dieses Skript. Auf dem Handy und wenn der Inhalt höher ist als der Bildschirm, bleibt nichts stehen. Ab 1.93.0 öffnet sich dort jeder
   Eintrag, sobald seine Zeile 60 % der Bildhöhe erreicht, und bleibt offen. So schliesst oben nichts, und die Seite springt nicht.
   Antippen öffnet und schliesst einen einzelnen Eintrag. Bei «Bewegung reduzieren» sind dort alle Einträge offen.
   Ab 2.17.1: data-handy="offen" am Rahmen öffnet auf dem Handy alle Einträge von Anfang an, die Höhe der Seite ändert sich beim Scrollen nicht. */
import { reduziert, clamp, easeInOut } from './util.js';
import { schrittfolge, schrittBei, mitteVon, gebremst } from './schrittfolge.js';
import { buehnePlatz } from './kopfleiste.js';

export function etappen(el, art) {
  const alle = n => [...el.querySelectorAll(`[data-etappe="${n}"]`)];
  const B = alle('buehne')[0], K = alle('kopf'), T = alle('text'), L = alle('linie')[0], n = K.length;
  if (!B || !n || T.length !== n) return;
  const ruhig = reduziert(), weich = t => (ruhig ? 'none' : t), kurve = 'cubic-bezier(.3,.8,.3,1)';
  const M = K.map(k => { const e = k.closest('li'); return e ? [...e.querySelectorAll('[data-etappe="mit"]')] : []; });
  const offen = new Set(), zugetippt = new Set(), selbst = new Map(); /* nur ohne stehende Bühne; selbst = wann ein Eintrag von allein aufging (ab 2.15.0) */
  let akt = -1, steht = true, klapp = true, hoehe = 0, wartet = false, breite = innerWidth, hoch = innerHeight, letzte = scrollY, hinauf = false, geloest = 0;
  K.forEach((k, i) => {
    if (!T[i].id) T[i].id = `etappe-${Math.random().toString(36).slice(2, 7)}-${i + 1}`;
    k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); k.setAttribute('aria-controls', T[i].id); k.style.cursor = 'pointer';
  });
  if (L) L.style.transformOrigin = '50% 0';
  const zeichne = (von, nach, f) => {
    const e = easeInOut(f), i = f < .5 ? von : nach, grund = steht ? hoehe : 0;
    T.forEach((t, j) => {
      const da = j === nach ? (von === nach ? 1 : clamp((f - .4) / .6, 0, 1)) : j === von ? 1 - clamp(f / .5, 0, 1) : 0, s = t.style;
      s.opacity = da; s.visibility = da > 0 ? 'visible' : 'hidden';
      if (klapp) s.height = (j === nach ? (von === nach ? 1 : e) : j === von ? 1 - e : 0) * (grund || t.scrollHeight) + 'px';
    });
    if (L) L.style.transform = `scaleY(${(von + (nach - von) * e + 1) / n})`;
    if (i === akt) return;
    akt = i;
    K.forEach((k, j) => {
      [k, T[j], ...M[j]].forEach(x => x.classList.toggle('is-aktiv', j === i));
      k.setAttribute('aria-expanded', j === i);
    });
  };
  /* ab 2.18.0 rascher (ROWAPA: «Ich werde zu lange hier festgehalten»): rund zwei Rasten am Mausrad je Etappe statt viereinhalb */
  const F = schrittfolge({ zeichne, dauer: 240, halt: 20 });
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
      if (!offen.has(j) && !zugetippt.has(j) && y > 0 && y < innerHeight * .6) { offen.add(j); selbst.set(j, performance.now()); neu = true; }
      plus += rest(j);
    });
    if (neu) malen();
  };
  const lage = () => {
    wartet = false;
    /* Beim Hochscrollen öffnet nichts von selbst, sonst springt die Seite unter dem Finger weg, z. B. nach einem Sprung aus dem Menü (ab 1.96.1) */
    if (!steht) { if (klapp && !hinauf) nacheinander(); return; }
    const r = el.getBoundingClientRect(), weg = r.height - B.offsetHeight;
    let px = -r.top;
    if (!hinauf && !ruhig && r.bottom > 0) {
      const darf = gebremst(px, weg, n, F, 20);
      if (darf < px - .5) { const y = Math.round(scrollY - (px - darf)); letzte = y; document.documentElement.dataset.bremse = 'an'; scrollTo({ top: y, behavior: 'instant' }); px = darf; clearTimeout(geloest); geloest = setTimeout(() => { delete document.documentElement.dataset.bremse; }, 180); }
    }
    const i = schrittBei(clamp(px, 0, weg), weg, n, F.ziel());
    if (r.bottom < 0 || r.top > innerHeight) { if (F.ziel() !== i || F.stand() !== i) F.ruhe(i); } else F.bis(i);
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
    /* ab 2.10.1: Sonst bleibt am ersten Eintrag die Höhe des längsten stehen (Leerraum auf dem Handy) */
    if (!steht && klapp) T.forEach(t => { t.style.height = '0px'; });
    akt = -1;
    if (!steht && klapp) { if (ruhig || el.getAttribute('data-handy') === 'offen') K.forEach((_, j) => offen.add(j)); else offen.add(0); malen(); } else { offen.clear(); zugetippt.clear(); F.ruhe(vorher); }
    lage();
    void B.offsetHeight;
    /* Mit stehender Bühne zeichnet die Schrittfolge jedes Bild selbst; nur auf dem Handy übernimmt der Browser das Aufklappen. */
    if (!steht && klapp) T.forEach(t => { t.style.transition = weich(`height .45s ${kurve}, opacity .3s ease, visibility .45s`); });
    if (L) L.style.transition = !steht && klapp ? weich(`transform .45s ${kurve}`) : 'none';
  };
  const platz = buehnePlatz(B, () => steht);
  const zu = i => {
    /* ab 2.15.0: Wer tippt, während der Eintrag gerade von selbst aufgeht, will ihn lesen: Er bleibt offen */
    if (!steht && klapp && offen.has(i) && performance.now() - (selbst.get(i) ?? -1e9) < 2500) { selbst.delete(i); return; }
    if (!steht && klapp) { if (offen.has(i)) { offen.delete(i); zugetippt.add(i); } else { offen.add(i); zugetippt.delete(i); } malen(); return; }
    if (!steht) { F.springen(i); return; }
    /* Die Bühne steht: Der Sprung im Scrollweg ist unsichtbar, gezeigt wird nur der eine Wechsel. */
    const r = el.getBoundingClientRect(), weg = r.height - B.offsetHeight, fest = r.top <= 1 && r.top >= -weg - 1;
    if (fest) F.springen(i);
    scrollTo({ top: scrollY + r.top + mitteVon(i, weg, n), behavior: ruhig || fest ? 'instant' : 'smooth' });
  };
  K.forEach((k, i) => {
    k.addEventListener('click', () => zu(i));
    k.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zu(i); }
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d && K[i + d]) { e.preventDefault(); K[i + d].focus({ preventScroll: true }); zu(i + d); }
    });
  });
  addEventListener('scroll', () => { const y = scrollY; if (y !== letzte) hinauf = y < letzte; letzte = y; if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  /* Auf dem Handy ändert sich die Fensterhöhe beim Scrollen mit der Adressleiste; dann nicht neu messen. */
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth > 767 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; messen(); platz(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { messen(); platz(); });
  /* ab 2.10.1: Ein anderes Modul hat etwas in die Texte gesetzt (Stuhlkreis) und bittet um neues Messen */
  el.addEventListener('etappen-neu', () => { messen(); platz(); });
  messen(); platz();
}
