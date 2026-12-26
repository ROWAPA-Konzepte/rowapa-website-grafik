/* Selbst ausprobieren (ab 1.68.0), zuerst auf «Anker»: Lücke, Empfehlung, Plan.
   data-grafik="probieren" am Raster. Darin je Schritt eine [data-probe="karte"]:
   - [data-probe="weiter"]   Knopf, öffnet den nächsten Schritt
   - [data-probe="wahl"]     Massnahme zum An- und Abwählen (Reihenfolge = Nummer 1, 2, 3 …)
   - [data-probe="sicht"]    Umschalter mit data-wer (z. B. fk = Führungskraft, ma = Mitarbeiterin)
   - [data-probe="eintrag"]  Zeile im Plan mit data-nr (Massnahme) und data-wer (Sicht)
   - [data-probe="leer"] und [data-probe="fertig"]  Hinweis vor und nach dem Eintragen
   Ohne Skript sind alle Schritte und Einträge sichtbar. */
import { reduziert } from './util.js';

export function probieren(el) {
  const alle = n => [...el.querySelectorAll('[data-probe="' + n + '"]')];
  const K = alle('karte'), M = alle('weiter'), X = alle('wahl'), R = alle('sicht'), E = alle('eintrag'), leer = alle('leer')[0], fertig = alle('fertig')[0];
  if (K.length < 3 || !X.length || !E.length) return;
  const weich = !reduziert(), an = new Set([1]);
  let stufe = 0, wer = R.length ? R[0].dataset.wer : E[0].dataset.wer;
  const knopf = (a, f) => {
    a.setAttribute('role', a.getAttribute('role') || 'button');
    a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); /* sonst springt Webflow zum Anker */ if (a.getAttribute('aria-disabled') !== 'true') f(); });
    a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  };
  const liste = E[0].parentElement; liste.setAttribute('aria-live', 'polite');
  const zeige = () => {
    K.forEach((k, i) => { k.inert = i > stufe; k.style.transition = weich ? 'opacity .5s' : ''; k.style.opacity = i > stufe ? .45 : 1; });
    M.forEach((m, i) => { m.style.display = i < stufe ? 'none' : ''; });
    X.forEach((x, i) => {
      const ja = an.has(i + 1), k = x.firstElementChild;
      x.setAttribute('aria-checked', ja); x.style.borderColor = ja ? '#486EA3' : ''; x.style.backgroundColor = ja ? 'rgba(160,196,223,.2)' : '';
      k.style.backgroundColor = ja ? '#486EA3' : 'transparent'; k.style.color = ja ? '' : 'transparent';
    });
    if (M[1]) { M[1].setAttribute('aria-disabled', !an.size); M[1].style.opacity = an.size ? '' : .5; }
    R.forEach(r => { const ja = r.dataset.wer === wer; r.setAttribute('aria-pressed', ja); r.style.borderBottomColor = ja && stufe > 1 ? '#AA1351' : 'transparent'; });
    let n = 0;
    E.forEach(e => {
      const ja = stufe > 1 && e.dataset.wer === wer && an.has(+e.dataset.nr), neu = ja && e.style.display === 'none';
      e.style.display = ja ? '' : 'none';
      if (ja) n++;
      if (neu && weich && e.animate) e.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: (n - 1) * 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
    if (leer) leer.style.display = n ? 'none' : 'block';
    if (fertig) fertig.style.display = n ? '' : 'none';
  };
  M.forEach((m, i) => knopf(m, () => {
    stufe = Math.max(stufe, i + 1); zeige();
    const k = K[i + 1]; if (!k) return;
    const h = k.querySelector('h3'); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); }
    if (innerWidth < 992) k.scrollIntoView({ behavior: weich ? 'smooth' : 'auto', block: 'start' });
  }));
  if (innerWidth < 992) K.forEach(k => { k.style.scrollMarginTop = '88px'; });
  X.forEach((x, i) => { x.setAttribute('role', 'checkbox'); knopf(x, () => { an.has(i + 1) ? an.delete(i + 1) : an.add(i + 1); zeige(); }); });
  R.forEach(r => knopf(r, () => { wer = r.dataset.wer; zeige(); }));
  zeige();
}
