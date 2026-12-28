/* Lösungswelt (ab 1.52.0): Bewegungen der Vorlage «Lösungswelten» (/digital/…), zuerst für Kompass.
   Start: data-grafik="loesungswelt" am main-Element der Vorlage. Alle Inhalte kommen aus dem CMS (Lösungswelt und
   Lösungs-Bausteine); das Skript liest nur die gerenderten Elemente (data-lw="…" und Klassen lw-…) und bewegt sie.
   Ohne Skript stehen alle Abschnitte ruhig und vollständig da. Bei «Bewegung reduzieren» entfallen Scroll-Abläufe,
   Auswahl und Drehen der Karten per Klick bleiben. */
import { kopfHoehe } from './kopfleiste.js';
import { reduziert, clamp } from './util.js';

const $ = (r, s) => r.querySelector(s);
const $$ = (r, s) => [...r.querySelectorAll(s)];
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const prog = el => { const r = el.getBoundingClientRect(); const h = r.height - innerHeight; return h > 0 ? clamp(-r.top / h, 0, 1) : (r.top < 0 ? 1 : 0); };
const zwei = n => String(n).padStart(2, '0');
const NS = 'http://www.w3.org/2000/svg';
const breit = () => innerWidth >= 992;
const PLUM = '#AA1351', PLUM_HELL = '#D6407E', SEA = '#A0C4DF';

export function loesungswelt(root) {
  const ruhig = reduziert();
  const laeufe = [];
  const groessen = [];
  const lauf = f => laeufe.push(f);
  const groesse = f => groessen.push(f);

  verben(root, ruhig);
  tablet(root, ruhig);
  film(document);
  const w = warum(root, ruhig); if (w) { lauf(w.scroll); groesse(w.groesse); }
  const l = leistung(root); if (l) { lauf(l.scroll); groesse(l.groesse); }
  const p = phasen(root, ruhig); if (p) { lauf(p.scroll); groesse(p.groesse); }
  const i = individuell(root, ruhig); if (i) lauf(i);
  const a = aufstellungen(root, ruhig); if (a) { lauf(a.scroll); groesse(a.groesse); }
  const s = systeme(root, ruhig); if (s) groesse(s);
  duo(root, ruhig);

  let wartet = false;
  const alles = () => { wartet = false; laeufe.forEach(f => { try { f(); } catch (e) { /* ein Abschnitt darf die anderen nicht stoppen */ } }); };
  const takt = () => { if (!wartet) { wartet = true; requestAnimationFrame(alles); } };
  const neu = () => { groessen.forEach(f => { try { f(); } catch (e) { /* */ } }); takt(); };
  addEventListener('scroll', takt, { passive: true });
  addEventListener('resize', neu);
  addEventListener('load', neu);
  neu();
}

/* Header: «führen · verbinden · verankern» als Marken, die nacheinander aufleuchten */
function verben(root, ruhig) {
  const el = $(root, '[data-lw="verben"]');
  if (!el || el.dataset.lwFertig) return;
  const teile = el.textContent.split('·').map(t => t.trim()).filter(Boolean);
  if (teile.length < 2) return;
  el.dataset.lwFertig = '1';
  el.textContent = '';
  Object.assign(el.style, { display: 'flex', flexWrap: 'wrap', gap: '.6rem' });
  el.setAttribute('aria-label', teile.join(', '));
  const sp = teile.map(t => {
    const s = doc(el).createElement('span');
    s.textContent = t;
    s.setAttribute('aria-hidden', 'true');
    Object.assign(s.style, { padding: '.55rem .9rem', borderRadius: '999px', boxShadow: 'inset 0 0 0 1px rgba(160,196,223,.26)', transition: 'all .6s ease' });
    el.appendChild(s);
    return s;
  });
  const an = i => sp.forEach((s, j) => {
    const ja = j === i;
    s.style.color = ja ? '#fff' : '';
    s.style.background = ja ? 'rgba(170,19,81,.25)' : 'transparent';
    s.style.boxShadow = ja ? 'inset 0 0 0 1px rgba(214,64,126,.7)' : 'inset 0 0 0 1px rgba(160,196,223,.26)';
  });
  an(0);
  if (ruhig) return;
  let k = 0;
  setInterval(() => { if (!doc(el).hidden) an(k = (k + 1) % sp.length); }, 1500);
}
const doc = el => el.ownerDocument || document;

/* Header-Tablet neigt sich leicht mit der Maus */
function tablet(root, ruhig) {
  const t = $(root, '[data-lw="tablet"]');
  const hero = t && t.closest('section');
  if (!t || !hero || ruhig || !matchMedia('(pointer:fine)').matches) return;
  hero.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    t.style.transform = `rotateX(${22 - y * 10}deg) rotateY(${-24 + x * 14}deg) rotateZ(8deg)`;
  });
}

/* Film-Modal: beim Schliessen den Film anhalten (Vimeo-Iframe neu laden) */
function film(d) {
  $$(d, '.lw-film-modal').forEach(m => {
    const stopp = () => $$(m, 'iframe').forEach(f => { const s = f.src; f.src = 'about:blank'; f.src = s; });
    if (m.tagName === 'DIALOG') m.addEventListener('close', stopp);
    $$(m, '.lw-film_schliessen').forEach(b => b.addEventListener('click', () => setTimeout(stopp, 50)));
    new MutationObserver(() => { const zu = m.tagName === 'DIALOG' ? !m.open : getComputedStyle(m).display === 'none'; if (zu) stopp(); })
      .observe(m, { attributes: true, attributeFilter: ['open', 'style', 'class'] });
  });
}

/* Warum: Foto blendet mit dem Scrollen ein, Karten drehen nacheinander auf «Mit …»; Antippen dreht von Hand */
function warum(root, ruhig) {
  const sec = $(root, '[data-lw="warum"]');
  if (!sec) return null;
  const teile = ['.lw-warum_stage', '.lw-warum_bild', '.lw-warum_foto', '.lw-warum_titel', '.lw-warum_karten'].map(s => $(sec, s)).filter(Boolean);
  const img = $(sec, '.lw-warum_img'), box = $(sec, '[data-lw="warum-box"]'), raster = $(sec, '.lw-warum_raster');
  const karten = $$(sec, '[data-lw="wkarte"]');
  const items = karten.map(k => k.parentElement);
  karten.forEach((k, j) => {
    $$(k, '[data-lw="nr"]').forEach(n => { n.textContent = zwei(j + 1); });
    const dreh = von => { k.dataset.hand = '1'; dreheKarte(k, !k.classList.contains('lw-um')); };
    k.addEventListener('click', dreh);
    k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dreh(); } });
  });
  const scrollt = !ruhig;
  if (scrollt) [sec, ...teile].forEach(e => e.classList.add('is-scroll'));
  let handy = null;
  const groesse = () => {
    const h = !breit() && scrollt;
    if (h === handy) return;
    handy = h;
    if (!raster) return;
    if (h) {
      const wkh = Math.max(258, ...karten.map(k => k.scrollHeight));
      Object.assign(raster.style, { display: 'block', position: 'relative', height: wkh + 'px' });
      items.forEach(it => Object.assign(it.style, { position: 'absolute', left: '0', right: '0', top: '0', height: wkh + 'px', willChange: 'transform' }));
    } else {
      ['display', 'position', 'height'].forEach(p => raster.style.removeProperty(p));
      items.forEach(it => ['position', 'left', 'right', 'top', 'height', 'transform', 'will-change'].forEach(p => it.style.removeProperty(p)));
    }
  };
  const scroll = () => {
    const H = innerHeight, r = sec.getBoundingClientRect();
    if (r.bottom < -H || r.top > 2 * H) return;
    const q = scrollt ? sm(H * 1.02, H * 0.1, r.top) : 1, t = scrollt ? sm(H * 0.5, H * 0.05, r.top) : 1;
    if (img) { img.style.opacity = q; img.style.filter = `blur(${((1 - q) * 10).toFixed(2)}px) saturate(${(0.3 + 0.65 * q).toFixed(3)}) brightness(${(0.6 + 0.38 * q).toFixed(3)})`; }
    if (box) { box.style.opacity = t; box.style.transform = `translateY(${((1 - t) * 24).toFixed(1)}px)`; }
    if (!scrollt) return;
    const pw = prog(sec);
    const WE = [[-1, 0.12], [0.3, 0.55], [0.62, 0.86]];
    karten.forEach((k, j) => {
      if (handy) {
        const [s, u] = WE[Math.min(j, WE.length - 1)];
        const e = s < 0 ? 1 : clamp((pw - s) / 0.14, 0, 1);
        items[j].style.transform = `translateY(${((1 - e) * 110).toFixed(2)}svh)`;
        if (!k.dataset.hand) dreheKarte(k, pw > u);
      } else if (!k.dataset.hand) dreheKarte(k, pw > 0.3 + j * 0.22);
    });
  };
  return { scroll, groesse };
}
function dreheKarte(k, um) {
  k.classList.toggle('lw-um', um);
  $$(k, '.lw-wkarte_seite').forEach(s => s.classList.toggle('is-um', um));
}

