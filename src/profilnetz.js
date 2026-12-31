/* Profilnetz (Standortbestimmung): Das Netz bleibt stehen und füllt sich, während die Angebote daneben vorbeiziehen.
   data-grafik="profilnetz" am Raster. Darin:
   - [data-netz="teil"]   je Angebot ein Textblock, in dieser Reihenfolge
   - [data-netz="lage"]   Bilder, die genau übereinander liegen. data-netz-teil = Nummer des Blocks, zu dem sie gehören.
                          data-netz-art="rund" zeichnet einmal rundum, "mitte" wächst aus der Mitte.
   - [data-netz="knopf"] und [data-netz="satz"]   je Block einer, der aktive bekommt is-aktiv oder ist sichtbar
   - [data-netz="mehr"] im Block klappt auf dem Handy zu, [data-netz="zeichen"] (Plus) oder die ganze Kopfzeile [data-netz="kopf"] öffnet es
   Am Computer folgt das Netz dem Scrollen, vorwärts und rückwärts. Bis 991 px (das Netz steht über dem Text) füllt es sich einmal von selbst.
   Ohne Skript ist das Netz voll und alle Sätze stehen untereinander. Bei «Bewegung reduzieren» springt jede Lage ganz ins Bild. */
import { reduziert, clamp, easeInOut, sobaldNahe, takt } from './util.js';

export function profilnetz(el) {
  const teile = n => [...el.querySelectorAll(`[data-netz="${n}"]`)];
  const T = teile('teil'), K = teile('knopf'), S = teile('satz'), breit = matchMedia('(min-width: 992px)');
  const L = teile('lage').map(e => ({ e, i: (parseInt(e.dataset.netzTeil, 10) || 1) - 1, rund: e.dataset.netzArt === 'rund', war: -1 }));
  if (!T.length || !L.length) return;

  const lege = (l, p) => {
    p = clamp(p, 0, 1); if (Math.abs(p - l.war) < .002 && p !== 0 && p !== 1) return;
    l.war = p; const s = l.e.style;
    s.visibility = p > 0 ? '' : 'hidden';
    if (l.rund) { const m = p < 1 ? `conic-gradient(#000 ${(p * 360).toFixed(1)}deg, transparent ${(p * 360 + 4).toFixed(1)}deg)` : ''; s.webkitMaskImage = m; s.maskImage = m; }
    else s.clipPath = p < 1 ? `circle(${(p * 50).toFixed(1)}% at 50% 50%)` : '';
  };
  let an = -1;
  const waehle = i => {
    if (i === an) return; an = i;
    K.forEach((k, n) => { k.classList.toggle('is-aktiv', n === i); if (n === i) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
    S.forEach((s, n) => { s.style.gridArea = breit.matches ? '1 / 1' : ''; s.style.visibility = breit.matches && n !== i ? 'hidden' : ''; });
    if (breit.matches && !reduziert() && S[i]) S[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
  };

  /* Computer: Ein Angebot kommt von unten. Sein Teil des Netzes wächst, bis der Block in der Mitte steht. */
  const folge = () => {
    const h = innerHeight; let i = 0;
    const O = T.map(t => { const r = t.getBoundingClientRect(); return r.top + Math.max(0, r.height - h) / 2; });
    O.forEach((o, n) => { if (o < h * .5) i = n; });
    waehle(i);
    L.forEach(l => { const o = O[l.i]; lege(l, reduziert() ? (l.i <= i ? 1 : 0) : easeInOut(clamp((h * .8 - o) / (h * .62), 0, 1))); });
  };
  let geplant = false;
  const plan = () => { if (breit.matches && !geplant) { geplant = true; requestAnimationFrame(() => { geplant = false; folge(); }); } };

  /* Tablet und Handy: einmal der Reihe nach */
  const R = [...L].sort((a, b) => a.i - b.i);
  const voll = () => R.forEach(l => lege(l, 1));
  const spiele = () => { const t0 = performance.now(); takt(t => { const p = (t - t0) / 750; R.forEach((l, n) => lege(l, easeInOut(clamp(p - n, 0, 1)))); return !breit.matches && p < R.length; }); };
  const starte = () => {
    an = -1;
    if (breit.matches) { folge(); return; }
    waehle(0);
    const b = L[0].e.parentElement;
    if (reduziert() || b.getBoundingClientRect().top < innerHeight * .6) { voll(); return; }
    R.forEach(l => lege(l, 0)); sobaldNahe(b, spiele, '0px 0px -40% 0px');
  };
  /* Handy: Angebote klappen auf */
  const klein = matchMedia('(max-width: 767px)');
  const klapp = T.map(t => ({ kopf: t.querySelector('[data-netz="kopf"]'), mehr: t.querySelector('[data-netz="mehr"]'), z: t.querySelector('[data-netz="zeichen"]') })).filter(k => k.kopf && k.mehr && k.z);
  /* ab 2.9.2: Auf dem Handy steht in jedem Angebot ein kleines Netz in dem Stand, den es bringt. Oben ist das grosse Netz dann nicht mehr zu sehen. */
  const netz = L[0].e.parentElement;
  const klein2 = (k, n) => {
    const b = netz.cloneNode(true), eigene = [...b.querySelectorAll('[data-netz="lage"]')];
    b.setAttribute('aria-hidden', 'true'); Object.assign(b.style, { width: '8rem', height: '8rem', flex: 'none' });
    b.querySelectorAll('img').forEach(x => { x.alt = ''; });
    eigene.forEach(e => { const i = (parseInt(e.dataset.netzTeil, 10) || 1) - 1; e.removeAttribute('data-netz'); e.style.clipPath = e.style.maskImage = e.style.webkitMaskImage = ''; e.style.visibility = i <= n ? '' : 'hidden'; if (i === n) k.neu = e; });
    b.style.display = 'none'; k.mehr.prepend(b); k.bild = b;
  };
  klapp.forEach(k => klein2(k, T.findIndex(x => x.contains(k.kopf))));
  const zeigNeu = k => { if (k.neu && !reduziert()) k.neu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 150, easing: 'ease', fill: 'backwards' }); };
  const stelle = (k, auf) => { k.auf = auf; k.mehr.style.display = klein.matches && !auf ? 'none' : ''; k.bild.style.display = klein.matches ? '' : 'none'; if (klein.matches && auf) zeigNeu(k); k.z.textContent = auf ? '–' : '+'; k.z.setAttribute('aria-expanded', auf); };
  klapp.forEach(k => {
    k.kopf.addEventListener('click', () => { if (klein.matches) stelle(k, !k.auf); });
    k.z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stelle(k, !k.auf); } });
    stelle(k, false);
  });
  klein.addEventListener('change', () => klapp.forEach(k => stelle(k, k.auf)));
  /* Ein Link auf ein Angebot (#angebot-coaching) öffnet es */
  const oeffne = h => { const n = T.findIndex(t => h && '#' + t.id === h), k = n >= 0 && klapp.find(x => T[n].contains(x.kopf)); if (k) stelle(k, true); };
  addEventListener('hashchange', () => oeffne(location.hash)); oeffne(location.hash);

  addEventListener('scroll', plan, { passive: true }); addEventListener('resize', plan);
  breit.addEventListener('change', starte);
  starte();
}
