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
   Klick auf [data-film="start"], vorher wird nichts an den Anbieter übertragen. */
export function einbettung(el) {
  const b = el.querySelector('[data-film="start"]'), src = el.getAttribute('data-film-src');
  if (!b || !src) return;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  b.addEventListener('click', e => {
    e.preventDefault();
    if (el.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=1&rel=0&playsinline=1';
    f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true;
    f.title = b.getAttribute('aria-label') || b.textContent.trim() || 'Film';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    Object.assign(f.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', border: '0', zIndex: '3', background: '#111d2c' });
    el.append(f); f.focus();
  });
}