/* Was … leistet: Kompassrose aus den Kartenlabels, Nadel zeigt auf die vorderste Karte, Karten stapeln sich */
function leistung(root) {
  const sec = $(root, '[data-lw="leistung"]');
  const rose = sec && $(sec, '[data-lw="rose"]');
  const karten = sec ? $$(sec, '[data-lw="lkarte"]') : [];
  if (!sec || !karten.length) return null;
  const items = karten.map(k => k.parentElement);
  karten.forEach((k, i) => { const n = $(k, '[data-lw="nr"]'); if (n) n.textContent = zwei(i + 1); });
  const labels = karten.map(k => (($(k, '.lw-lkarte_label') || {}).textContent || '').trim());
  let nadel = null, lbls = [];
  let roseTexte = [];
  /* ab 1.80.0: data-bild="segel" zeigt statt der Kompassrose ein Segelboot. Mit jeder Karte steigt das Segel ein Stück. */
  const bahnen = [];
  const eigen = rose && { segel: segelBild, logbuch: logbuchBild, lotse: lotseBild }[rose.dataset.bild]; /* logbuch und lotse ab 1.83.0 */
  if (eigen) eigen(rose, karten.length, bahnen);
  else if (rose) { rose.innerHTML = roseSvg(labels); nadel = $(rose, '.lw-nadel'); lbls = $$(rose, '.lw-lbl'); roseTexte = $$(rose, 'text');
    /* ab 1.77.0: Landepunkte für die Karten von «Warum», die sich in Punkte auflösen (karten.js): Ring, Stern und Nadel der Rose */
    rose.kartenPunkte = () => {
      const m = rose.clientWidth / 600, K = [], P = (a, r) => K.push({ x: (300 + Math.cos(a) * r) * m, y: (300 + Math.sin(a) * r) * m, r: 5 * m });
      for (let i = 0; i < 180; i++) P(i * Math.PI / 90, 226 + (i % 3) * 12);
      for (let i = 0; i < 8; i++) for (let j = 2; j < 11; j++) P(i * Math.PI / 4, j * (i % 2 ? 9 : 15));
      for (let i = 0; i < 40; i++) P(-Math.PI / 2, 20 + (i % 20) * 9.5);
      return K;
    }; }
  let lA = -1, maxSeen = 0;
  /* ab 1.76.0: Steht der Abschnitt auf heller Fläche, sind die Begriffe um die Rose dunkel statt weiss */
  const g = (getComputedStyle(sec).backgroundColor.match(/[\d.]+/g) || []).map(Number), hell = g.length > 2 && g[3] !== 0 && g[0] * .3 + g[1] * .59 + g[2] * .11 > 150;
  const TON = hell ? [PLUM, '#1D3149', '#4A5A70'] : [PLUM_HELL, '#FFFFFF', 'rgba(160,196,223,.45)'];
  /* ab 1.60.0: Auf schmalen Breiten ist die Rose so klein, dass ihre Beschriftung unter 5 px faellt. Dort wird sie ausgeblendet;
     dieselben Begriffe stehen in den Karten darunter. */
  /* ab 1.78.0: Der Titel steht in derselben Spalte über der Rose und bleibt mit ihr stehen (.lw-leistung_spalte). Die Rose nimmt die Höhe,
     die auf dem Bildschirm übrig bleibt; ihre Begriffe behalten dabei die lesbare Grösse. Titel, Rose und Karten verlassen das Bild gemeinsam. */
  const spalte = $(sec, '.lw-leistung_spalte'), kopf = spalte && $(spalte, '.lw-kopf'), rechts = $(sec, '[data-lw="leistung-liste"]'), stapel = items[0].parentElement;
  let halt = null;
  if (spalte && rechts) { halt = doc(sec).createElement('div'); halt.setAttribute('aria-hidden', 'true'); halt.style.display = 'none'; stapel.appendChild(halt); }
  const groesse = () => {
    const b = breit(), oben = spalte ? Math.round(clamp(innerHeight * 0.12, 72, 110)) : 110;
    items.forEach((it, i) => { it.style.top = b ? `${oben + i * 20}px` : `calc(300px + ${i * 12}px)`; });
    if (spalte && rose) {
      spalte.style.top = b ? oben + 'px' : '';
      rose.style.width = b ? Math.round(clamp(innerHeight - oben - kopf.offsetHeight - (parseFloat(getComputedStyle(rose.parentElement).marginTop) || 0) - 24, 220, 520)) + 'px' : '';
      if (halt) {
        halt.style.display = b ? 'block' : 'none'; halt.style.height = b ? Math.round(innerHeight * 0.18) + 'px' : '';
        rechts.style.paddingBottom = b ? Math.max(0, spalte.offsetHeight - (items.length - 1) * 20 - items[items.length - 1].offsetHeight) + 'px' : '';
      }
    }
    if (rose) {
      const w = rose.getBoundingClientRect().width, m = w / 600;
      roseTexte.forEach(t => { const l = t.classList.contains('lw-lbl'); t.style.display = w < (l && spalte && b ? 200 : 340) ? 'none' : ''; if (l && m) t.setAttribute('font-size', Math.max(13, 11.5 / m).toFixed(1)); });
    }
  };
  const scroll = () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    let a = 0;
    items.forEach((it, i) => { const top = parseFloat(getComputedStyle(it).top) || 0; if (it.getBoundingClientRect().top <= top + 2) a = i; });
    karten.forEach((k, i) => k.classList.toggle('is-zurueck', i < a));
    if (a === lA) return;
    lA = a; maxSeen = Math.max(maxSeen, a);
    if (nadel) nadel.style.transform = `rotate(${a * 360 / karten.length}deg)`;
    bahnen.forEach((b, i) => { b.style.opacity = i <= a ? 1 : 0; b.style.transform = i <= a ? 'none' : 'translateY(14px)'; });
    lbls.forEach((l, i) => l.setAttribute('fill', TON[i === a ? 0 : (i <= maxSeen ? 1 : 2)]));
  };
  return { scroll, groesse };
}
/* Kernbild «Segel»: Boot auf dem Wasser, Grosssegel in so vielen Bahnen wie Karten, von unten nach oben gehisst. Ohne Skript-Bewegung
   («Bewegung reduzieren») steigt das Segel ohne Übergang. Die Karten von «Warum» sammeln sich zu Ring, Segel, Rumpf und Wellen. */
