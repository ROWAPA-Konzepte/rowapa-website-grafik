/* Film (ab 1.66.0): läuft direkt auf der Seite, ohne fremden Player. data-grafik="film" am Feld, data-film-src = Adresse des ganzen Films (MP4).
   - video[data-film="bild"]    zeigt zuerst das Standbild (poster) und, sobald es im Bild ist, die stumme Vorschau (src)
   - [data-film="start"]        (Button oder Link) startet den ganzen Film mit Ton und Bedienleiste
   Links auf die Section (z. B. <a href="#film">) starten den Film ebenfalls. Der ganze Film lädt erst beim Start. */
import { reduziert, sichtbar } from './util.js';

export function film(el) {
  const v = el.querySelector('[data-film="bild"]'), b = el.querySelector('[data-film="start"]'), src = el.getAttribute('data-film-src');
  if (!v || !b || !src) return;
  const vorschau = v.getAttribute('src'), sec = el.closest('section');
  let laeuft = false, da = false;
  const leise = () => { if (laeuft || reduziert()) return; if (da) { v.muted = true; v.loop = true; const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  sichtbar(el, s => { da = s; leise(); }, '-15% 0px');
  const start = () => {
    if (laeuft) return;
    laeuft = true;
    v.pause(); v.loop = false; v.muted = false; v.controls = true; v.preload = 'auto'; v.src = src;
    b.style.display = 'none';
    const p = v.play(); if (p) p.catch(() => {});
    v.focus({ preventScroll: true });
  };
  b.addEventListener('click', e => { e.preventDefault(); start(); });
  b.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); start(); } });
  v.addEventListener('ended', () => {
    if (!laeuft) return;
    laeuft = false; v.controls = false; v.muted = true; b.style.display = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    v.src = vorschau || ''; leise();
  });
  if (sec && sec.id) document.querySelectorAll('a[href="#' + sec.id + '"]').forEach(a => a !== b && a.addEventListener('click', start));
}
