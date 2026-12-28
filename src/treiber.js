/* Treiberbaum (ab 1.83.0), zuerst auf «Lotse»: data-grafik="treiber" an der Section, dazu data-ziel (Abschlüsse) und data-wochen.
   Rechnet vom Ziel zurück auf eine Woche: Kontakte × Quote Ersttermin × Quote Abschluss × Wochen.
   Aufbau wie der Kostenrechner (rechner.js): drei [data-rechner="regler"] mit data-name kontakte, termin, abschluss.
   [data-rechner="summe"]  erwartete Abschlüsse, [data-rechner="satz"] Abstand zum Ziel und was es dafür pro Woche braucht
   [data-rechner="bild"]   ein Punkt je Abschluss; leere Kreise fehlen bis zum Ziel, Punkte nach dem Ziel sind heller
   [data-rechner="woche"]  leeres Feld: Ersttermine und Abschlüsse pro Woche
   Reines Beispiel: nichts wird gespeichert oder gesendet. Ohne Skript stehen die Startwerte. */
import { clamp } from './util.js';

const NS = 'http://www.w3.org/2000/svg', eins = n => String(Math.round(n * 10) / 10);
const FORM = { termin: v => v + ' %', abschluss: v => v + ' %' };

export function treiber(sec) {
  const teil = (e, n) => e.querySelector('[data-rechner="' + n + '"]');
  const summe = teil(sec, 'summe'), satz = teil(sec, 'satz'), bild = teil(sec, 'bild'), woche = teil(sec, 'woche'), W = {};
  const R = [...sec.querySelectorAll('[data-rechner="regler"]')], ziel = +sec.getAttribute('data-ziel') || 24, wochen = +sec.getAttribute('data-wochen') || 12;
  if (!summe || !satz || R.length < 3) return;
  const melder = document.createElement('div');
  melder.setAttribute('role', 'status');
  Object.assign(melder.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' });
  summe.parentElement.appendChild(melder);
  let svg = null, uhr = 0;
  if (bild) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); Object.assign(svg.style, { display: 'block', width: '100%', height: '100%' }); bild.textContent = ''; bild.appendChild(svg); }
  const punkte = da => {
    const w = bild.clientWidth, h = bild.clientHeight, n = Math.max(ziel, da);
    if (!w || !h) return;
    let c = 40; while (c > 5 && Math.floor(w / c) * Math.floor(h / c) < n) c -= .5;
    const s = Math.floor(w / c);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    while (svg.childNodes.length > n) svg.lastChild.remove();
    while (svg.childNodes.length < n) svg.appendChild(document.createElementNS(NS, 'circle'));
    [...svg.childNodes].forEach((k, i) => {
      const z = { cx: (i % s + .5) * c, cy: (Math.floor(i / s) + .5) * c, r: c * .3, fill: i >= da ? 'none' : i < ziel ? '#A0C4DF' : '#FFFFFF', stroke: i < ziel ? '#A0C4DF' : '#FFFFFF', 'stroke-width': Math.max(1, c * .05) };
      for (const a in z) k.setAttribute(a, z[a]);
    });
  };
  const rechne = still => {
    const t = W.kontakte * W.termin / 100, a = t * W.abschluss / 100, n = Math.round(a * wochen), d = n - ziel, noetig = Math.ceil(ziel / (W.termin * W.abschluss / 1e4 * wochen));
    summe.textContent = n + (n === 1 ? ' Abschluss' : ' Abschlüsse');
    satz.textContent = d >= 0 ? `Auf Zielkurs${d ? ': ' + d + ' über dem Ziel' : ''}. Für ${ziel} Abschlüsse reichen bei diesen Quoten ${noetig} Kontakte pro Woche.`
      : `Es fehlen ${-d}. Bei diesen Quoten braucht es ${noetig} Kontakte pro Woche statt ${W.kontakte}.`;
    if (woche) woche.textContent = `Das sind ${eins(t)} Ersttermine und ${eins(a)} ${eins(a) === '1' ? 'Abschluss' : 'Abschlüsse'} pro Woche.`;
    if (svg) punkte(n);
    clearTimeout(uhr);
    if (!still) uhr = setTimeout(() => { melder.textContent = summe.textContent + '. ' + satz.textContent; }, 700);
  };
  R.forEach(e => {
    const g = n => parseFloat(e.getAttribute('data-' + n)), name = e.getAttribute('data-name'), form = FORM[name] || String;
    const wert = teil(e, 'wert'), schiene = teil(e, 'schiene'), strich = teil(e, 'strich'), knopf = teil(e, 'knopf'), min = g('min'), max = g('max'), i = document.createElement('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = g('schritt') || 1; i.value = clamp(g('wert'), min, max);
    i.setAttribute('aria-label', (teil(e, 'label') || e).textContent.trim());
    Object.assign(i.style, { position: 'absolute', left: '-12px', top: '50%', width: 'calc(100% + 24px)', height: '48px', margin: '-24px 0 0', padding: 0, opacity: 0, cursor: 'pointer', touchAction: 'pan-y' });
    schiene.style.position = 'relative'; schiene.appendChild(i);
    const setze = still => {
      const v = W[name] = +i.value, p = (v - min) / (max - min) * 100 + '%';
      wert.textContent = form(v); i.setAttribute('aria-valuetext', form(v));
      strich.style.width = p; knopf.style.left = p;
      if (W.kontakte && W.termin && W.abschluss) rechne(still);
    };
    i.addEventListener('input', () => setze());
    i.addEventListener('focus', () => { knopf.style.boxShadow = i.matches(':focus-visible') ? '0 0 0 4px #FFFFFF, 0 0 0 7px #1D3149' : ''; });
    i.addEventListener('blur', () => { knopf.style.boxShadow = ''; });
    setze(true);
  });
  let breite = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; rechne(true); } });
}
