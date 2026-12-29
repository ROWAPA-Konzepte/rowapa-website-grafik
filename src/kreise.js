/* Kreise (ab 1.88.0), auf «Performance-Dialog», Abschnitt «Vier Perspektiven»: data-grafik="kreise" am leeren Feld.
   data-felder = vier Namen, data-rahmen = vier Namen des äusseren Rings, data-mitte = Wort in der Mitte (Trennzeichen |).
   Die Schritte daneben tragen data-kreis="schritt": 1 bis 4 heben je einen Kreis hervor, 5 den Rahmen, 6 die Mitte.
   Die Schrift kommt aus den Attributen, alles ist gezeichnet (SVG), nichts liegt als Bild vor. */
import { reduziert } from './util.js';

const NS = 'http://www.w3.org/2000/svg';

export function kreise(el) {
  const teil = n => (el.getAttribute(n) || '').split('|').map(t => t.trim());
  const F = teil('data-felder'), R = teil('data-rahmen'), mitte = teil('data-mitte')[0];
  const sec = el.closest('section') || document, S = [...sec.querySelectorAll('[data-kreis="schritt"]')];
  const klein = matchMedia('(max-width: 767px)').matches, G = klein ? [34, 36, 33, 78] : [21, 30, 24, 66]; /* Schrift Rahmen, Felder, Mitte, Radius Mitte */
  const zeit = reduziert() ? '0s' : '.6s';
  const mach = (n, a, zu, t) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (t) e.textContent = t; zu.appendChild(e); return e; };
  const svg = mach('svg', { viewBox: '0 0 720 720', role: 'img', 'aria-label': `${F.join(', ')} überschneiden sich in der Mitte: ${mitte}. Aussen der Rahmen: ${R.join(', ')}.` }, el);
  svg.style.cssText = 'display:block;width:100%;height:100%;overflow:visible;font-family:inherit';
  const weich = (e, was) => { e.style.transition = was.map(w => `${w} ${zeit} ease`).join(','); return e; };
  /* Rahmen: Ring mit vier Unterbrüchen, darin die Namen auf der Kreislinie */
  const ring = 324, id = 'kr' + Math.random().toString(36).slice(2, 7), defs = mach('defs', {}, svg);
  mach('path', { id: id + 'o', d: `M ${360 - ring} 360 A ${ring} ${ring} 0 0 1 ${360 + ring} 360 A ${ring} ${ring} 0 0 1 ${360 - ring} 360` }, defs);
  mach('path', { id: id + 'u', d: `M ${360 - ring} 360 A ${ring} ${ring} 0 0 0 ${360 + ring} 360 A ${ring} ${ring} 0 0 0 ${360 - ring} 360` }, defs);
  const rahmen = weich(mach('g', { opacity: '.6' }, svg), ['opacity']), bogen = [], U = 2 * Math.PI * ring;
  const breite = R.map(t => 30 + t.length * G[0] * .53), W = [-90, 0, 90, 180];
  R.forEach((t, i) => {
    const a = W[i] + breite[i] / 2 / U * 360, b = W[(i + 1) % 4] + (i === 3 ? 360 : 0) - breite[(i + 1) % 4] / 2 / U * 360, e = b;
    const pt = w => [360 + ring * Math.cos(w * Math.PI / 180), 360 + ring * Math.sin(w * Math.PI / 180)], ende = e < a ? e + 360 : e;
    bogen.push(weich(mach('path', { d: `M ${pt(a)} A ${ring} ${ring} 0 0 1 ${pt(ende)}`, fill: 'none', stroke: '#A0C4DF', 'stroke-width': 2 }, rahmen), ['stroke', 'stroke-width']));
    const tx = mach('text', { fill: '#FFFFFF', 'font-size': G[0], 'font-weight': 600, 'text-anchor': 'middle', dy: G[0] / 3 }, rahmen);
    const weg = i === 2 ? 'u' : 'o', platz = i === 0 ? 25 : i === 1 ? 50 : i === 2 ? 25 : 0;
    if (i === 3) { tx.setAttribute('transform', `translate(${360 - ring} 360) rotate(-90)`); tx.textContent = t; }
    else if (i === 1) { tx.setAttribute('transform', `translate(${360 + ring} 360) rotate(90)`); tx.textContent = t; }
    else { const p = mach('textPath', { href: '#' + id + weg, startOffset: platz + '%' }, tx); p.textContent = t; }
  });
  /* vier Kreise, die sich in der Mitte überschneiden */
  const Z = [[270, 270], [450, 270], [450, 450], [270, 450]], K = F.map((t, i) => {
    const g = mach('g', {}, svg);
    const c = weich(mach('circle', { cx: Z[i][0], cy: Z[i][1], r: 150, fill: '#A0C4DF', 'fill-opacity': .08, stroke: '#A0C4DF', 'stroke-width': 1.5, 'stroke-opacity': .7 }, g), ['fill-opacity', 'stroke-opacity', 'stroke']);
    const x = Z[i][0] + (Z[i][0] < 360 ? -36 : 36), y = Z[i][1] + (Z[i][1] < 360 ? -36 : 36);
    const tx = weich(mach('text', { x, y: y + 9, fill: '#FFFFFF', 'font-size': G[1], 'font-weight': 600, 'text-anchor': 'middle' }, g, t), ['opacity']);
    return { c, tx };
  });
  const m = mach('g', {}, svg), mk = weich(mach('circle', { cx: 360, cy: 360, r: G[3], fill: '#1D3149', stroke: '#AA1351', 'stroke-width': 2 }, m), ['fill', 'r']);
  mach('text', { x: 360, y: 360 + G[2] / 3, fill: '#FFFFFF', 'font-size': G[2], 'font-weight': 600, 'text-anchor': 'middle' }, m, mitte);
  let akt = -2, wartet = false;
  const zeig = i => {
    if (i === akt) return;
    akt = i;
    const alle = i > 4;
    K.forEach((k, n) => {
      const an = n === i || alle;
      k.c.setAttribute('fill-opacity', an ? (alle ? .2 : .32) : .06); k.c.setAttribute('stroke-opacity', an ? 1 : .55); k.c.setAttribute('stroke', n === i ? '#FFFFFF' : '#A0C4DF');
      k.tx.style.opacity = an || i < 0 ? 1 : .6;
    });
    rahmen.setAttribute('opacity', i === 4 || alle ? 1 : .5);
    bogen.forEach(b => { b.setAttribute('stroke', i === 4 ? '#FFFFFF' : '#A0C4DF'); b.setAttribute('stroke-width', i === 4 ? 4 : 2); });
    mk.setAttribute('fill', alle ? '#AA1351' : '#1D3149'); mk.style.r = G[3] + (alle ? 12 : 0) + 'px';
  };
  const lage = () => {
    wartet = false;
    if (!S.length) return zeig(5);
    const handy = matchMedia('(max-width: 767px)').matches, linie = handy ? innerHeight * .68 : innerHeight * .5;
    let i = 0;
    S.forEach((s, k) => { if (s.getBoundingClientRect().top < linie) i = k; });
    zeig(i);
  };
  const an = () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } };
  addEventListener('scroll', an, { passive: true }); addEventListener('resize', an);
  lage();
}
