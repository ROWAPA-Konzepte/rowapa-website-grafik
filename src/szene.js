/* Filmszene im Foto von «Warum» (ab 1.86.0, Entscheid 547): data-grafik="szene" auf einem <video muted playsinline preload="none">, das deckungsgleich
   über dem Foto liegt. data-start nennt das Element, das ganz im Bild sein muss (zum Beispiel die Karten). Der Film läuft einmal (ab 1.95.0 mit data-tempo schneller oder langsamer, 1 = Original) und bleibt
   auf dem letzten Bild stehen. Wer den Abschnitt verlässt und zurückkommt, sieht ihn erneut. Auf dem Handy und bei «Bewegung reduzieren» bleibt das Foto. */
import { reduziert, sichtbar, zahl } from './util.js';

export function szene(v) {
  if (reduziert() || matchMedia('(max-width:767px)').matches) return;
  const ab = document.querySelector(v.getAttribute('data-start')) || v;
  let da = false, lief = false, uhr = 0;
  const tempo = zahl(v, 'data-tempo', 1);
  v.muted = true; v.loop = false; v.removeAttribute('autoplay');
  v.style.opacity = 0; v.style.transition = 'opacity .5s ease';
  const spiele = () => { lief = true; v.playbackRate = tempo; const p = v.play(); if (p) p.then(() => { v.style.opacity = 1; }).catch(() => { lief = false; }); };
  const pruefe = () => {
    const r = ab.getBoundingClientRect(), bereit = r.bottom < innerHeight + 24 && r.bottom > innerHeight * .3;
    if (da && bereit && !lief && !uhr) uhr = setTimeout(() => { uhr = 0; if (da) spiele(); }, 700);
  };
  addEventListener('scroll', pruefe, { passive: true });
  sichtbar(v, s => {
    da = s;
    if (s) { v.preload = 'auto'; pruefe(); return; }
    clearTimeout(uhr); uhr = 0;
    if (lief) { v.pause(); v.style.opacity = 0; v.currentTime = 0; lief = false; }
  });
}
