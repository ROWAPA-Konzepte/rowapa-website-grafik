/* Blatt (ab 1.92.0), auf «Performance-Dialog», Abschnitt «Ihr Ergebnis»: data-grafik="blatt" um beide Spalten.
   Die Erklärungen [data-blatt="punkt"] schreiben nacheinander ihren Teil [data-blatt="teil"] auf das Blatt [data-blatt="blatt"]. [data-blatt="hand"] ist
   der Schlussbalken; er steht ab 1.93.0 von Anfang an. Läuft einmal, sobald das Blatt im Bild ist; ein Klick auf eine Erklärung zeigt ihren Teil sofort.
   Aktive Elemente erhalten die Klasse is-aktiv. Ohne Skript und bei «Bewegung reduzieren» steht alles fertig da.
   Ab 1.95.0 zweite Fassung data-grafik="blatt-marken": Das Blatt liegt von Anfang an fertig und lesbar da. Beim Scrollen streicht jede Erklärung ihre
   Stelle im Blatt an, eine nach der anderen; gleiche Zahlen [data-blatt="zahl"] an beiden Orten zeigen, was zusammengehört. Darüberfahren oder Klick
   auf eine Erklärung oder ihre Stelle hebt beide hervor. Ab 1.95.2 beginnt das Anstreichen früher; nach der letzten Stelle kommt das Blatt zur Ruhe:
   alle Zahlen gefüllt, keine Stelle hervorgehoben. */
import { reduziert, clamp, easeInOut } from './util.js';
import { schrittfolge } from './schrittfolge.js';

function marken(el, P, T, Z) {
  const n = Math.min(P.length, T.length), ruhig = reduziert();
  let hand = false, wartet = false;
  const fertig = n + 1; /* Stand 0 = noch nichts, 1 bis n = eine Stelle, n + 1 = alles gezeigt, nichts hervorgehoben */
  const zeichne = (von, nach, f) => {
    const e = easeInOut(f), st = f < .5 ? von : nach;
    T.forEach((t, k) => {
      const kommt = k === nach - 1, geht = k === von - 1 && von !== nach, s = t.style, da = kommt ? (von === nach ? 1 : e) : geht ? 1 - e : 0;
      s.transition = 'none'; s.backgroundColor = 'transparent';
      s.backgroundImage = da ? `linear-gradient(rgba(251,238,243,${geht ? da : 1}),rgba(251,238,243,${geht ? da : 1}))` : 'none';
      s.backgroundRepeat = 'no-repeat'; s.backgroundSize = `${kommt ? da * 100 : 100}% 100%`;
      s.borderLeftColor = `rgba(170,19,81,${da})`;
    });
    P.forEach((p, k) => { p.classList.toggle('is-aktiv', k === st - 1); p.setAttribute('aria-pressed', k === st - 1); });
    Z.forEach(z => z.el.classList.toggle('is-an', hand || ruhig || z.k < st));
  };
  const F = schrittfolge({ zeichne, dauer: 520, halt: 620 });
  const zeig = i => { hand = true; F.springen(i + 1); };
  P.forEach((p, i) => {
    p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.style.cursor = 'pointer';
    p.addEventListener('click', () => zeig(i));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zeig(i); } });
  });
  [P, T].forEach(L => L.forEach((x, i) => x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && (hand || (F.ziel() === fertig && !F.laeuft()))) zeig(i); })));
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && hand) F.springen(fertig); });
  F.ruhe(ruhig ? fertig : 0);
  if (ruhig) return;
  const lage = () => {
    wartet = false;
    if (hand) return;
    const r = el.getBoundingClientRect(), y = r.top / innerHeight, handy = innerWidth < 768;
    if (r.top > innerHeight) { F.ruhe(0); return; }
    /* Handy: Es zählt die Lage jeder Stelle im Blatt */
    const oben = t => t.getBoundingClientRect().top / innerHeight, da = handy ? T.filter(t => oben(t) < .72).length : 0;
    const q = handy ? (da === n && oben(T[n - 1]) < .5 ? fertig : da) : clamp(Math.floor((.78 - y) / .12), 0, fertig);
    if (q > F.ziel()) F.bis(q);
  };
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  lage();
}

export function blatt(el, art) {
  const alle = n => [...el.querySelectorAll(`[data-blatt="${n}"]`)];
  const P = alle('punkt'), T = alle('teil'), ruhig = reduziert(), n = Math.min(P.length, T.length);
  if (!n) return;
  if (art === 'blatt-marken') { marken(el, P, T, alle('zahl').map((z, i) => ({ el: z, k: i % n }))); return; }
  let uhr = [], steht = T.map(() => ruhig);
  const zeilen = t => [...t.querySelectorAll('p')];
  if (!ruhig) {
    T.forEach(t => { t.style.opacity = '.14'; t.style.transition = 'opacity .5s ease, background-color .4s, border-color .4s'; zeilen(t).forEach(z => { z.style.clipPath = 'inset(0 100% 0 0)'; }); });
  }
  const schreib = i => {
    if (steht[i]) return;
    steht[i] = true; T[i].style.opacity = '1';
    zeilen(T[i]).forEach((z, k) => { z.style.transition = `clip-path .8s ease ${k * .26}s`; z.style.clipPath = 'inset(0 0 0 0)'; });
  };
  const zeig = i => {
    P.forEach((p, k) => { p.classList.toggle('is-aktiv', k === i); p.setAttribute('aria-pressed', k === i); });
    T.forEach((t, k) => t.classList.toggle('is-aktiv', k === i));
    for (let k = 0; k <= Math.min(i, n - 1); k++) schreib(k);
  };
  P.forEach((p, i) => {
    p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('aria-pressed', 'false'); p.style.cursor = 'pointer';
    const f = () => { uhr.forEach(clearTimeout); for (let k = i + 1; k < n; k++) schreib(k); zeig(i); };
    p.addEventListener('click', f);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
  });
  if (ruhig) return;
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    uhr = [...Array(n)].map((_, i) => setTimeout(() => zeig(i), 300 + i * 1400));
    uhr.push(setTimeout(() => zeig(-1), 300 + n * 1400 + 600));
  }, { threshold: .4 });
  io.observe(alle('blatt')[0] || T[0].parentElement || el);
}
