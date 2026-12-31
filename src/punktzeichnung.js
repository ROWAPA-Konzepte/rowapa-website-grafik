/* Punktzeichnung (ab 2.6.0): Eine Szene aus einzelnen Punkten entsteht Punkt für Punkt. Gegenstück zu den Linien (linien.js) für alle Seiten
   ausserhalb der Designwelt Female Empowerment. Das Bild in Webflow ist eine SVG-Datei mit data-art="punkte": je Farbe und Grösse ein Pfad aus
   Nullstrecken («M12 30h0»), runde Enden machen daraus Punkte. Ohne Skript steht das Bild einfach fertig da.
   Einbau wie bei den Linien: data-grafik="linien" am Bild, data-antrieb leer, "laden" oder "stand" (Selbstcheck). linien.js erkennt die Datei. */
import { clamp, easeOut } from './util.js';

/* Lage des Bildes im Element (object-fit: contain und object-position) */
function lage(img, vw, vh) {
  const bw = img.clientWidth, bh = img.clientHeight, s = Math.min(bw / vw, bh / vh), p = getComputedStyle(img).objectPosition.split(' ').map(v => (v.endsWith('%') ? parseFloat(v) / 100 : .5));
  return { bw, bh, s, x: (bw - vw * s) * p[0], y: (bh - vh * s) * (p[1] ?? .5) };
}

/* Der Rahmen wird zum Bezugspunkt. Hatte er vorher schon Abstände wie «top» (auf dem Computer sticky), dürfen sie ihn jetzt nicht verschieben (ab 2.6.2). */
export function verankere(el) { if (getComputedStyle(el).position === 'static') Object.assign(el.style, { position: 'relative', inset: 'auto' }); }

export function punktbild(bild, q, { rest = 0 } = {}) {
  const [, , vw, vh] = q.getAttribute('viewBox').split(/\s+/).map(Number), T = [], eltern = bild.parentElement;
  let z = 7; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647;   // immer dieselbe Reihenfolge
  q.querySelectorAll('path').forEach(p => {
    const farbe = p.getAttribute('stroke'), r = parseFloat(p.getAttribute('stroke-width')) / 2, muster = /M([\d.]+) ([\d.]+)h0/g, d = p.getAttribute('d'); let m;
    while ((m = muster.exec(d))) { const x = +m[1], y = +m[2]; T.push({ x, y, r, farbe, k: clamp((1 - y / vh) * .7 + (x / vw) * .2 + zufall() * .16, 0, 1), dx: (zufall() - .5) * 90, dy: 30 + zufall() * 70 }); }
  });
  if (!T.length) throw new Error('Punkte');
  /* gleichmässig verteilen: Jede Antwort bringt gleich viele Punkte */
  T.sort((a, b) => a.k - b.k); T.forEach((t, i) => { t.k = i / T.length; });
  const F = [...new Set(T.map(t => t.farbe))], W = .09;
  verankere(eltern);
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true'); Object.assign(cv.style, { position: 'absolute', pointerEvents: 'none' }); bild.after(cv);
  let L = null, stand = -1;
  const messen = () => {
    L = lage(bild, vw, vh); const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(L.bw * d); cv.height = Math.round(L.bh * d); c.setTransform(d, 0, 0, d, 0, 0);
    Object.assign(cv.style, { left: bild.offsetLeft + 'px', top: bild.offsetTop + 'px', width: L.bw + 'px', height: L.bh + 'px' });
  };
  const male = p => {
    c.clearRect(0, 0, L.bw, L.bh);
    const q0 = p * (1 + W), s = L.s;
    /* gesetzte Punkte je Farbe in einem Zug, danach die fliegenden einzeln */
    for (const f of F) {
      c.fillStyle = f; c.globalAlpha = 1; c.beginPath();
      for (const t of T) { if (t.k + W > q0) break; if (t.farbe !== f) continue; const X = L.x + t.x * s, Y = L.y + t.y * s, R = t.r * s; c.moveTo(X + R, Y); c.arc(X, Y, R, 0, 6.2832); }
      c.fill();
    }
    for (const t of T) {
      if (t.k + W <= q0) continue; if (t.k >= q0) break;
      const u = (q0 - t.k) / W, e = 1 - easeOut(u); c.globalAlpha = Math.min(1, u * 1.6); c.fillStyle = t.farbe; c.beginPath();
      c.arc(L.x + (t.x + t.dx * e) * s, L.y + (t.y + t.dy * e) * s, t.r * s, 0, 6.2832); c.fill();
    }
    c.globalAlpha = 1;
  };
  const setze = p => {
    p = clamp(p, 0, 1); if (Math.abs(p - stand) < .0004 && p !== 1 && p !== 0) return;
    if ((p === 1) !== (stand === 1) || stand < 0) { bild.style.transition = ''; bild.style.opacity = p === 1 ? '1' : String(rest); cv.style.display = p === 1 ? 'none' : ''; }
    stand = p; if (p < 1) male(p);
  };
  messen();
  if (window.ResizeObserver) { const o = new ResizeObserver(() => { if (!bild.clientWidth) return; messen(); if (stand >= 0 && stand < 1) male(stand); }); o.observe(bild); o.observe(bild.parentElement); }
  return { setze, stand: () => stand, svg: cv };
}
