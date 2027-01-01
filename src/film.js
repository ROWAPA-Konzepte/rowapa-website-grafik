/* Film (ab 1.66.0): läuft direkt auf der Seite, ohne fremden Player. data-grafik="film" am Feld, data-film-src = Adresse des ganzen Films (MP4).
   - video[data-film="bild"]    zeigt zuerst das Standbild (poster) und, sobald es im Bild ist, die stumme Vorschau (src)
   - [data-film="start"]        (Button oder Link) startet den ganzen Film mit Ton und Bedienleiste
   Links auf die Section (z. B. <a href="#film">) starten den Film ebenfalls. Der ganze Film lädt erst beim Start.
   ab 1.78.0 ohne Sprung am Anfang: Der Film liegt als eigene Ebene genau über der Vorschau und blendet erst ein, wenn er wirklich läuft.
   Der Klick auf «Start» rollt die Seite nicht mehr (der Knopf ist ein Link auf die Section, Webflow scrollte mit).
   Das Standbild muss das erste Bild der Vorschau sein, und die Vorschau darf keinen Schnitt enthalten. */
import { reduziert, sichtbar } from './util.js';

export function film(el) {
  const v = el.querySelector('[data-film="bild"]'), b = el.querySelector('[data-film="start"]'), src = el.getAttribute('data-film-src');
  if (!v || !b || !src) return;
  const sec = el.closest('section');
  let laeuft = false, da = false, f = null;
  const leise = () => { if (laeuft || reduziert()) return; if (da) { v.muted = true; v.loop = true; const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  sichtbar(el, s => { da = s; leise(); }, '-15% 0px');
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const ende = () => {
    if (!f) return;
    const alt = f; f = null; laeuft = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    alt.style.opacity = '0'; b.style.visibility = ''; b.style.opacity = ''; b.style.pointerEvents = '';
    setTimeout(() => { alt.removeAttribute('src'); alt.load(); alt.remove(); }, 450);
    leise();
  };
  const start = () => {
    if (laeuft) return;
    laeuft = true;
    f = document.createElement('video');
    f.controls = true; f.playsInline = true; f.preload = 'auto'; f.className = v.className;
    f.setAttribute('aria-label', v.getAttribute('aria-label') || 'Film');
    Object.assign(f.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', transition: 'opacity .4s', zIndex: '2' });
    b.style.transition = 'opacity .4s'; b.style.opacity = '.55'; b.style.pointerEvents = 'none';
    const film = f, zeig = () => { if (film !== f) return; film.style.opacity = '1'; b.style.opacity = '0'; setTimeout(() => { if (film === f) { b.style.visibility = 'hidden'; v.pause(); } }, 450); };
    f.addEventListener('playing', zeig, { once: true });
    f.addEventListener('ended', ende);
    f.addEventListener('error', () => { if (film === f) zeig(); });
    f.src = src;
    el.appendChild(f);
    const p = f.play(); if (p) p.catch(zeig);
    f.focus({ preventScroll: true });
  };
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); start(); });
  b.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); start(); } });
  if (sec && sec.id) document.querySelectorAll('a[href="#' + sec.id + '"]').forEach(a => a !== b && a.addEventListener('click', start));
}

/* Einbettung (ab 2.0.0): data-grafik="einbettung" data-film-src="https://www.youtube-nocookie.com/embed/…". Das fremde Fenster lädt erst beim
   Klick auf [data-film="start"], vorher wird nichts an den Anbieter übertragen.
   ab 2.7.0 auch für eigene Filme: Endet die Adresse auf .mp4, läuft der Film direkt auf der Seite, mit Ton und Bedienleiste, ohne fremden Anbieter.
   Er lädt erst beim Klick, das Bild im Feld bleibt stehen, bis der Film läuft. Am Schluss kommt das Bild zurück.
   Es läuft immer nur ein Film: Startet ein zweiter oder wechselt die Tafel (auswahl), stoppt der erste.
   data-film-untertitel = Adresse einer Untertiteldatei (WebVTT, darf auf .txt enden). Jeder Film läuft zuerst ohne Untertitel.
   Gibt es eine Datei, steht oben rechts im Film ein Knopf zum Ein- und Ausschalten (ab 2.7.1), dazu das Menü des Browsers. */
