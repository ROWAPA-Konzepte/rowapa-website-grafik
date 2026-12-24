/* Wissenskugel (ab 1.62.0): Punkte sammeln sich zu den Lösungen und zur Wissensplattform in der Mitte.
   data-grafik="wissenskugel" am leeren Feld neben dem Text; data-namen="Kompass,Logbuch,Anker,Lotse" (genau vier).
   Ablauf mit dem Scrollen: verstreut (Wissen), gesammelt (Ordnen), verbunden (Verbinden). In derselben Section können drei
   Elemente mit data-phase="0|1|2" stehen; das gerade aktive leuchtet. Bei «Bewegung reduzieren» steht das fertige Bild. */
import { reduziert, clamp } from './util.js';

export function wissenskugel(el) {
  const ruhig = reduziert();
  const namen = (el.getAttribute('data-namen') || 'Kompass,Logbuch,Anker,Lotse').split(',').map(s => s.trim()).slice(0, 4);
  const c = document.createElement('canvas'), x = c.getContext('2d');
  if (!x) return;
  Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
  c.setAttribute('aria-hidden', 'true');
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(c);
  const sec = el.closest('section') || el, phasen = [...sec.querySelectorAll('[data-phase]')];
  const schrift = getComputedStyle(document.body).fontFamily;
  let W = 0, H = 0, d = 1, t = ruhig ? 1 : 0, ziel = t, laeuft = false, sichtbar = false;
  const zufall = Math.random;
  const P = Array.from({ length: innerWidth < 700 ? 520 : 1000 }, (_, i) => {
    const g = i % 5 < 2 ? 4 : i % 4;
    return { sx: zufall(), sy: zufall(), g, a: zufall() * Math.PI * 2, r: Math.sqrt(zufall()), lat: Math.asin(2 * zufall() - 1), ph: zufall() * 7, pl: zufall() < (g === 4 ? .22 : .18) };
  });
  const groesse = () => {
    const r = el.getBoundingClientRect();
    d = Math.min(devicePixelRatio || 1, 2);
    W = c.width = Math.round(r.width * d);
    H = c.height = Math.round(r.height * d);
    stand();
    if (!laeuft) zeichne(ruhig ? 0 : performance.now());
  };
  const zeichne = z => {
    if (!W || !H) return;
    x.clearRect(0, 0, W, H);
    t += (ziel - t) * (ruhig ? 1 : .07);
    const k = Math.min(W * .82, H * .92), mx = W / 2, my = H / 2, R = k * .34, rc = k * .07, rk = rc * 2.05;
    const f = clamp(k / d / 520, .78, 1), ordnen = clamp(t / .45, 0, 1), verb = clamp((t - .5) / .4, 0, 1);
    const zen = [0, 1, 2, 3].map(g => { const a = -Math.PI / 4 + g * Math.PI / 2; return [mx + Math.cos(a) * R * 1.25, my + Math.sin(a) * R]; });
    zen.push([mx, my]);
    if (verb > 0) {
      zen.slice(0, 4).forEach(([px, py], g) => {
        const dx = mx - px, dy = my - py, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
        const ax = px + ux * rc * 1.15, ay = py + uy * rc * 1.15, bx = mx - ux * rk * 1.08, by = my - uy * rk * 1.08;
        x.strokeStyle = `rgba(224,69,127,${.75 * verb})`; x.lineWidth = 1.5 * d;
        x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + (bx - ax) * verb, ay + (by - ay) * verb); x.stroke();
        if (ruhig) return;
        const q = (z / 1700 + g / 4) % 1;
        x.fillStyle = `rgba(214,64,126,${verb})`; x.beginPath(); x.arc(ax + (bx - ax) * q, ay + (by - ay) * q, 2.4 * d, 0, 7); x.fill();
      });
      x.strokeStyle = `rgba(214,64,126,${.55 * verb})`; x.lineWidth = 1.2 * d;
      x.beginPath(); x.arc(mx, my, rk * 1.08 * (1 + Math.sin(z / 900) * .015), 0, 7); x.stroke();
    }
    const e = ordnen * ordnen * (3 - 2 * ordnen);
    P.forEach(p => {
      const [zx, zy] = zen[p.g]; let tx, ty, hell = .9, gr = 1;
      if (p.g === 4) {
        const lon = p.a + z / 7000, cl = Math.cos(p.lat), tiefe = (cl * Math.cos(lon) + 1) / 2;
        tx = zx + cl * Math.sin(lon) * rk; ty = zy + Math.sin(p.lat) * rk * .96;
        hell = .28 + .62 * tiefe; gr = .7 + .6 * tiefe;
      } else {
        const w = p.a + z / 6000;
        tx = zx + Math.cos(w) * p.r * rc + Math.sin(z / 1000 + p.ph) * 4 * d;
        ty = zy + Math.sin(w) * p.r * rc + Math.cos(z / 1200 + p.ph) * 3 * d;
      }
      const sx = p.sx * W + Math.sin(z / 2000 + p.ph) * 6 * d, sy = p.sy * H + Math.cos(z / 2400 + p.ph) * 6 * d;
      const al = (.55 + .45 * e) * (p.g === 4 ? 1 - e + e * hell / .9 : 1), s = (p.pl ? 2.8 : 2.1) * d * (1 - e + e * gr);
      x.fillStyle = p.pl ? `rgba(224,69,127,${p.g === 4 ? Math.max(.35, al) : 1})` : `rgba(190,215,235,${al})`;
      x.fillRect(sx + (tx - sx) * e - s / 2, sy + (ty - sy) * e - s / 2, s, s);
    });
    if (ordnen > .6) {
      x.globalAlpha = Math.min(1, (ordnen - .6) / .4);
      x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = `700 ${16 * d * f}px ${schrift}`;
      zen.slice(0, 4).forEach(([px, py], g) => x.fillText(namen[g] || '', px, g === 0 || g === 3 ? py - rc - 12 * d : py + rc + 24 * d));
      const ly = my + rk * 1.08 + 24 * d * f;
      x.font = `700 ${17 * d * f}px ${schrift}`;
      const lw = x.measureText('Wissensplattform').width;
      x.fillStyle = 'rgba(29,49,73,.92)'; x.fillRect(mx - lw / 2 - 8 * d, ly - 17 * d * f, lw + 16 * d, 40 * d * f);
      x.fillStyle = '#fff'; x.fillText('Wissensplattform', mx, ly);
      x.fillStyle = '#D6407E'; x.font = `800 ${12 * d}px ${schrift}`; x.fillText('MIT KI', mx, ly + 17 * d);
      x.globalAlpha = 1;
    }
  };
  const stand = () => {
    const r = el.getBoundingClientRect();
    if (!ruhig) ziel = clamp((innerHeight * .85 - r.top) / (innerHeight * .7), 0, 1);
    const ph = ziel < .3 ? 0 : ziel < .55 ? 1 : 2;
    phasen.forEach(p => { p.style.color = +p.getAttribute('data-phase') === ph ? '#D6407E' : ''; });
  };
  const lauf = z => { if (!sichtbar) { laeuft = false; return; } zeichne(z); requestAnimationFrame(lauf); };
  addEventListener('scroll', stand, { passive: true });
  new ResizeObserver(groesse).observe(el);
  if (!ruhig) new IntersectionObserver(l => { sichtbar = l[0].isIntersecting; if (sichtbar && !laeuft) { laeuft = true; requestAnimationFrame(lauf); } }, { rootMargin: '100px' }).observe(el);
  groesse();
}
