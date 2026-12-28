/* Rollen (ab 1.71.0), zuerst auf «Anker»: ein Profil, vier Ansichten. data-grafik="rollen" an der Liste.
   - [data-rollen="rolle"]  je Rolle ein Block mit [data-rollen="kopf"] (Name und Frage), [data-rollen="mehr"] (Text) und
                            [data-rollen="bild"] (Ansicht)
   - [data-rollen="marke"]  in jeder Ansicht dieselbe Person: Beim Wechsel gleitet sie von einer Ansicht zur nächsten
   - [data-rollen="pfeil"]  Zeichen «anklickbar» in jeder Frage; die gewählte Rolle trägt die Klasse is-an (ab 1.72.0)
   Am Computer stehen links die Fragen, rechts wechselt die Ansicht. Beim ersten Erscheinen läuft die Liste einmal durch und hält
   an, sobald jemand die Maus darüber bewegt, klickt oder mit der Tastatur hineingeht. Auf Tablet und Handy klappt die Ansicht unter
   der gewählten Rolle auf, ohne Durchlauf. Ohne Skript stehen alle Rollen mit ihrer Ansicht untereinander. */
import { reduziert, sichtbar } from './util.js';

const DAUER = 4500;
export function rollen(el) {
  const wahl = (e, n) => e.querySelector('[data-rollen="' + n + '"]');
  const R = [...el.querySelectorAll('[data-rollen="rolle"]')].map(e => ({ e, kopf: wahl(e, 'kopf'), mehr: wahl(e, 'mehr'), bild: wahl(e, 'bild'), marke: wahl(e, 'marke'), pfeil: wahl(e, 'pfeil') }));
  if (R.length < 2 || R.some(r => !r.kopf || !r.bild)) return;
  const ruhig = reduziert();
  let i = 0, breit = false, uhr = 0, frei = !ruhig;
  R.forEach((r, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', (r.kopf.firstElementChild || r.kopf).textContent.trim() + ': Ansicht zeigen');
    Object.assign(b.style, { position: 'absolute', left: '-12px', right: '-12px', top: '-12px', bottom: '-12px', margin: 0, padding: 0, border: 0, borderRadius: '4px', background: 'none', cursor: 'pointer' });
    b.addEventListener('focus', () => { b.style.outline = b.matches(':focus-visible') ? '2px solid #486EA3' : 'none'; });
    b.addEventListener('blur', () => { b.style.outline = 'none'; });
    b.addEventListener('click', () => {
      const y = r.kopf.getBoundingClientRect().top;
      halt(); zeige(k); halt();
      if (!breit) scrollBy({ top: r.kopf.getBoundingClientRect().top - y, behavior: 'instant' }); /* die gewählte Frage bleibt an ihrem Platz */
    });
    if (r.pfeil) {
      r.pfeil.style.transition = 'background-color .3s, color .3s, translate .3s';
      ['pointerenter', 'pointerleave'].forEach((n, z) => b.addEventListener(n, e => { if (e.pointerType === 'mouse') r.pfeil.style.translate = z ? '' : '6px 0'; }));
    }
    r.kopf.appendChild(b); r.b = b;
    r.strich = document.createElement('div');
    Object.assign(r.strich.style, { position: 'absolute', left: 0, height: '2px', width: '100%', background: '#AA1351', transformOrigin: '0 50%', transform: 'scaleX(0)' });
    r.kopf.appendChild(r.strich);
  });
  const halt = () => { frei = false; clearTimeout(uhr); R.forEach((r, k) => { r.strich.style.transition = 'transform .3s'; r.strich.style.transform = `scaleX(${k === i ? 1 : 0})`; }); };
  const stand = () => R.forEach((r, k) => {
    const an = k === i;
    r.b.setAttribute('aria-expanded', an);
    r.mehr.style.display = an ? '' : 'none';
    if (r.pfeil) r.pfeil.classList.toggle('is-an', an);
    r.bild.style.display = breit || an ? '' : 'none';
    r.bild.style.opacity = breit && !an ? 0 : 1; r.bild.style.visibility = breit && !an ? 'hidden' : '';
    r.strich.style.transform = `scaleX(${an && !frei ? 1 : 0})`;
  });
  function zeige(k) {
    if (k === i) return;
    const alt = R[i], neu = R[k], von = breit && !ruhig && alt.marke && neu.marke && alt.marke.getBoundingClientRect();
    i = k;
    if (!von) { stand(); return; }
    alt.bild.style.transition = neu.bild.style.transition = 'opacity .45s, visibility .45s';
    stand();
    /* dieselbe Person gleitet als Kopie von der alten zur neuen Stelle */
    const zu = neu.marke.getBoundingClientRect(), q = el.getBoundingClientRect(), vor = von.width > zu.width ? alt.marke : neu.marke, gross = vor.getBoundingClientRect(), c = vor.cloneNode(true);
    c.removeAttribute('data-rollen'); c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'absolute', margin: 0, zIndex: 5, left: 0, top: 0, width: gross.width + 'px', height: gross.height + 'px', transformOrigin: '0 0', visibility: 'visible', pointerEvents: 'none' });
    el.appendChild(c);
    alt.marke.style.visibility = neu.marke.style.visibility = 'hidden';
    const lage = p => `translate(${p.left - q.left}px,${p.top - q.top}px) scale(${p.width / gross.width})`;
    const a = c.animate([{ transform: lage(von) }, { transform: lage(zu) }], { duration: 800, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
    const fertig = () => { c.remove(); alt.marke.style.visibility = neu.marke.style.visibility = ''; };
    a.onfinish = a.oncancel = fertig;
  }
  const weiter = () => {
    clearTimeout(uhr);
    if (!frei || !breit) return;
    const s = R[i].strich; s.style.transition = 'none'; s.style.transform = 'scaleX(0)'; void s.offsetWidth;
    s.style.transition = `transform ${DAUER}ms linear`; s.style.transform = 'scaleX(1)';
    uhr = setTimeout(() => { if (i < R.length - 1) { zeige(i + 1); weiter(); } else { halt(); zeige(0); halt(); } }, DAUER);
  };
  const bauen = () => {
    breit = innerWidth >= 992;
    el.style.minHeight = el.style.border = '';
    R.forEach(r => { r.bild.style.cssText = r.e.style.width = ''; r.mehr.style.display = 'none'; r.strich.style.top = -parseFloat(getComputedStyle(r.e).paddingTop) - 1 + 'px'; });
    if (breit) {
      const w = el.offsetWidth, links = Math.round((w - 64) * (innerWidth >= 1280 ? 4 : 5) / 12); /* ab 1280 px mehr Platz für die Ansicht */
      el.style.border = '0';
      R.forEach(r => { r.e.style.width = links + 'px'; Object.assign(r.bild.style, { position: 'absolute', right: 0, top: 0, width: w - 64 - links + 'px', margin: 0, boxSizing: 'border-box' }); });
      const text = el.offsetHeight + Math.max(...R.map(r => { r.mehr.style.display = ''; const x = r.mehr.offsetHeight + 8; r.mehr.style.display = 'none'; return x; }));
      const h = Math.max(text, ...R.map(r => r.bild.offsetHeight));
      el.style.minHeight = h + 'px'; R.forEach(r => { r.bild.style.height = h + 'px'; });
    }
    stand();
  };
  bauen();
  let b0 = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== b0) { b0 = innerWidth; bauen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(bauen);
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && frei) halt(); });
  el.addEventListener('focusin', () => { if (frei) halt(); });
  sichtbar(el, s => { if (s) weiter(); else clearTimeout(uhr); }, '-35% 0px');
}
