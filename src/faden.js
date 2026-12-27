/* Der Faden (ab 1.69.0), zuerst auf «Anker»: data-grafik="faden" am Raster mit den Stellen.
   Jede Stelle hat ein Bildfeld [data-faden="bild"]. Zuerst läuft ein ganzer Faden durch alle Stellen. Beim Scrollen reisst er
   an jeder Stelle nacheinander und löst sich dort in Punkte auf. Rückwärts schliesst er sich wieder.
   Ohne Skript steht je Stelle eine unterbrochene Linie (Hintergrund im Bildfeld), bei «Bewegung reduzieren» der gerissene Faden. */
import { reduziert, clamp, lerp, easeOut, takt, sichtbar } from './util.js';

const HOCH = 112, MITTE = 40, KREIS = Math.PI * 2;

export function faden(el) {
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
  const F = [...el.querySelectorAll('[data-faden="bild"]')].map(b => {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'absolute', top: 0, height: HOCH + 'px', maxWidth: 'none', pointerEvents: 'none' });
    b.style.position = 'relative'; b.style.backgroundImage = 'none'; b.appendChild(c);
    const P = Array.from({ length: 54 }, () => ({ x: r() * 2 - 1, dx: (r() - .5) * 46, dy: r() * 62 - 14, g: 1.3 + r() * 2, plum: r() < .75, a: .55 + r() * .45 }));
    return { b, c, x: c.getContext('2d'), P, p: -1, z: 0 };
  });
  if (!F.length) return;
  const legen = () => {
    const s = Math.min(devicePixelRatio || 1, 2), W = document.documentElement.clientWidth, R = F.map(f => f.b.getBoundingClientRect());
    F.forEach((f, i) => {
      const q = R[i], vor = R[i - 1], nach = R[i + 1];
      f.erste = !vor || Math.abs(vor.top - q.top) > 4;
      const li = f.erste ? q.left : 0, re = nach && Math.abs(nach.top - q.top) < 4 ? nach.left - q.right : W - q.right;
      f.w = q.width + li + re; f.links = q.left - li; f.riss = li + q.width * .56; f.spalt = Math.min(64, q.width * .19); f.p = -1;
      f.reihe = f.erste ? 0 : F[i - 1].reihe + 1;
      f.c.style.left = -li + 'px'; f.c.style.width = f.w + 'px';
      f.c.width = f.w * s; f.c.height = HOCH * s; f.x.setTransform(s, 0, 0, s, 0, 0);
    });
  };
  const male = (f, p) => {
    if (Math.abs(p - f.p) < .001) return;
    f.p = p;
    const x = f.x, y = v => MITTE + Math.sin((v + f.links) / 118) * 7, offen = easeOut(p) * f.spalt;
    x.clearRect(0, 0, f.w, HOCH);
    x.strokeStyle = '#1D3149'; x.lineCap = 'round'; x.lineJoin = 'round';
    [-1, 1].forEach(seite => [-1, 0, 1].forEach(k => {
      if (k && p < .02) return;
      const ende = f.riss + seite * offen, von = k ? ende + seite * 56 : seite < 0 ? 0 : f.w;
      x.lineWidth = k ? 1 : 2; x.globalAlpha = k ? .75 : 1; x.beginPath();
      const n = Math.max(2, Math.ceil(Math.abs(ende - von) / 4));
      for (let i = 0; i <= n; i++) {
        const v = lerp(von, ende, i / n), d = Math.abs(v - ende);
        const yy = y(v) + p * (9 * Math.exp(-d / 34) + k * 9 * Math.exp(-d / 15));
        if (i) x.lineTo(v, yy); else x.moveTo(v, yy);
      }
      x.stroke();
    }));
    f.P.forEach(e => {
      const d = clamp((p - .08 - Math.abs(e.x) * .4) / .52, 0, 1);
      if (!d) return;
      const u = easeOut(d), v = f.riss + e.x * f.spalt;
      x.globalAlpha = Math.min(1, d * 6) * lerp(1, e.a, d);
      x.fillStyle = e.plum ? '#AA1351' : '#486EA3';
      x.beginPath(); x.arc(v + e.dx * u, y(v) + e.dy * u, e.g, 0, KREIS); x.fill();
    });
    x.globalAlpha = 1;
  };
  legen();
  const ruhig = reduziert();
  let da = false, breite = innerWidth, erst = true;
  const lauf = () => {
    const h = innerHeight;
    F.forEach(f => {
      const z = ruhig ? 1 : clamp((h * .74 - f.b.getBoundingClientRect().top - f.reihe * h * .1) / (h * .26), 0, 1);
      f.z = erst ? z : lerp(f.z, z, .14); if (Math.abs(f.z - z) < .002) f.z = z;
      male(f, f.z);
    });
    erst = false;
    return da && !ruhig;
  };
  lauf();
  addEventListener('resize', () => { if (innerWidth !== breite) { breite = innerWidth; legen(); lauf(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { legen(); lauf(); });
  if (!ruhig) sichtbar(el, s => { const vor = da; da = s; if (s && !vor) takt(lauf); }, '80px');
}
