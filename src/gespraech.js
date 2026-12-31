/* Gespräch (Runde 230, Entscheid 706): Ein Verkaufsgespräch entsteht beim Lesen, Satz für Satz. Auf /fit-for-sales.
   data-grafik="gespraech" am Rahmen (gespraech_layout), darin
     [data-gespraech="satz"]    Sprechblase; erscheint, sobald sie im unteren Fünftel des Bildschirms ist
     [data-gespraech="notiz"]   Randnotiz «Warum das wirkt»; kommt gleich nach dem Satz in derselben Reihe
     [data-gespraech="phase"]   Termin, Gespräch, Abschluss
     [data-gespraech="marke"]   die drei Links links, gleiche Reihenfolge; der aktuelle erhält is-aktiv und aria-current; Klick führt zur Phase
   data-abstand = Millisekunden zwischen zwei Sätzen (Standard 360). Wer schnell scrollt, sieht die Sätze trotzdem nacheinander.
   Jeder Satz erscheint einmal und bleibt stehen. Titel, «Das übst Du» und Studien stehen immer sofort da.
   Ohne Skript und bei «Bewegung reduzieren» ist alles sichtbar. Gehört in index.js zu BEDIENUNG (prüft «Bewegung reduzieren» selbst). */
import { reduziert, zahl } from './util.js';

export function gespraech(el) {
  const alle = n => [...el.querySelectorAll(`[data-gespraech="${n}"]`)];
  const S = alle('satz'), P = alle('phase'), M = alle('marke'), D = zahl(el, 'data-abstand', 360);

  /* Wo bin ich? Die Marke links folgt der Phase, die den oberen Drittel des Bildschirms füllt. */
  let akt = -1, wartet = false;
  const lage = () => {
    wartet = false;
    let i = 0;
    P.forEach((p, n) => { if (p.getBoundingClientRect().top < innerHeight * .45) i = n; });
    if (i === akt) return;
    akt = i;
    M.forEach((m, n) => { m.classList.toggle('is-aktiv', n === i); if (n === i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(lage); } }, { passive: true });
  lage();

  /* Klick auf eine Marke: Die Phase beginnt auf der Höhe des stehenden Titels, nicht am Bildschirmrand (geht dem Rollen von Webflow vor) */
  const L = M[0] && M[0].parentElement.parentElement;
  M.forEach((m, n) => m.addEventListener('click', e => {
    if (!P[n]) return;
    e.preventDefault(); e.stopPropagation();
    scrollTo({ top: scrollY + P[n].getBoundingClientRect().top - (parseFloat(getComputedStyle(L).top) || 96), behavior: reduziert() ? 'auto' : 'smooth' });
  }));

  if (reduziert()) return;
  /* Was beim Start schon im Bild oder darüber steht, bleibt stehen */
  const offen = S.filter(s => s.getBoundingClientRect().top > innerHeight * .8);
  if (!offen.length) return;
  const mit = s => { const n = s.parentElement.querySelector('[data-gespraech="notiz"]'); return n ? [s, n] : [s]; };
  const recht = s => getComputedStyle(s).justifySelf === 'end';
  offen.forEach(s => mit(s).forEach((e, n) => {
    e.style.opacity = '0';
    e.style.transform = n ? 'translateX(-.75rem)' : 'translateY(.75rem) scale(.97)';
    if (!n) e.style.transformOrigin = recht(s) ? '100% 100%' : '0 100%';
    e.style.transition = `opacity .38s ease ${n * 260}ms, transform .45s cubic-bezier(.2,.8,.2,1) ${n * 260}ms`;
  }));
  const zeig = s => mit(s).forEach(e => { e.style.opacity = ''; e.style.transform = ''; });
  let reihe = [], uhr = 0;
  const weiter = () => {
    uhr = 0;
    /* Was schon über dem Bildschirm liegt (Sprung nach unten), steht sofort da */
    reihe = reihe.filter(s => { if (s.getBoundingClientRect().bottom < 0) { zeig(s); return false; } return true; });
    const s = reihe.shift();
    if (!s) return;
    zeig(s);
    uhr = setTimeout(weiter, reihe.length > 1 ? D / 2 : D); /* warten mehrere Sätze, geht es schneller */
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      io.unobserve(e.target); reihe.push(e.target);
    });
    reihe.sort((a, b) => S.indexOf(a) - S.indexOf(b));
    if (reihe.length && !uhr) weiter();
  }, { rootMargin: '0px 0px -18% 0px' });
  offen.forEach(s => io.observe(s));
  /* Beim Drucken steht alles da */
  addEventListener('beforeprint', () => offen.forEach(zeig));
}
