/* Filmliste (ab 2.16.0, Runde 233): Die acht Praxistipps auf «Wissen» öffnen im selben Abschnitt, die Seite rollt nicht.
   data-grafik="filmliste" am Raster der Karten, data-quelle="#rowapa-tv" = Abschnitt, aus dem Filmadresse und Beschreibung kommen (CMS).
   Karten tragen data-ziel (Name des Films), die Einträge der Quelle data-name und data-film-src.
   Computer: links der Film, rechts alle Filme als Liste, gleiche Höhe wie vorher. Handy: Der Film öffnet unter der angetippten Reihe.
   Schliessen mit «Alle Filme zeigen», mit Esc oder mit «Zurück» im Browser. Der Film lädt erst nach dem Klick, es läuft immer nur einer. */
import { filmStoppen } from './film.js';

const CSS = `.rg-fl{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) clamp(15rem,24vw,22rem);column-gap:clamp(1.25rem,2.4vw,2.5rem);z-index:2}
.rg-fl_buehne{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:0;min-width:0}
.rg-fl video{display:block;width:100%;height:auto;max-height:100%;aspect-ratio:16/9;background:#111D2C;border-radius:6px;object-fit:contain}
.rg-fl_rand{display:flex;flex-direction:column;min-height:0}
.rg-fl_liste{flex:1 1 auto;overflow:auto;border-top:1px solid #1d314933}
.rg-fl_film{display:flex;justify-content:space-between;align-items:center;gap:1rem;width:100%;min-height:clamp(2.5rem,6.6svh,3.5rem);padding:0 .25rem 0 1rem;border:0;border-bottom:1px solid #1d314924;border-left:3px solid transparent;background:none;color:#1D3149;font:inherit;font-size:1.0625rem;line-height:1.35;text-align:left;cursor:pointer}
.rg-fl_film:hover{color:#AA1351}.rg-fl_film[aria-current]{border-left-color:#AA1351;background:#fff;font-weight:600}
.rg-fl_film span:last-child{flex:none;color:#4A5A70;font-size:.9375rem;font-weight:400}
.rg-fl_zu{align-self:flex-start;margin-top:clamp(.5rem,1.6svh,1rem);min-height:2.75rem;padding:0;border:0;background:none;color:#1D3149;font:inherit;font-size:1.0625rem;font-weight:600;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}.rg-fl_zu:hover{color:#AA1351}
.rg-fl_ende{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;align-items:center;align-content:center;border-radius:6px;background:#1d3149e6}
.rg-fl_ende button{min-height:2.75rem;padding:.5rem 1.25rem;border:1px solid #fff;border-radius:4px;background:none;color:#fff;font:inherit;font-size:1.0625rem;font-weight:600;cursor:pointer}.rg-fl_ende button:first-child{border-color:#AA1351;background:#AA1351}
.rg-fl-hand{grid-column:1/-1;position:relative}.rg-fl-hand video{display:block;width:100%;aspect-ratio:16/9;background:#111D2C;border-radius:6px}`;