let stopp = null;
/* ab 2.16.0: Auch die Filmliste meldet ihren Film hier an, damit auf der Seite immer nur einer läuft */
export function filmStoppen(neu = null) { const s = stopp; stopp = null; if (s) s(); stopp = neu; }

export function einbettung(el) {
  const b = el.querySelector('[data-film="start"]'), src = el.getAttribute('data-film-src');
  if (!b || !src) return;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  if (/\.mp4($|\?)/i.test(src)) return eigen(el, b, src);
  b.addEventListener('click', e => {
    e.preventDefault();
    if (el.querySelector('iframe')) return;
    if (stopp) stopp();
    const f = document.createElement('iframe');
    f.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=1&rel=0&playsinline=1';
    f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true;
    f.title = b.getAttribute('aria-label') || b.textContent.trim() || 'Film';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    Object.assign(f.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', border: '0', zIndex: '3', background: '#111d2c' });
    el.append(f); f.focus();
  });
}

function eigen(el, b, src) {
  let f = null, url = null, ut = null;
  const zu = () => {
    if (!f) return;
    const alt = f; f = null; if (stopp === zu) stopp = null;
    if (document.fullscreenElement === alt) document.exitFullscreen().catch(() => {});
    if (ut) { ut.remove(); ut = null; }
    alt.pause(); alt.style.opacity = '0'; b.style.opacity = ''; b.style.pointerEvents = '';
    setTimeout(() => { alt.removeAttribute('src'); alt.load(); alt.remove(); if (url) { URL.revokeObjectURL(url); url = null; } }, 400);
  };
  const text = async film => {
    const adr = el.getAttribute('data-film-untertitel');
    if (!adr) return;
    try {
      const r = await fetch(adr); if (!r.ok) return;
      url = URL.createObjectURL(new Blob([await r.text()], { type: 'text/vtt' }));
      const t = document.createElement('track'); t.kind = 'subtitles'; t.srclang = 'de'; t.label = 'Deutsch'; t.src = url;
      film.append(t);
      const spur = t.track; spur.mode = 'disabled';
      if (film !== f) return;
      const k = ut = document.createElement('button'); k.type = 'button';
      const stand = () => { const an = spur.mode === 'showing'; k.textContent = an ? 'Untertitel aus' : 'Untertitel ein'; k.setAttribute('aria-pressed', an); };
      Object.assign(k.style, { position: 'absolute', top: '.75rem', right: '.75rem', zIndex: '4', minHeight: '2.75rem', padding: '0 1rem', border: '0', borderRadius: '4px', background: 'rgba(17,29,44,.78)', color: '#fff', fontFamily: 'inherit', fontWeight: '600', fontSize: '.9375rem', lineHeight: '1.2', cursor: 'pointer' });
      k.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); spur.mode = spur.mode === 'showing' ? 'disabled' : 'showing'; stand(); });
      film.textTracks.addEventListener?.('change', stand);
      stand(); el.append(k);
    } catch (e) { /* ohne Untertitel läuft der Film trotzdem */ }
  };
  const auf = () => {
    if (f) return;
    if (stopp) stopp();
    stopp = zu;
    const film = f = document.createElement('video');
    film.controls = true; film.playsInline = true; film.preload = 'auto';
    film.setAttribute('controlslist', 'nodownload');
    film.setAttribute('aria-label', b.getAttribute('aria-label') || 'Film');
    Object.assign(film.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'contain', background: '#111d2c', opacity: '0', transition: 'opacity .35s', zIndex: '3' });
    b.style.transition = 'opacity .35s'; b.style.opacity = '.55'; b.style.pointerEvents = 'none';
    const zeig = () => { if (film === f) film.style.opacity = '1'; };
    film.addEventListener('playing', zeig, { once: true });
    film.addEventListener('ended', zu);
    film.addEventListener('error', zeig);
    text(film);
    film.src = src;
    el.append(film);
    const p = film.play(); if (p) p.catch(zeig);
    film.focus({ preventScroll: true });
  };
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); auf(); });
  b.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); auf(); } });
  el.addEventListener('film-stopp', zu);
}
