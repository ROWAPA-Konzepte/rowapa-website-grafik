/* Profil (Header und Kernszene), zuerst auf «Anker».
   data-grafik="profil-szene"  Header: schräg stehendes Tablet [data-profil="tablet"]; die Teile [data-profil="teil"] erscheinen einmal
                               nacheinander. Kurze stumme Filme [data-profil="film"] laufen reihum, immer nur einer.
   data-grafik="profil"        Kernszene an der Section:
   - [data-profil="buehne"]    bleibt am Computer stehen, solange der Abschnitt läuft
   - [data-profil="weg"]       Raster mit je Phase einem Block [data-profil="schritt"] und einem Tablet [data-profil="schirm"].
                               Im Block: Titelzeile [data-profil="marke"] und Text [data-profil="text"].
                               Am Computer werden die drei Titelzeilen zum Faden (Zeitleiste), darunter wechseln links der Text und rechts
                               der Bildschirm. Ab 1.70.0 springt ein Klick auf eine Titelzeile zu ihrer Phase, und die Liste
                               [data-profil="punkte"] im Text entfällt, wenn das Fenster dafür zu niedrig ist.
   - [data-profil="teil"]      Teile eines Bildschirms, erscheinen nacheinander
   Ohne Skript, bei «Bewegung reduzieren» und auf dem Handy stehen Kopf und Tablet je Phase zusammen. */
import { reduziert, clamp, easeOut, lerp, takt, sichtbar } from './util.js';

/* Kurze stumme Filme: laden erst, wenn sie sichtbar sind; von mehreren läuft immer nur einer */
function filme(root) {
  const V = [...root.querySelectorAll('[data-profil="film"] video')];
  let i = -1, uhr = 0, an = false;
  V.forEach(v => { v.muted = v.loop = true; v.style.transition = 'opacity .6s'; });
  const zeige = n => {
    i = n % V.length;
    V.forEach((v, k) => {
      if (V.length > 1) v.style.opacity = k === i ? 1 : .7;
      if (k !== i) v.pause();
      else { const p = v.play(); if (p) p.catch(() => {}); }
    });
    clearTimeout(uhr);
    if (V.length > 1) uhr = setTimeout(() => zeige(i + 1), 4600);
  };
  return ein => {
    if (!V.length || ein === an) return;
    an = ein;
    if (ein) zeige(Math.max(i, 0)); else { clearTimeout(uhr); V.forEach(v => v.pause()); }
  };
}

function szene(el) {
  const tab = el.querySelector('[data-profil="tablet"]'), T = [...el.querySelectorAll('[data-profil="teil"]')];
  if (!tab || reduziert()) return;
  const spiel = filme(el), lage = (t => t === 'none' ? '' : t)(getComputedStyle(tab).transform);
  T.forEach(e => { e.style.opacity = 0; }); tab.style.opacity = 0;
  let t0 = 0, los = false;
  const lauf = t => {
    t0 = t0 || t;
    const s = (t - t0) / 1000, g = 1 - easeOut(clamp((s - .2) / 1.8, 0, 1));
    tab.style.opacity = clamp((s - .2) / .7, 0, 1);
    tab.style.transform = g ? `translate3d(0,${(48 * g).toFixed(1)}px,0) ${lage} rotateY(${(-14 * g).toFixed(2)}deg)` : '';
    T.forEach((e, i) => { const a = clamp((s - .8 - i * .25) / .8, 0, 1), u = 1 - easeOut(a); e.style.opacity = a; e.style.transform = u ? `translateY(${(24 * u).toFixed(1)}px)` : ''; });
    return s < 3;
  };
  sichtbar(el, s => { if (s && !los) { los = true; takt(lauf); } spiel(s); });
}