export function filmliste(el) {
  const Q = document.querySelector(el.getAttribute('data-quelle') || '#rowapa-tv'), K = [...el.querySelectorAll('[data-ziel]')];
  const F = K.map(k => {
    const q = Q && Q.querySelector(`[data-name="${CSS_(k.getAttribute('data-ziel'))}"]`), t = k.querySelector('.tipp_titel'), d = k.querySelector('.tipp_dauer'), b = k.querySelector('img');
    return { k, src: q && q.getAttribute('data-film-src'), titel: t ? t.textContent.trim() : '', dauer: d ? d.textContent.trim() : '', bild: b && (b.currentSrc || b.src) };
  }).filter(f => f.src);
  if (!F.length) return;
  if (!document.getElementById('rg-filmliste')) { const s = document.createElement('style'); s.id = 'rg-filmliste'; s.textContent = CSS; document.head.append(s); }
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  let feld = null, jetzt = -1, video = null, verlauf = false;
  const mach = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; if (t === 'button') e.type = 'button'; return e; };
  const neuesVideo = f => {
    const v = mach('video');
    Object.assign(v, { controls: true, playsInline: true, preload: 'auto', poster: f.bild || '', src: f.src });
    v.setAttribute('aria-label', 'Film: ' + f.titel);
    return v;
  };
  const stopp = () => { if (video) { video.pause(); video.removeAttribute('src'); video.load(); video.remove(); video = null; } };
  const spielen = v => { const p = v.play(); if (p) p.catch(() => {}); };
  const zu = (vonZurueck) => {
    if (!feld) return;
    const f = F[jetzt];
    stopp(); feld.remove(); feld = null; jetzt = -1;
    [...el.children].forEach(c => { c.style.visibility = ''; });
    if (f) f.k.focus({ preventScroll: true });
    if (verlauf && !vonZurueck) { verlauf = false; history.back(); } else verlauf = false;
  };
  const ende = (buehne, n) => {
    const e = mach('div', 'rg-fl_ende'), a = mach('button', '', 'Nächster Tipp'), b = mach('button', '', 'Noch einmal');
    a.onclick = () => auf((n + 1) % F.length); b.onclick = () => { e.remove(); spielen(video); };
    e.append(a, b); buehne.append(e); a.focus({ preventScroll: true });
  };
  const auf = n => {
    const f = F[n], hand = innerWidth < 992;
    filmStoppen(() => { if (video) video.pause(); });
    if (hand) {
      if (feld) { stopp(); feld.remove(); feld = null; }
      jetzt = n;
      const zeile = f.k.closest('[role="listitem"]') || f.k, liste = zeile.parentElement, G = [...liste.children], i = G.indexOf(zeile), y = zeile.getBoundingClientRect().top;
      const sp = getComputedStyle(liste).gridTemplateColumns.split(' ').length || 1, hinter = G[Math.min(G.length, (Math.floor(i / sp) + 1) * sp) - 1];
      feld = mach('div', 'rg-fl-hand'); video = neuesVideo(f); feld.append(video); hinter.after(feld);
      const z = mach('button', 'rg-fl_zu', 'Film schliessen'); z.onclick = () => zu(); feld.append(z);
      scrollBy({ top: zeile.getBoundingClientRect().top - y, behavior: 'instant' });
      const r = video.getBoundingClientRect(); if (r.bottom > innerHeight - 12) scrollBy({ top: Math.min(r.bottom - innerHeight + 12, r.top - 90), behavior: 'smooth' });
    } else {
      if (!feld) {
        feld = mach('div', 'rg-fl');
        const b = mach('div', 'rg-fl_buehne'), r = mach('div', 'rg-fl_rand'), l = mach('div', 'rg-fl_liste'), z = mach('button', 'rg-fl_zu', 'Alle Filme zeigen');
        F.forEach((x, i) => { const k = mach('button', 'rg-fl_film'); k.append(mach('span', '', x.titel), mach('span', '', x.dauer)); k.onclick = () => auf(i); l.append(k); });
        z.onclick = () => zu(); r.append(l, z); feld.append(b, r);
        [...el.children].forEach(c => { c.style.visibility = 'hidden'; });
        el.append(feld);
      }
      jetzt = n; stopp();
      const b = feld.querySelector('.rg-fl_buehne'); b.replaceChildren();
      video = neuesVideo(f); b.append(video);
      feld.querySelectorAll('.rg-fl_film').forEach((k, i) => { if (i === n) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
      video.addEventListener('ended', () => ende(b, n));
    }
    if (!verlauf) { verlauf = true; history.pushState({ rgFilm: 1 }, ''); }
    spielen(video); video.focus({ preventScroll: true });
  };
  F.forEach((f, n) => {
    f.k.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); auf(n); }, true);
    f.k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); auf(n); } }, true);
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && feld) { e.preventDefault(); zu(); } });
  addEventListener('popstate', () => { if (feld) zu(true); });
  addEventListener('resize', () => { if (feld && feld.classList.contains('rg-fl') !== innerWidth >= 992) zu(); });
}
function CSS_(t) { return window.CSS && window.CSS.escape ? window.CSS.escape(t || '') : t; }
