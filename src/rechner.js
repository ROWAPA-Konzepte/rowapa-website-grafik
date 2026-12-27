/* Kostenrechner (ab 1.69.0), zuerst auf «Anker»: data-grafik="rechner" an der Section.
   [data-rechner="regler"]  mit data-name (einstellungen, abgaenge, kosten), data-min, data-max, data-schritt und data-wert (Startwert).
                            Darin [data-rechner="label"], [data-rechner="wert"], [data-rechner="schiene"] mit [data-rechner="strich"] und [data-rechner="knopf"].
                            Über der gezeichneten Schiene liegt ein echter Schieberegler des Browsers: Maus, Finger, Tastatur und Screenreader funktionieren.
   [data-rechner="summe"], [data-rechner="satz"]  Ergebnis
   [data-rechner="bild"]    ein Punkt je Einstellung, leere Kreise sind Abgänge
   [data-rechner="mitnahme"] (ab 1.70.0): verborgene Zeile mit {summe} im Text. Wer einen Regler bewegt, sieht sie im Abschluss über dem
                            Knopf ([data-rechner-ziel] oder .section_kontakt). Ohne Bewegung bleibt sie verborgen.
   Es wird nichts gespeichert und nichts gesendet. Ohne Skript steht das Beispiel mit den Startwerten. */
import { clamp } from './util.js';

const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’'), NS = 'http://www.w3.org/2000/svg';
const FORM = { einstellungen: zahl, abgaenge: v => v + ' %', kosten: v => 'CHF ' + zahl(v) };

export function rechner(sec) {
  const teil = (e, n) => e.querySelector('[data-rechner="' + n + '"]');
  const summe = teil(sec, 'summe'), satz = teil(sec, 'satz'), bild = teil(sec, 'bild'), W = {};
  const R = [...sec.querySelectorAll('[data-rechner="regler"]')];
  if (!summe || !satz || R.length < 3) return;
  const melder = document.createElement('div');
  melder.setAttribute('role', 'status');
  Object.assign(melder.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' });
  summe.parentElement.appendChild(melder);
  let svg = null, uhr = 0;
  const mit = document.querySelector('[data-rechner="mitnahme"]'), muster = mit ? mit.textContent : '';
  const mitnehmen = t => {
    if (!mit) return;
    if (!mit.dataset.da) {
      const ort = document.querySelector('[data-rechner-ziel], .section_kontakt'), knopf = ort && ort.querySelector('.button');
      if (!knopf) return;
      mit.dataset.da = '1'; mit.style.display = 'block';
      (knopf.closest('.contact_content > *') || knopf).before(mit);
    }
    mit.textContent = muster.replace('{summe}', t);
  };
  if (bild) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); Object.assign(svg.style, { display: 'block', width: '100%', height: '100%' }); bild.textContent = ''; bild.appendChild(svg); }
  const punkte = (n, weg) => {
    const w = bild.clientWidth, h = bild.clientHeight;
    if (!w || !h) return;
    let c = 52; while (c > 5 && Math.floor(w / c) * Math.floor(h / c) < n) c -= .5;
    const s = Math.floor(w / c);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    while (svg.childNodes.length > n) svg.lastChild.remove();
    while (svg.childNodes.length < n) svg.appendChild(document.createElementNS(NS, 'circle'));
    [...svg.childNodes].forEach((k, i) => {
      const leer = i >= n - weg, z = { cx: (i % s + .5) * c, cy: (Math.floor(i / s) + .5) * c, r: c * .3, fill: leer ? 'none' : '#A0C4DF', stroke: '#A0C4DF', 'stroke-width': Math.max(1, c * .05) };
      for (const a in z) k.setAttribute(a, z[a]);
    });
  };
  const rechne = still => {
    const n = Math.max(1, Math.round(W.einstellungen * W.abgaenge / 100)), t = 'CHF ' + zahl(n * W.kosten);
    summe.textContent = t;
    satz.textContent = `bei ${zahl(n)} ${n === 1 ? 'Abgang' : 'Abgängen'}. Schon ein Abgang weniger spart CHF ${zahl(W.kosten)}.`;
    if (svg) punkte(W.einstellungen, n);
    clearTimeout(uhr);
    if (!still) mitnehmen(t);
    if (!still) uhr = setTimeout(() => { melder.textContent = t + ' ' + satz.textContent; }, 700);
  };
  R.forEach(e => {
    const g = n => parseFloat(e.getAttribute('data-' + n)), name = e.getAttribute('data-name'), form = FORM[name] || zahl;
    const wert = teil(e, 'wert'), schiene = teil(e, 'schiene'), strich = teil(e, 'strich'), knopf = teil(e, 'knopf'), min = g('min'), max = g('max'), i = document.createElement('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = g('schritt') || 1; i.value = clamp(g('wert'), min, max);
    i.setAttribute('aria-label', (teil(e, 'label') || e).textContent.trim());
    Object.assign(i.style, { position: 'absolute', left: '-12px', top: '50%', width: 'calc(100% + 24px)', height: '48px', margin: '-24px 0 0', padding: 0, opacity: 0, cursor: 'pointer', touchAction: 'pan-y' });
    schiene.style.position = 'relative'; schiene.appendChild(i);
    const setze = still => {
      const v = W[name] = +i.value, p = (v - min) / (max - min) * 100 + '%';
      wert.textContent = form(v); i.setAttribute('aria-valuetext', form(v));
      strich.style.width = p; knopf.style.left = p;
      if (W.einstellungen && W.abgaenge && W.kosten) rechne(still);
    };
    i.addEventListener('input', () => setze());
    i.addEventListener('focus', () => { knopf.style.boxShadow = i.matches(':focus-visible') ? '0 0 0 4px #FFFFFF, 0 0 0 7px #1D3149' : ''; });
    i.addEventListener('blur', () => { knopf.style.boxShadow = ''; });
    setze(true);
  });
  let breite = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; rechne(true); } });
}