function kern(sec) {
  const wahl = n => sec.querySelector('[data-profil="' + n + '"]'), alle = n => [...sec.querySelectorAll('[data-profil="' + n + '"]')];
  const buehne = wahl('buehne'), weg = wahl('weg'), S = alle('schritt'), O = alle('schirm'), n = O.length, M = S.map(s => s.querySelector('[data-profil="marke"]') || s), K = M.map(m => m.querySelector('.pr-schritt_kopf') || m), X = S.map(s => s.querySelector('[data-profil="text"]'));
  if (!buehne || !weg || !n || S.length !== n || reduziert()) return;
  const T = O.map(o => [...o.querySelectorAll('[data-profil="teil"]')]), W = O.map(o => [...o.querySelectorAll('.pr-balken_wert')]), F = O.map(filme), A = O.map(o => [...o.querySelectorAll('.pr-antwort.is-an')]);
  W.flat().forEach(w => { w.style.transformOrigin = '0 50%'; });
  const L = M.map(s => { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: 0, right: 0, top: '-2px', height: '2px', background: '#A0C4DF', transformOrigin: '0 50%', transform: 'scaleX(0)' }); s.appendChild(d); return d; });
  /* Klick auf eine Titelzeile: unsichtbarer Knopf darüber, nur solange die Bühne stehen bleibt */
  const J = M.map((m, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', (m.querySelector('h3') || m).textContent.trim() + ' anzeigen');
    Object.assign(b.style, { position: 'absolute', left: 0, right: '32px', top: '-12px', bottom: '-12px', zIndex: 2, margin: 0, padding: 0, border: 0, borderRadius: '4px', background: 'none', cursor: 'pointer', display: 'none', outlineOffset: '4px' });
    b.addEventListener('click', () => { const q = sec.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (q.height - innerHeight) * (i + .64) / (n + .12), behavior: 'smooth' }); });
    b.addEventListener('focus', () => { b.style.outline = b.matches(':focus-visible') ? '2px solid #A0C4DF' : 'none'; });
    b.addEventListener('blur', () => { b.style.outline = 'none'; });
    ['pointerenter', 'pointerleave'].forEach((e, z) => b.addEventListener(e, () => { K[i].style.textDecoration = z ? '' : 'underline'; K[i].style.textDecorationColor = '#A0C4DF'; K[i].style.textUnderlineOffset = '6px'; }));
    m.appendChild(b); return b;
  }), U = X.map(e => e && e.querySelector('[data-profil="punkte"]'));
  let fest = false, Q = O.map(() => -1), da = false;
  const setze = (i, t, q) => {
    L[i].style.transform = `scaleX(${clamp(t, 0, 1).toFixed(3)})`;
    const kommt = i ? clamp((t + .02) / .1, 0, 1) : 1, weg = fest && i < n - 1 && q >= i + 1.09;
    O[i].style.opacity = fest ? (weg ? 0 : kommt.toFixed(2)) : 1;
    O[i].style.zIndex = i + 1;
    T[i].forEach((e, j) => {
      const a = clamp((t - .08 - j * .1) / .16, 0, 1), u = 1 - easeOut(a);
      e.style.opacity = a.toFixed(2); e.style.transform = u ? `translateY(${(18 * u).toFixed(1)}px)` : '';
    });
    W[i].forEach((w, j) => { w.style.transform = `scaleX(${easeOut(clamp((t - .18 - j * .06) / .25, 0, 1)).toFixed(3)})`; });
    A[i].forEach(e => { e.style.transition = 'background-color .4s,border-color .4s'; e.classList.toggle('is-an', t > .42); });
    const an = !fest || (q >= i - .02 && (i === n - 1 || q < i + 1));
    K[i].style.transition = 'opacity .4s'; K[i].style.opacity = an ? 1 : .6;
    if (X[i]) { /* links steht immer nur der Text der laufenden Phase */
      const a = !fest ? 1 : Math.min(i ? clamp((q - i + .02) / .1, 0, 1) : 1, i < n - 1 ? 1 - clamp((q - i - .9) / .1, 0, 1) : 1);
      X[i].style.opacity = a.toFixed(2); X[i].style.visibility = a ? '' : 'hidden';
      X[i].style.transform = fest && a < 1 ? `translateY(${((q < i + .5 ? 16 : -16) * (1 - a)).toFixed(1)}px)` : '';
    }
    F[i](da && t > .05 && !weg && O[i].getBoundingClientRect().top < innerHeight && O[i].getBoundingClientRect().bottom > 0);
  };
  const ziel = i => {
    if (fest) return clamp(-sec.getBoundingClientRect().top / (sec.offsetHeight - innerHeight), 0, 1) * (n + .12) + .001 - i;
    return clamp((innerHeight * .82 - O[i].getBoundingClientRect().top) / (innerHeight * .6), 0, 1);
  };
  const lauf = () => {
    O.forEach((o, i) => { const z = ziel(i); Q[i] = Q[i] === -1 ? z : lerp(Q[i], z, .16); setze(i, Q[i], Q[i] + i); });
    return da;
  };
  const KEYS = ['position', 'top', 'height', 'display', 'flexDirection', 'justifyContent', 'boxSizing', 'paddingTop', 'paddingBottom'];
  const bauen = () => {
    sec.style.height = ''; KEYS.forEach(k => { buehne.style[k] = ''; });
    ['gridTemplateColumns', 'gridTemplateRows', 'rowGap', 'columnGap'].forEach(k => { weg.style[k] = ''; });
    const titel = weg.previousElementSibling; if (titel) titel.style.marginBottom = '';
    [...M, ...X.filter(Boolean), ...O].forEach(e => { ['gridArea', 'width', 'justifySelf', 'transform', 'transformOrigin', 'marginLeft'].forEach(k => { e.style[k] = ''; }); });
    S.forEach(s => { s.style.display = ''; }); L.forEach(d => { d.style.right = 0; });
    O.forEach(o => { o.firstElementChild.style.minHeight = o.firstElementChild.style.display = ''; });
    J.forEach(b => { b.style.display = 'none'; }); U.forEach(e => { if (e) e.style.display = ''; });
    sec.style.overflow = 'clip'; fest = false; Q = O.map(() => -1);
    if (innerWidth < 992) return;
    /* zwölf Spalten: oben je vier für die Titelzeilen, darunter vier für den Text und acht für das Tablet */
    const B = 960, G = 32, breit = weg.offsetWidth, rechts = (breit - G * 11) / 12 * 8 + G * 7 - 16;
    weg.style.gridTemplateColumns = 'repeat(12,minmax(0,1fr))'; weg.style.columnGap = G + 'px'; weg.style.rowGap = '28px';
    if (titel) titel.style.marginBottom = '28px';
    S.forEach((s, i) => { s.style.display = 'contents'; M[i].style.gridArea = `1/${i * 4 + 1}/2/${i * 4 + 5}`; if (X[i]) X[i].style.gridArea = '2/1/3/5'; if (i < n - 1) L[i].style.right = -G + 'px'; });
    O.forEach(o => { Object.assign(o.style, { gridArea: '2/5/3/13', width: B + 'px' }); });
    const hs = Math.max(...O.map(o => o.offsetHeight)), hk = Math.max(...M.map(s => s.offsetHeight)), text = () => Math.max(...X.map(x => x ? x.offsetHeight : 0)), ht = titel ? titel.offsetHeight + 28 : 0;
    const frei = innerHeight - 72 - 24 - ht - hk - 28 - 24, k = Math.min(frei / hs, rechts / B, 1.1);
    let hx = text();
    if (hx > frei) { U.forEach(e => { if (e) e.style.display = 'none'; }); hx = text(); }
    if (k < .5 || hx > frei) { /* zu niedrig: Text und Tablet je Phase nebeneinander, nichts bleibt stehen */
      ['gridTemplateColumns', 'rowGap', 'columnGap'].forEach(e => { weg.style[e] = ''; }); if (titel) titel.style.marginBottom = '';
      U.forEach(e => { if (e) e.style.display = ''; });
      S.forEach(s => { s.style.display = ''; }); L.forEach(d => { d.style.right = 0; });
      [...M, ...X.filter(Boolean), ...O].forEach(e => { e.style.gridArea = e.style.width = ''; }); return;
    }
    fest = true; J.forEach(b => { b.style.display = 'block'; });
    weg.style.gridTemplateRows = hk + 'px ' + Math.round(Math.max(hs * k, hx)) + 'px';
    O.forEach(o => {
      Object.assign(o.style, { justifySelf: 'start', marginLeft: Math.round(16 + rechts - B * k) + 'px', transformOrigin: '0 0', transform: `scale(${k.toFixed(4)})` });
      const t = o.firstElementChild; t.style.minHeight = hs + 'px'; t.style.display = 'grid';
    });
    sec.style.height = Math.round(innerHeight * (1 + n * .95)) + 'px';
    Object.assign(buehne.style, { position: 'sticky', top: '0', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: '72px', paddingBottom: '0' });
  };
  bauen();
  let breite = innerWidth, hoch = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== breite || (innerWidth >= 992 && innerHeight !== hoch)) { breite = innerWidth; hoch = innerHeight; bauen(); lauf(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bauen(); lauf(); });
  lauf();
  sichtbar(sec, s => { const vor = da; da = s; if (s && !vor) takt(lauf); else if (!s) F.forEach(f => f(false)); }, '100px');
}

export function profil(el, art) {
  if (art === 'profil-szene') szene(el);
  else if (art === 'profil') kern(el);
}