const SEGEL = { top: [312, 96], fuss: [312, 392], schot: [462, 392], vorn: [292, 124], bug: [162, 392] };
function segelBild(el, n, bahnen) {
  const { top, fuss, schot, vorn, bug } = SEGEL, ruhig = reduziert();
  const auf = (y, a, b) => a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
  const welle = (y, d, o) => `<path d="M${90 + d} ${y}q22 -11 44 0t44 0 44 0 44 0 44 0 44 0 44 0 44 0" fill="none" stroke="${SEA}" stroke-opacity="${o}" stroke-width="3" stroke-linecap="round"/>`;
  let g = `<svg viewBox="0 0 600 600" width="100%" height="100%" style="display:block;overflow:visible" role="img" aria-label="Segelboot, dessen Segel mit jeder Karte weiter steigt"><defs>
<radialGradient id="lw-sg-rand" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#4A6688"/><stop offset=".55" stop-color="#22395A"/><stop offset="1" stop-color="#1D3149"/></radialGradient>
<linearGradient id="lw-sg-luft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22395A"/><stop offset=".62" stop-color="#486EA3"/><stop offset="1" stop-color="#A0C4DF"/></linearGradient>
<linearGradient id="lw-sg-see" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E4A6C"/><stop offset="1" stop-color="#1D3149"/></linearGradient>
<linearGradient id="lw-sg-tuch" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DAE6F2"/></linearGradient>
<clipPath id="lw-sg-rund"><circle cx="300" cy="300" r="238"/></clipPath></defs>
<circle cx="300" cy="300" r="252" fill="url(#lw-sg-rand)" stroke="${SEA}" stroke-opacity=".55" stroke-width="2"/>
<g clip-path="url(#lw-sg-rund)"><rect x="60" y="60" width="480" height="372" fill="url(#lw-sg-luft)"/><path d="M60 418q70 -34 140 -18t130 -10 120 6 90 -8v60H60Z" fill="#22395A" fill-opacity=".45"/><rect x="60" y="428" width="480" height="120" fill="url(#lw-sg-see)"/>${welle(466, 30, .5)}${welle(496, 62, .35)}${welle(524, 20, .22)}</g>
<path d="M302 88V412" stroke="#1D3149" stroke-width="8" stroke-linecap="round"/><path d="M302 88V412" stroke="#E8E9E9" stroke-width="4" stroke-linecap="round"/>
<path d="M306 398H470" stroke="#1D3149" stroke-width="7" stroke-linecap="round"/>
<path data-teil="wimpel" d="M302 86l44 -12 -44 -12Z" fill="${PLUM}"/>
<path d="M${vorn[0]} ${vorn[1]}Q${vorn[0] - 26} 292 ${bug[0]} ${bug[1]}Q232 402 ${vorn[0]} 392Z" fill="#A0C4DF" fill-opacity=".9" data-teil="vorsegel"/>`;
  for (let i = 0; i < n; i++) {
    const y1 = fuss[1] - (fuss[1] - top[1]) * i / n, y0 = fuss[1] - (fuss[1] - top[1]) * (i + 1) / n - 0.5, x1 = auf(y1, top, schot), x0 = auf(y0, top, schot), m = (y0 + y1) / 2, xm = auf(m, top, schot) + 7;
    g += `<path data-teil="bahn" d="M${fuss[0]} ${y1}V${y0}H${x0}Q${xm} ${m} ${x1} ${y1}Z" fill="url(#lw-sg-tuch)" stroke="#486EA3" stroke-opacity=".45" stroke-width="1.5" style="opacity:0;transition:${ruhig ? 'none' : 'opacity .5s ease, transform .6s cubic-bezier(.2,.8,.3,1)'}"/>`;
  }
  g += `<path d="M150 410H478Q462 462 408 466H222Q172 460 150 410Z" fill="#1D3149"/><path d="M150 410H478L474 422H155Z" fill="#fff"/><path d="M160 434H468" stroke="${PLUM}" stroke-width="5"/>
<circle cx="300" cy="300" r="238" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="5"/></svg>`;
  el.innerHTML = g;
  bahnen.push(...$$(el, '[data-teil="bahn"]'));
  el.kartenPunkte = () => {
    const m = el.clientWidth / 600, K = [], P = (x, y) => K.push({ x: x * m, y: y * m, r: 5 * m });
    const zug = (a, b, k) => { for (let j = 0; j < k; j++) P(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k); };
    for (let j = 0; j < 130; j++) P(300 + Math.cos(j * Math.PI / 65) * (232 + (j % 2) * 14), 300 + Math.sin(j * Math.PI / 65) * (232 + (j % 2) * 14));
    zug(top, fuss, 26); zug(top, schot, 28); zug(fuss, schot, 14); zug(vorn, bug, 26); zug(bug, [vorn[0], 392], 12);
    zug([150, 410], [478, 410], 26); zug([166, 440], [462, 440], 22); zug([222, 466], [408, 466], 16);
    for (let j = 0; j < 34; j++) P(120 + j * 11, 498 + Math.sin(j * .9) * 7);
    return K;
  };
}
/* Kernbild «Logbuch» (ab 1.83.0): aufgeschlagenes Buch. Mit jeder Karte kommt ein Eintrag dazu: Plan, Einwand, Übung, Notiz (und weitere). */
const RAHMEN = id => `<radialGradient id="${id}-rand" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#4A6688"/><stop offset=".55" stop-color="#22395A"/><stop offset="1" stop-color="#1D3149"/></radialGradient><clipPath id="${id}-rund"><circle cx="300" cy="300" r="238"/></clipPath>`;
const RING = id => `<circle cx="300" cy="300" r="252" fill="url(#${id}-rand)" stroke="${SEA}" stroke-opacity=".55" stroke-width="2"/>`;
const SCHLUSS = '<circle cx="300" cy="300" r="238" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="5"/></svg>';
const NACH = () => reduziert() ? 'none' : 'opacity .5s ease, transform .6s cubic-bezier(.2,.8,.3,1)';
function landen(el, zuege) {
  el.kartenPunkte = () => {
    const m = el.clientWidth / 600, K = [], P = (x, y) => K.push({ x: x * m, y: y * m, r: 5 * m });
    for (let j = 0; j < 130; j++) P(300 + Math.cos(j * Math.PI / 65) * (232 + (j % 2) * 14), 300 + Math.sin(j * Math.PI / 65) * (232 + (j % 2) * 14));
    zuege.forEach(([a, b, k]) => { for (let j = 0; j < k; j++) P(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k); });
    return K;
  };
}
function logbuchBild(el, n, bahnen) {
  const zeile = (x, y, w, f = '#A0C4DF') => `<path d="M${x} ${y}h${w}" stroke="${f}" stroke-width="7" stroke-linecap="round"/>`;
  const haken = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#486EA3"/><path d="M${x - 5} ${y}l4 4 7 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const welle = (x, y) => [10, 22, 34, 18, 28, 12, 24, 16].map((h, i) => `<path d="M${x + i * 11} ${y - h / 2}v${h}" stroke="${PLUM}" stroke-width="5" stroke-linecap="round"/>`).join('');
  const E = [
    `<path d="M150 214h84" stroke="#1D3149" stroke-width="10" stroke-linecap="round"/>${zeile(150, 242, 116)}${zeile(150, 264, 92)}`,
    `<path d="M150 300h112a10 10 0 0 1 10 10v34a10 10 0 0 1 -10 10h-86l-16 16v-16h-10a10 10 0 0 1 -10 -10v-34a10 10 0 0 1 10 -10Z" fill="#486EA3"/><path d="M160 320h82M160 336h56" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    `${welle(336, 222)}${zeile(336, 260, 112)}`,
    `${haken(346, 306)}${zeile(372, 306, 78)}${haken(346, 338)}${zeile(372, 338, 58)}`,
    `<path d="M432 156v62l-15 -13 -15 13v-62Z" fill="${PLUM}"/>`];
  let g = `<svg viewBox="0 0 600 600" width="100%" height="100%" style="display:block;overflow:visible" role="img" aria-label="Aufgeschlagenes Logbuch, in das mit jeder Karte ein Eintrag kommt"><defs>${RAHMEN('lw-lb')}
<linearGradient id="lw-lb-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".86" stop-color="#F3F7FA"/><stop offset="1" stop-color="#C9D8E4"/></linearGradient>
<linearGradient id="lw-lb-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".86" stop-color="#F3F7FA"/><stop offset="1" stop-color="#C9D8E4"/></linearGradient></defs>${RING('lw-lb')}
<g clip-path="url(#lw-lb-rund)"><ellipse cx="300" cy="446" rx="196" ry="22" fill="#111D2C" fill-opacity=".45"/></g>
<path d="M104 176h392a8 8 0 0 1 8 8v232a8 8 0 0 1 -8 8H104a8 8 0 0 1 -8 -8V184a8 8 0 0 1 8 -8Z" fill="#111D2C"/><path d="M96 416V184a8 8 0 0 1 8 -8" fill="none" stroke="${SEA}" stroke-opacity=".35" stroke-width="2"/>
<path d="M300 182Q208 150 112 168V400Q208 384 300 414Z" fill="url(#lw-lb-l)"/><path d="M300 182Q392 150 488 168V400Q392 384 300 414Z" fill="url(#lw-lb-r)"/><path d="M300 182V414" stroke="#1D3149" stroke-opacity=".3" stroke-width="3"/>`;
  for (let i = 0; i < n; i++) g += `<g data-teil="bahn" style="opacity:0;transition:${NACH()}">${E[i % E.length]}</g>`;
  g += SCHLUSS;
  el.innerHTML = g;
  bahnen.push(...$$(el, '[data-teil="bahn"]'));
  landen(el, [[[112, 168], [300, 182], 30], [[300, 182], [488, 168], 30], [[112, 400], [300, 414], 30], [[300, 414], [488, 400], 30], [[112, 168], [112, 400], 30], [[488, 168], [488, 400], 30], [[300, 182], [300, 414], 30], [[150, 242], [266, 242], 12], [[150, 320], [262, 320], 12], [[336, 260], [450, 260], 12], [[336, 320], [450, 320], 12]]);
}
/* Kernbild «Lotse» (ab 1.83.0): Kurs auf dem Wasser vom Standort über Bojen zum Ziel. Mit jeder Karte wächst die Linie um eine Etappe. */
function lotseBild(el, n, bahnen) {
  const A = [138, 446], B = [212, 250], C = [330, 452], D = [452, 178];
  const kurs = t => [0, 1].map(i => (1 - t) ** 3 * A[i] + 3 * (1 - t) ** 2 * t * B[i] + 3 * (1 - t) * t * t * C[i] + t ** 3 * D[i]);
  const welle = (x, y, o) => `<path d="M${x} ${y}q14 -8 28 0t28 0 28 0" fill="none" stroke="${SEA}" stroke-opacity="${o}" stroke-width="3" stroke-linecap="round"/>`;
  let g = `<svg viewBox="0 0 600 600" width="100%" height="100%" style="display:block;overflow:visible" role="img" aria-label="Kurs auf dem Wasser vom Standort über Bojen zum Ziel, der mit jeder Karte weiter wächst"><defs>${RAHMEN('lw-lo')}</defs>${RING('lw-lo')}
<g clip-path="url(#lw-lo-rund)">${[0, 1, 2, 3].map(k => `<circle cx="452" cy="178" r="${70 + k * 82}" fill="none" stroke="${SEA}" stroke-opacity="${.3 - k * .06}" stroke-width="2"/>`).join('')}${welle(116, 214, .3)}${welle(214, 156, .22)}${welle(404, 372, .3)}${welle(330, 500, .25)}${welle(186, 498, .3)}${welle(420, 446, .2)}</g>
<path d="M${A}C${B} ${C} ${D}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 15"/>
<circle cx="452" cy="178" r="34" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><path d="M452 178v-74" stroke="#E8E9E9" stroke-width="6" stroke-linecap="round"/><path d="M455 104l52 17 -52 17Z" fill="${PLUM}"/><circle cx="452" cy="178" r="11" fill="#fff"/>`;
  for (let i = 0; i < n; i++) {
    const p = []; for (let j = 0; j <= 14; j++) p.push(kurs((i + j / 14) / n).map(v => v.toFixed(1)).join(' '));
    const [x, y] = kurs((i + 1) / n), ende = i === n - 1;
    g += `<g data-teil="bahn" style="opacity:0;transition:${NACH()}"><path d="M${p.join('L')}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>${ende ? `<circle cx="452" cy="178" r="22" fill="${PLUM}" stroke="#fff" stroke-width="5"/>`
      : `<ellipse cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="26" ry="6" fill="#111D2C" fill-opacity=".4"/><path d="M${(x - 17).toFixed(1)} ${(y + 12).toFixed(1)}q17 9 34 0l-9 -30h-16Z" fill="${PLUM}"/><path d="M${(x - 12.5).toFixed(1)} ${(y - 2).toFixed(1)}h25" stroke="#fff" stroke-width="5"/><circle cx="${x.toFixed(1)}" cy="${(y - 24).toFixed(1)}" r="6" fill="#fff"/>`}</g>`;
  }
  g += `<g transform="translate(138 446)"><path d="M-34 4H34L22 26H-22Z" fill="#fff"/><path d="M-4 0V-44" stroke="#E8E9E9" stroke-width="5" stroke-linecap="round"/><path d="M2 -42L28 -4H2Z" fill="#fff"/><path d="M-10 -34L-28 -4H-10Z" fill="#A0C4DF"/><path d="M-30 13H28" stroke="${PLUM}" stroke-width="4"/></g>${SCHLUSS}`;
  el.innerHTML = g;
  bahnen.push(...$$(el, '[data-teil="bahn"]'));
  const Z = []; for (let j = 0; j < 12; j++) Z.push([kurs(j / 12), kurs((j + 1) / 12), 9]);
  landen(el, [...Z, [[452, 178], [452, 104], 14], [[455, 104], [507, 121], 9], [[507, 121], [455, 138], 9], [[104, 450], [172, 450], 14], [[116, 472], [160, 472], 10], [[116, 214], [200, 214], 12], [[404, 372], [488, 372], 12], [[186, 498], [270, 498], 12], [[330, 500], [414, 500], 12]]);
}
function roseSvg(labels) {
  const N = labels.length, C = 300, pol = (a, r) => [C + Math.cos((a - 90) * Math.PI / 180) * r, C + Math.sin((a - 90) * Math.PI / 180) * r];
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let g = `<svg viewBox="0 0 600 600" width="100%" height="100%" style="display:block;overflow:visible" role="img" aria-label="Kompass, dessen Nadel auf die jeweilige Leistung zeigt"><defs>
<radialGradient id="lw-kz-bez" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#4A6688"/><stop offset=".55" stop-color="#22395A"/><stop offset="1" stop-color="#111D2C"/></radialGradient>
<radialGradient id="lw-kz-face" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#2A4566"/><stop offset="1" stop-color="#132338"/></radialGradient>
<linearGradient id="lw-kz-nord" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E1044"/><stop offset=".5" stop-color="#8E1044"/><stop offset=".5" stop-color="#E0457F"/><stop offset="1" stop-color="#E0457F"/></linearGradient>
<linearGradient id="lw-kz-sued" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9FB0C1"/><stop offset=".5" stop-color="#9FB0C1"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
<radialGradient id="lw-kz-hub" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#C9D3DD"/><stop offset="1" stop-color="#5F6F80"/></radialGradient>
<linearGradient id="lw-kz-glas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<circle cx="${C}" cy="${C}" r="252" fill="url(#lw-kz-bez)" stroke="${SEA}" stroke-opacity=".55" stroke-width="2"/><circle cx="${C}" cy="${C}" r="238" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="6"/>`;
  for (let d = 0; d < 360; d += 5) {
    const lang = d % 30 === 0, [x0, y0] = pol(d, 230), [x1, y1] = pol(d, lang ? 208 : 219);
    g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#fff" stroke-opacity="${lang ? 0.85 : 0.4}" stroke-width="${lang ? 2.4 : 1.2}"/>`;
    if (lang) { const [tx, ty] = pol(d, 194); g += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" fill="#fff" fill-opacity=".55" font-size="12" font-weight="700">${d}</text>`; }
  }
  g += `<circle cx="${C}" cy="${C}" r="180" fill="url(#lw-kz-face)" stroke="${SEA}" stroke-opacity=".25"/>`;
  [0, 90, 180, 270, 45, 135, 225, 315].forEach(a => {
    const lang = a % 90 === 0, r = lang ? 160 : 96, [tx, ty] = pol(a, r), [lx, ly] = pol(a - 45, lang ? 26 : 20), [rx, ry] = pol(a + 45, lang ? 26 : 20);
    g += `<path d="M${C} ${C} L${lx} ${ly} L${tx} ${ty}Z" fill="${lang ? '#486EA3' : '#2E4A6C'}" fill-opacity=".9"/><path d="M${C} ${C} L${rx} ${ry} L${tx} ${ty}Z" fill="${lang ? SEA : '#486EA3'}" fill-opacity="${lang ? 0.75 : 0.6}"/>`;
  });
  g += `<circle cx="${C}" cy="${C}" r="36" fill="none" stroke="${SEA}" stroke-opacity=".35"/>`;
  /* Lange Wörter stehen zweizeilig, sobald im CMS ein weiches Trennzeichen (U+00AD) gesetzt ist: Unternehmens-/spezifisch */
  const zeilen = (b, x) => { const t = b.split('\u00AD'); return t.length < 2 ? esc(b) : t.map((w, k) => `<tspan x="${x}" dy="${k ? 1.25 : -.62 * (t.length - 1)}em">${esc(w)}${k < t.length - 1 ? '-' : ''}</tspan>`).join(''); };
  labels.forEach((b, i) => {
    const a = i * 360 / N, [mx, my] = pol(a, 246), [nx, ny] = pol(a - 3, 236), [ox, oy] = pol(a + 3, 236);
    g += `<path d="M${mx} ${my} L${nx} ${ny} L${ox} ${oy}Z" fill="${PLUM_HELL}"/>`;
    const c = Math.cos((a - 90) * Math.PI / 180), [tx, ty] = pol(a, 278);
    g += `<text class="lw-lbl" x="${tx}" y="${ty}" text-anchor="${c > 0.3 ? 'start' : (c < -0.3 ? 'end' : 'middle')}" dominant-baseline="middle" font-size="13" font-weight="800" letter-spacing="1.8" fill="rgba(160,196,223,.45)" style="text-transform:uppercase;transition:fill .5s">${zeilen(b, tx)}</text>`;
  });
  g += `<g class="lw-nadel" style="transform-origin:300px 300px;transition:transform 1.1s cubic-bezier(.3,1.25,.4,1)"><path d="M${C - 15} ${C} L${C} 88 L${C + 15} ${C}Z" fill="url(#lw-kz-nord)"/><path d="M${C - 15} ${C} L${C} 512 L${C + 15} ${C}Z" fill="url(#lw-kz-sued)"/></g>
<circle cx="${C}" cy="${C}" r="22" fill="url(#lw-kz-hub)" stroke="#1D3149" stroke-width="2"/><circle cx="${C}" cy="${C}" r="6" fill="${PLUM}"/>
<circle cx="${C}" cy="${C}" r="180" fill="url(#lw-kz-glas)" pointer-events="none"/></svg>`;
  return g;
}

/* Vier Phasen: Foto steht, Bildschirme wechseln perspektivisch korrekt auf dem grossen Bildschirm, Kreislauf baut sich auf */
const adj = m => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const basis = (x1, y1, x2, y2, x3, y3, x4, y4) => { const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1], v = mv(adj(m), [x4, y4, 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
const proj = (w, h, q) => { const t = mm(basis(...q), adj(basis(0, 0, w, 0, 0, h, w, h))); for (let i = 0; i < 9; i++) t[i] /= t[8]; return `matrix3d(${[t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, t[8]].join(',')})`; };
const KREIS_FARBEN = ['#AA1351', '#486EA3', '#A0C4DF', '#6E8FB6', '#D6407E', '#2E4A6C'];

function phasen(root, ruhig) {
  const sec = $(root, '[data-lw="phasen"]');
  if (!sec) return null;
  const buehne = $(sec, '[data-lw="phasen-buehne"]'), fen = $(sec, '[data-lw="phasen-fenster"]'), welt = $(sec, '[data-lw="phasen-welt"]');
  const schirm = $(sec, '[data-lw="phasen-schirm"]'), pan = $(sec, '[data-lw="phasen-panel"]'), kreisEl = $(sec, '[data-lw="phasen-kreis"]'), balkenEl = $(sec, '[data-lw="phasen-balken"]');
  const karten = $$(sec, '[data-lw="pkarte"]');
  const n = karten.length;
  if (!n || !buehne || !schirm) return null;
  const namen = karten.map(k => (($(k, '.lw-pkarte_titel') || {}).textContent || '').trim());
  const bilder = karten.map(k => $(k, '.lw-phasen_bild')).filter(Boolean);
  bilder.forEach((b, i) => { schirm.insertBefore(b, schirm.firstChild); b.classList.toggle('is-an', i === 0); b.loading = i < 2 ? 'eager' : 'lazy'; });
  karten.forEach((k, i) => { const nr = $(k, '[data-lw="pnr"]'); if (nr) nr.textContent = `${zwei(i + 1)} / ${zwei(n)}`; k.classList.toggle('is-an', i === 0); });
  const q = (sec.getAttribute('data-quad') || '381,95,1490,42,380,713,1492,724').split(',').map(Number);
  schirm.style.transform = proj(1600, 900, q);
  const k = kreis(namen);
  if (kreisEl) kreisEl.appendChild(k.svg);
  const bal = balken(namen);
  if (balkenEl) balkenEl.appendChild(bal.el);
  // Breite Formate (1.53.0): Rand mit unscharfer Fassung des Fotos füllen, Foto mittig, Kanten weich, «Muster» am Fotorand
  const foto = $(welt, '.lw-phasen_foto'), muster = $(fen, '.lw-phasen_muster');
  let rand = null;
  if (foto) {
    rand = doc(fen).createElement('img');
    rand.alt = ''; rand.setAttribute('aria-hidden', 'true'); rand.decoding = 'async';
    rand.src = foto.currentSrc || foto.src;
    if (foto.srcset) rand.srcset = foto.srcset;
    if (foto.sizes) rand.sizes = foto.sizes;
    Object.assign(rand.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.42) saturate(.85)', transform: 'scale(1.08)', pointerEvents: 'none', display: 'none' });
    fen.insertBefore(rand, fen.firstChild);
  }
  // Vor und zurück klicken (1.55.0, wie Segel): springt an die Scrollstelle der Phase; Scrollen funktioniert weiter
  const nav = doc(sec).createElement('div');
  nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Phasen');
  nav.innerHTML = '<button type="button" data-r="-1" aria-label="Vorherige Phase">← Zurück</button><span aria-live="polite"></span><button type="button" data-r="1" aria-label="Nächste Phase">Weiter →</button>';
  Object.assign(nav.style, { position: 'absolute', zIndex: '6', display: 'flex', alignItems: 'center', gap: '.7rem' });
  const [navZ, navZahl, navW] = [nav.children[0], nav.children[1], nav.children[2]];
  [navZ, navW].forEach(b => {
    Object.assign(b.style, { fontFamily: 'inherit', fontWeight: '700', fontSize: '.8125rem', lineHeight: '1', letterSpacing: '.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', color: '#fff', background: 'rgba(160,196,223,.09)', border: '0', borderRadius: '4px', padding: '.8rem 1.1rem', cursor: 'pointer', boxShadow: 'inset 0 0 0 1px rgba(160,196,223,.26)', transition: 'background .3s, box-shadow .3s, opacity .3s' });
    b.addEventListener('pointerenter', () => { if (!b.disabled) { b.style.background = 'rgba(170,19,81,.25)'; b.style.boxShadow = 'inset 0 0 0 1px rgba(214,64,126,.7)'; } });
    b.addEventListener('pointerleave', () => { b.style.background = 'rgba(160,196,223,.09)'; b.style.boxShadow = 'inset 0 0 0 1px rgba(160,196,223,.26)'; });
  });
  Object.assign(navZahl.style, { fontSize: '.8125rem', fontWeight: '800', letterSpacing: '.16em', color: '#A0C4DF', whiteSpace: 'nowrap', minWidth: '4.5em', textAlign: 'center' });
  pan.appendChild(nav);
  const zuPhase = j => {
    const r = sec.getBoundingClientRect(), oben = scrollY + r.top, h = r.height - innerHeight, art = ruhig ? 'auto' : 'smooth';
    if (j >= n) { scrollTo({ top: oben + r.height - innerHeight * 0.2, behavior: art }); return; }
    scrollTo({ top: oben + ((Math.max(0, j) + 0.15) / n) * h, behavior: art });
  };
  navZ.addEventListener('click', () => zuPhase(Math.max(0, akt - 1)));
  navW.addEventListener('click', () => zuPhase(akt + 1));
  $$(k.svg, '[data-p]').forEach(g => { g.style.cursor = 'pointer'; g.addEventListener('click', () => zuPhase(+g.getAttribute('data-p'))); });
  const navStand = i => { navZ.disabled = i <= 0; navZ.style.opacity = i <= 0 ? '.35' : '1'; navZ.style.cursor = i <= 0 ? 'default' : 'pointer'; navZahl.textContent = `${zwei(i + 1)} / ${zwei(n)}`; };
  navStand(0);
  let akt = -1;
  /* ab 1.78.0: Titel bleibt stehen, solange die Grafik steht. Die Zeile übernimmt Übertitel und Titel aus dem Abschnitt davor (nichts doppelt pflegen)
     und erscheint, sobald der grosse Titel aus dem Bild gelaufen ist. Für Vorleseprogramme bleibt nur der grosse Titel. */
  const davor = sec.previousElementSibling, titel = davor && $(davor, 'h2'), kicker = davor && $(davor, '.text-style-kicker');
  let zeile = null;
  if (titel) {
    zeile = doc(sec).createElement('div'); zeile.className = 'lw-phasen_zeile'; zeile.setAttribute('aria-hidden', 'true');
    [[kicker, 'fontSize:.8125rem;fontWeight:800;letterSpacing:.16em;textTransform:uppercase;color:#A0C4DF;whiteSpace:nowrap'], [titel, 'fontWeight:700;letterSpacing:-.01em;lineHeight:1.2;color:#fff']].forEach(([q, st]) => {
      if (!q) return;
      const e = doc(sec).createElement('span'); e.textContent = q.textContent.trim();
      st.split(';').forEach(x => { const [a, b] = x.split(':'); e.style[a] = b; }); zeile.appendChild(e);
    });
    Object.assign(zeile.style, { position: 'absolute', left: '0', right: '0', top: '0', zIndex: '5', display: 'flex', alignItems: 'center', gap: '0 1.5rem', opacity: '0', background: '#1D3149', transition: ruhig ? 'none' : 'opacity .35s' });
    buehne.appendChild(zeile);
    /* ab 1.79.0: Kommt die Navigation beim Hochscrollen zurück, rückt die Zeile mit derselben Bewegung darunter */
    let ende = 0;
    document.addEventListener('rowapa:kopfleiste', () => {
      if (!ruhig) { zeile.style.transition = 'opacity .35s, transform .6s cubic-bezier(.33,1,.68,1)'; clearTimeout(ende); ende = setTimeout(() => { zeile.style.transition = 'opacity .35s'; }, 650); }
      zeileStand();
    });
  }
  const zeileStand = () => {
    if (!zeile) return;
    const kopf = kopfHoehe(), oben = buehne.getBoundingClientRect().top;
    zeile.style.opacity = titel.getBoundingClientRect().bottom < kopf + 8 ? '1' : '0';
    zeile.style.transform = `translateY(${Math.max(0, Math.min(kopf, kopf - oben))}px)`;
  };
  const groesse = () => {
    const W = buehne.clientWidth, H = buehne.clientHeight, schmal = W < 768, kz = zeile ? (H < 760 ? 56 : 72) : 0;
    if (zeile) {
      zeile.style.height = (schmal ? 64 : kz) + 'px';
      const links = Math.max(16, Math.round(titel.getBoundingClientRect().left)) + 'px'; zeile.style.paddingLeft = links; zeile.style.paddingRight = links;
      if (zeile.children.length > 1) zeile.firstChild.style.display = schmal ? 'none' : '';
      zeile.lastChild.style.fontSize = schmal ? '1.0625rem' : '1.5rem';
    }
    // Desktop oben rechts im Textband, Handy unten links (unten rechts liegt der Knopf «nach oben»)
    const rand = Math.round(Math.max(16, (W - 1728) / 2 + Math.min(48, Math.max(16, 4 + W * 0.03))));
    nav.style.gap = schmal ? '.4rem' : '.7rem';
    [navZ, navW].forEach(b => Object.assign(b.style, { padding: schmal ? '.8rem .7rem' : '.8rem 1.1rem', letterSpacing: schmal ? '.04em' : '.12em' }));
    Object.assign(nav.style, schmal ? { left: '16px', right: 'auto', top: 'auto', bottom: '14px' } : { left: 'auto', right: rand + 'px', top: '22px', bottom: 'auto' });
    let F, P, kw;
    if (schmal) { let fh = Math.round(Math.min(W * 0.72, H * 0.38));
      // Kleine Handys (1.75.0): Foto gibt Höhe ab, bis der längste Text über den Knöpfen Platz hat
      const bedarf = Math.max(0, ...karten.map(c => { const t = $(c, '.lw-pkarte_text'); let y = t ? t.offsetHeight + 72 : 0; for (let e = t; e && e !== pan; e = e.offsetParent) y += e.offsetTop; return y; }));
      fh = Math.max(120, Math.min(fh, H - 64 - bedarf)); F = { x: 0, y: 64, w: W, h: fh }; P = { x: 0, y: 64 + fh, w: W, h: H - 64 - fh }; kw = 0; }
    else { const ph = Math.round(Math.min(340, Math.max(260, H * 0.36))); F = { x: 0, y: kz, w: W, h: H - ph - kz }; P = { x: 0, y: H - ph, w: W, h: ph }; kw = ph - 36; }
    Object.assign(fen.style, { left: F.x + 'px', top: F.y + 'px', width: F.w + 'px', height: F.h + 'px' });
    Object.assign(pan.style, { left: P.x + 'px', top: P.y + 'px', width: P.w + 'px', height: P.h + 'px', bottom: 'auto' });
    if (kreisEl && kw) { kreisEl.style.width = kw + 'px'; kreisEl.style.height = kw + 'px'; k.klein(kw < 170); }
    const sc = Math.min(Math.max(F.w / 1672, F.h / 941), F.w / 1180, (F.h - (schmal ? 0 : 40)) / 700), cx = 936, cy = 400;
    const ww = 1672 * sc, luecke = F.w - ww > 1;
    const tx = luecke ? (F.w - ww) / 2 : Math.min(0, Math.max(F.w - ww, F.w / 2 - cx * sc));
    const ty = F.h > 941 * sc ? (F.h - 941 * sc) / 2 : Math.min(0, Math.max(F.h - 941 * sc, F.h / 2 + (schmal ? 0 : 20) - cy * sc));
    welt.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`;
    const maske = luecke ? 'linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%)' : '';
    welt.style.webkitMaskImage = maske; welt.style.maskImage = maske;
    if (rand) rand.style.display = luecke ? 'block' : 'none';
    if (muster) { muster.style.left = 'auto'; muster.style.right = Math.round(Math.max(12, F.w - (tx + ww) + 12 + (luecke ? ww * 0.07 : 0))) + 'px'; }
  };
  const scroll = () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    zeileStand();
    const p = prog(sec) * n, i = Math.min(n - 1, Math.floor(p));
    const f = j => (ruhig ? (j <= i ? 1 : 0) : clamp((p - j) / 0.88, 0, 1));
    k.setze(f, i, p >= n - 0.12);
    bal.setze(f, i);
    if (i === akt) return;
    akt = i;
    navStand(i);
    bilder.forEach((b, j) => b.classList.toggle('is-an', j === i));
    karten.forEach((c, j) => { c.classList.toggle('is-an', j === i); c.classList.toggle('is-vorbei', j < i); });
  };
  return { scroll, groesse };
}
function kreis(namen) {
  const n = namen.length, vb = 360, c = vb / 2, r = 118, sw = 16, gap = 7, seg = 360 / n;
  const pt = (a, rr) => [c + Math.cos((a - 90) * Math.PI / 180) * rr, c + Math.sin((a - 90) * Math.PI / 180) * rr];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `-20 -20 ${vb + 40} ${vb + 40}`);
  svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
  svg.style.overflow = 'visible'; svg.style.display = 'block';
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Kreislauf ${namen.join(', ')} mit dem Kunden im Zentrum`);
  let s = '';
  namen.forEach((name, i) => {
    const a0 = i * seg + gap / 2, a1 = (i + 1) * seg - gap / 2, [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r), f = KREIS_FARBEN[i % KREIS_FARBEN.length];
    const L = (2 * Math.PI * r * (a1 - a0) / 360).toFixed(1), gross = a1 - a0 > 180 ? 1 : 0;
    const [ax, ay] = pt(a1 + 1, r), [bx, by] = pt(a1 - 5, r - 12), [dx, dy] = pt(a1 - 5, r + 12);
    const R2 = r + 30, mitte = (a0 + a1) / 2, oben = Math.cos(mitte * Math.PI / 180) >= 0;
    const [l0x, l0y] = pt(a0 + 2, R2), [l1x, l1y] = pt(a1 - 2, R2);
    const lp = oben ? `M${l0x} ${l0y} A${R2} ${R2} 0 ${gross} 1 ${l1x} ${l1y}` : `M${l1x} ${l1y} A${R2} ${R2} 0 ${gross} 0 ${l0x} ${l0y}`;
    const d = `M${x0} ${y0} A${r} ${r} 0 ${gross} 1 ${x1} ${y1}`;
    const name2 = name.replace(/[&<>]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[z]));
    s += `<g data-p="${i}"><path d="${d}" fill="none" stroke="rgba(160,196,223,.14)" stroke-width="${sw}"/><path class="fl" d="${d}" fill="none" stroke="${f}" stroke-width="${sw}" style="stroke-dasharray:${L};stroke-dashoffset:${L};transition:stroke-dashoffset .12s linear" data-l="${L}"/><path class="pf" d="M${ax} ${ay} L${bx} ${by} L${dx} ${dy}Z" fill="${f}" opacity="0" style="transition:opacity .3s"/><path id="lw-lbp${i}" d="${lp}" fill="none"/><text class="lb" dominant-baseline="middle" font-size="17" font-weight="800" letter-spacing="2.7" fill="#fff" opacity=".32" style="text-transform:uppercase;transition:opacity .4s"><textPath href="#lw-lbp${i}" startOffset="50%" text-anchor="middle">${name2}</textPath></text></g>`;
  });
  s += `<circle class="ring" cx="${c}" cy="${c}" r="74" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 6" opacity="0" style="transition:opacity .6s"/><circle cx="${c}" cy="${c}" r="62" fill="${PLUM}"/><text x="${c}" y="${c - 9}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="800" letter-spacing="2" fill="#fff" style="text-transform:uppercase">Kunde im</text><text x="${c}" y="${c + 10}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="800" letter-spacing="2" fill="#fff" style="text-transform:uppercase">Zentrum</text>`;
  svg.innerHTML = s;
  const gs = $$(svg, '[data-p]'), ring = $(svg, '.ring');
  return {
    svg,
    klein: ja => $$(svg, 'text').forEach(t => { t.style.display = ja ? 'none' : ''; }),
    setze: (f, i, zu) => {
      gs.forEach((g, j) => {
        const v = f(j), fl = $(g, '.fl');
        fl.style.strokeDashoffset = (fl.dataset.l * (1 - v)).toFixed(1);
        $(g, '.pf').setAttribute('opacity', v >= 1 ? 1 : 0);
        $(g, '.lb').setAttribute('opacity', v >= 1 || j === i ? 1 : 0.32);
      });
      ring.setAttribute('opacity', zu ? 0.55 : 0);
    }
  };
}
function balken(namen) {
  const el = document.createElement('div');
  const marken = document.createElement('div'), leiste = document.createElement('div');
  Object.assign(marken.style, { display: 'grid', gridTemplateColumns: `repeat(${namen.length},minmax(0,1fr))`, gap: '6px' });
  Object.assign(leiste.style, { display: 'grid', gridTemplateColumns: `repeat(${namen.length},minmax(0,1fr))`, gap: '6px', marginTop: '10px' });
  const ms = namen.map(nm => {
    const s = document.createElement('span');
    s.textContent = nm;
    /* ab 1.60.0: 11 px statt 9 px und hoeher (lesbar und antippbar auf dem Handy) */
    Object.assign(s.style, { fontSize: 'clamp(.6875rem, 2.9vw, .75rem)', fontWeight: '800', letterSpacing: '.06em', textTransform: 'uppercase', textAlign: 'center', padding: '.6rem .15rem', borderRadius: '999px', boxShadow: 'inset 0 0 0 1px rgba(160,196,223,.14)', color: '#8095AB', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', transition: 'all .5s ease' });
    marken.appendChild(s);
    return s;
  });
  const bs = namen.map(() => {
    const i = document.createElement('i'), b = document.createElement('b');
    Object.assign(i.style, { display: 'block', height: '3px', borderRadius: '2px', background: 'rgba(160,196,223,.14)', overflow: 'hidden', position: 'relative' });
    Object.assign(b.style, { position: 'absolute', inset: '0', background: `linear-gradient(90deg,${PLUM},${PLUM_HELL})`, transformOrigin: 'left', transform: 'scaleX(0)' });
    i.appendChild(b); leiste.appendChild(i);
    return b;
  });
  el.setAttribute('aria-hidden', 'true');
  el.append(marken, leiste);
  return {
    el,
    setze: (f, i) => {
      bs.forEach((b, j) => { b.style.transform = `scaleX(${f(j).toFixed(3)})`; });
      ms.forEach((m, j) => {
        m.style.color = j === i ? '#fff' : (j < i ? SEA : '#8095AB');
        m.style.background = j === i ? 'rgba(170,19,81,.25)' : 'transparent';
        m.style.boxShadow = j === i ? 'inset 0 0 0 1px rgba(214,64,126,.7)' : 'inset 0 0 0 1px rgba(160,196,223,.14)';
      });
    }
  };
}

/* Individuell: Punkte blenden mit dem Scrollen ein, Fächer fährt auf; Marke «Muster» in Plum */
function individuell(root, ruhig) {
  const sec = $(root, '[data-lw="indiv"]');
  if (!sec) return null;
  $$(sec, '[data-lw="facher-marke"]').forEach(m => { if (/^muster$/i.test(m.textContent.trim())) m.style.background = PLUM; });
  const facher = $(sec, '[data-lw="facher"]');
  const fItems = facher ? $$(facher, '.lw-facher_item') : [];
  if (!ruhig && fItems.length && 'IntersectionObserver' in window) {
    fItems.forEach(it => { it.style.transform = 'translate(0,0) rotate(0deg)'; });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fItems.forEach(it => it.style.removeProperty('transform')); io.disconnect(); } }), { threshold: 0.3 });
    io.observe(facher);
  }
  const punkte = $$(sec, '[data-lw="punkt"]');
  if (ruhig || !punkte.length) return null;
  return () => {
    const H = innerHeight;
    punkte.forEach(p => {
      const o = sm(H * 0.95, H * 0.7, p.getBoundingClientRect().top);
      p.style.opacity = o;
      p.style.transform = `translateX(${((1 - o) * -48).toFixed(1)}px)`;
      const b = $(p, '.lw-punkt_balken');
      if (b) b.style.transform = `scaleY(${o.toFixed(3)})`;
    });
  };
}

/* Aufstellungen: Bühne zeigt die gewählte Aufstellung; auf dem Desktop wechselt sie mit dem Scrollen (je 300 px) */
function aufstellungen(root, ruhig) {
  const sec = $(root, '[data-lw="aufst"]');
  if (!sec) return null;
  const scrollEl = $(sec, '[data-lw="aufst-scroll"]'), pin = $(sec, '.lw-aufst_pin'), buehne = $(sec, '[data-lw="aufst-buehne"]');
  const eintraege = $$(sec, '[data-lw="aufst-eintrag"]');
  const n = eintraege.length;
  if (!n || !buehne) return null;
  const bilder = eintraege.map(e => $(e, '.lw-aufst_bild'));
  const knoepfe = eintraege.map(e => $(e, '[data-lw="aufst-knopf"]'));
  const mehr = eintraege.map(e => $(e, '.lw-aufst_mehr'));
  bilder.forEach(b => { if (b) { buehne.insertBefore(b, buehne.firstChild); b.classList.add('is-buehne'); } });
  knoepfe.forEach((k, i) => { const nr = k && $(k, '[data-lw="nr"]'); if (nr) nr.textContent = zwei(i + 1); });
  const liste = knoepfe[0] && knoepfe[0].closest('[role="tablist"], .w-dyn-items');
  if (liste) { liste.setAttribute('role', 'tablist'); liste.setAttribute('aria-label', 'Aufstellung wählen'); }
  let akt = -1, hoehe = 0, zu = null, summe = 0;
  const felder = () => { if (zu) knoepfe.forEach((k, j) => { if (k) k.style.height = (j === akt ? summe - zu.reduce((a, h, x) => a + (x === akt ? 0 : h), 0) : zu[j]) + 'px'; }); };
  const setz = i => {
    if (i === akt) return;
    akt = i;
    bilder.forEach((b, j) => b && b.classList.toggle('is-an', j === i));
    knoepfe.forEach((k, j) => { if (k) { k.classList.toggle('is-an', j === i); k.setAttribute('aria-selected', j === i ? 'true' : 'false'); } });
    mehr.forEach((m, j) => { if (m) { m.classList.toggle('is-an', j === i); if (hoehe) m.style.maxHeight = j === i ? hoehe + 'px' : ''; } });
    felder();
  };
  setz(0);
  const SCHRITT = 300;
  let scrollt = false;
  const groesse = () => {
    /* ab 1.77.0: Der offene Text ist bei allen gleich hoch. So bleibt die Liste gleich hoch und der stehende Block springt nicht. */
    mehr.forEach(m => { if (m) m.style.height = ''; });
    hoehe = Math.max(...mehr.map(m => m ? m.scrollHeight : 0));
    mehr.forEach((m, j) => { if (m) { m.style.height = hoehe + 'px'; m.style.maxHeight = j === akt ? hoehe + 'px' : ''; } });
    /* ab 1.78.0: Die vier Felder füllen zusammen genau die Höhe der Zeichnung. Das offene Feld bekommt den grössten Teil des freien Platzes.
       Beim Wechsel wächst ein Feld um genau so viel, wie das andere abgibt: Oberkante und Unterkante der Liste bleiben stehen. */
    zu = null;
    knoepfe.forEach(k => { if (k) Object.assign(k.style, { height: '', transition: 'none', marginBottom: '', alignContent: '' }); });
    if (breit()) {
      const auf = mehr.map(m => m ? m.offsetHeight + (parseFloat(getComputedStyle(m).marginTop) || 0) : 0);
      const eng = knoepfe.map((k, j) => k.offsetHeight - (j === akt ? auf[j] : (parseFloat(getComputedStyle(mehr[j]).maxHeight) || 0)));
      const letzter = knoepfe[n - 1], fuge = parseFloat(getComputedStyle(knoepfe[0]).marginBottom) || 0;
      letzter.style.marginBottom = '0';
      const offen = hoehe + 14, bedarf = eng.reduce((a, h) => a + h, 0) + offen, platz = Math.max(bedarf, (parseFloat(getComputedStyle(buehne).minHeight) || 0) - fuge * (n - 1)), frei = platz - bedarf;
      zu = eng.map(h => Math.round(h + frei * 0.14)); summe = Math.round(platz);
      knoepfe.forEach(k => { k.style.alignContent = 'center'; });
      felder();
      void buehne.offsetHeight;
    }
    knoepfe.forEach(k => { if (k) k.style.transition = zu && !ruhig ? 'height .6s cubic-bezier(.16,1,.3,1), background-color .4s, box-shadow .4s' : ''; });
    const s = !ruhig && breit();
    if (s === scrollt) return;
    scrollt = s;
    [scrollEl, pin].forEach(e => e && e.classList.toggle('is-scroll', s));
    if (scrollEl) scrollEl.style.height = s ? `calc(100svh + ${SCHRITT * n}px)` : '';
    /* Solange der Block steht, füllt er den Bildschirm selbst; der Abstand des Abschnitts käme sonst doppelt dazu. */
    ['paddingTop', 'paddingBottom'].forEach(p => { sec.style[p] = s ? '0' : ''; });
  };
  knoepfe.forEach((k, j) => {
    if (!k) return;
    const waehle = () => {
      setz(j);
      if (scrollt && scrollEl) {
        const y = scrollEl.getBoundingClientRect().top + scrollY + (j + 0.5) * SCHRITT;
        scrollTo({ top: y, behavior: ruhig ? 'auto' : 'smooth' });
      }
    };
    k.addEventListener('click', waehle);
    k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(); } });
  });
  const scroll = () => {
    if (!scrollt || !scrollEl) return;
    const r = scrollEl.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    setz(Math.max(0, Math.min(n - 1, Math.floor(-r.top / SCHRITT))));
  };
  return { scroll, groesse };
}

