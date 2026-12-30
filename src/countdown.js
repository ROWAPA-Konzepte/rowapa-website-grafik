/* Countdown (ab 2.0.0), auf der CAS-Seite: data-grafik="countdown" data-bis="2027-02-04T23:59:59+01:00".
   [data-zeit="tage|stunden|minuten|sekunden"] zeigen die Restzeit. [data-zeit="laeuft"] ist sichtbar, solange die Frist läuft,
   [data-zeit="vorbei"] erst danach. Das Datum steht nur in Webflow (Element auswählen, Einstellungen, data-bis). */
import { sichtbar } from './util.js';

export function countdown(el) {
  const ziel = Date.parse(el.getAttribute('data-bis'));
  const a = n => [...el.querySelectorAll(`[data-zeit="${n}"]`)];
  const laeuft = a('laeuft'), vorbei = a('vorbei'), F = { tage: a('tage'), stunden: a('stunden'), minuten: a('minuten'), sekunden: a('sekunden') };
  const zeig = (L, an) => L.forEach(x => { x.style.display = an ? '' : 'none'; });
  let uhr = 0;
  const tick = () => {
    const r = Math.floor((ziel - Date.now()) / 1000);
    if (!(r >= 0)) { zeig(laeuft, false); vorbei.forEach(x => { x.style.display = 'block'; }); clearInterval(uhr); return; }
    const w = { tage: Math.floor(r / 86400), stunden: Math.floor(r / 3600) % 24, minuten: Math.floor(r / 60) % 60, sekunden: r % 60 };
    for (const n in w) F[n].forEach(x => { const t = n === 'tage' ? String(w[n]) : String(w[n]).padStart(2, '0'); if (x.textContent !== t) x.textContent = t; });
  };
  el.setAttribute('role', 'timer'); el.setAttribute('aria-live', 'off');
  zeig(vorbei, false); tick();
  sichtbar(el, s => { clearInterval(uhr); if (s) { tick(); uhr = setInterval(tick, 1000); } }, '10% 0px');
}