/* Schnittstellen: Linien von den Systemen zum Kern, Punkte laufen darauf; Hover hebt eine Linie hervor */
function systeme(root, ruhig) {
  const netz = $(root, '[data-lw="sys-netz"]'), kern = netz && $(netz, '[data-lw="sys-kern"]');
  const knoten = netz ? $$(netz, '[data-lw="knoten"]') : [];
  if (!netz || !kern || !knoten.length) return null;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'lw-sys_linien');
  svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', zIndex: '1', pointerEvents: 'none', overflow: 'visible' });
  netz.insertBefore(svg, netz.firstChild);
  knoten.forEach((k, i) => {
    k.dataset.lwI = i;
    const an = v => { const p = svg.querySelector(`[data-i="${i}"]`); if (p) { p.setAttribute('stroke', v ? PLUM_HELL : 'rgba(160,196,223,.28)'); p.setAttribute('stroke-width', v ? 2.2 : 1.5); } };
    ['pointerenter', 'focus'].forEach(t => k.addEventListener(t, () => an(true)));
    ['pointerleave', 'blur'].forEach(t => k.addEventListener(t, () => an(false)));
  });
  return () => {
    const R = netz.getBoundingClientRect(), K = kern.getBoundingClientRect();
    const kx = K.left - R.left + K.width / 2, ky = K.top - R.top + K.height / 2, schmal = R.width < 760;
    let s = '';
    knoten.forEach((n, i) => {
      const q = n.getBoundingClientRect(), ein = n.getAttribute('data-seite') !== 'aus';
      let x0, y0, x1, y1;
      if (!schmal) { x0 = ein ? q.right - R.left : kx; y0 = ein ? q.top - R.top + q.height / 2 : ky; x1 = ein ? kx : q.left - R.left; y1 = ein ? ky : q.top - R.top + q.height / 2; }
      else { x0 = ein ? q.left - R.left + q.width / 2 : kx; y0 = ein ? q.bottom - R.top : ky; x1 = ein ? kx : q.left - R.left + q.width / 2; y1 = ein ? ky : q.top - R.top; }
      const d = schmal ? `M${x0} ${y0} C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}` : `M${x0} ${y0} C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
      s += `<path id="lw-sp-${i}" data-i="${i}" d="${d}" fill="none" stroke="rgba(160,196,223,.28)" stroke-width="1.5" style="transition:stroke .4s"/>`;
      if (!ruhig) s += `<circle r="3.5" fill="${ein ? SEA : PLUM_HELL}"><animateMotion dur="${(2.4 + i * 0.17).toFixed(2)}s" repeatCount="indefinite" begin="${(i * 0.35).toFixed(2)}s"><mpath href="#lw-sp-${i}"/></animateMotion></circle>`;
    });
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.innerHTML = s;
  };
}

/* Zusammenspiel: gestrichelter Pfeil vom ersten zum zweiten Bild, zweites Bild fährt beim Erreichen ein */
function duo(root, ruhig) {
  const d = $(root, '[data-lw="duo"]');
  if (!d || $(d, '.lw-duo_pfeil')) return;
  const items = $$(d, '.lw-duo_item');
  if (items.length < 2) return;
  const pfad = 'M10 100 C70 100 110 20 190 20';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'lw-duo_pfeil');
  svg.setAttribute('viewBox', '0 0 200 120');
  svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'absolute', left: '30%', top: '36%', width: '34%', zIndex: '3', overflow: 'visible', pointerEvents: 'none' });
  svg.innerHTML = `<path d="${pfad}" fill="none" stroke="${PLUM_HELL}" stroke-width="3" stroke-dasharray="4 7"/>` + (ruhig ? '' : `<circle r="6" fill="#fff"><animateMotion dur="2.6s" repeatCount="indefinite" path="${pfad}"/></circle>`);
  d.appendChild(svg);
  if (ruhig || !('IntersectionObserver' in window)) return;
  const zweites = items[1];
  Object.assign(zweites.style, { transform: 'translate(12%,8%)', opacity: '0', transition: 'transform 1.2s cubic-bezier(.16,1,.3,1), opacity 1.2s cubic-bezier(.16,1,.3,1)' });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { zweites.style.transform = 'none'; zweites.style.opacity = '1'; io.disconnect(); } }), { threshold: 0.3 });
  io.observe(d);
}
