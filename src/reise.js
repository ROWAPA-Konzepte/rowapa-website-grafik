/* Reise (ab 1.63.0): geführte Schritte mit Bild oder Kurzfilm, zuerst auf Anker und Segel.
   data-grafik="reise" an der Section. Darin:
   - [data-reise="schritt"]  ein Schritt (Text und Bildschirm), data-kapitel="Suchen" für die Kapitelzeile
   - [data-reise="kapitel"]  leeres Feld: hier entstehen Kapitelzeile und Fortschritt
   - [data-reise="steuer"]   leeres Feld: hier entstehen «Zurück», Zähler und «Weiter»
   Am Computer bleibt der Abschnitt beim Scrollen stehen und wechselt die Schritte, wenn er in die Fensterhöhe passt;
   sonst und auf Tablet und Handy wechseln die Knöpfe (auf dem Handy stehen sie über dem Text). Ohne Skript stehen alle Schritte untereinander.
   Links mit data-reise-ziel="4" führen zum vierten Schritt. */
import { reduziert, clamp } from './util.js';

/* Farben nur aus der CI-Palette (ab 1.64.0): aktiv in Sea Cliff, ruhig in Weiss mit 64 % */
const HELL = '#A0C4DF', LEISE = 'rgba(255,255,255,.64)';
const zwei = n => String(n).padStart(2, '0');

export function reise(sec) {
  const S = [...sec.querySelectorAll('[data-reise="schritt"]')], n = S.length;
  if (n < 2) return;
  const buehne = sec.querySelector('[data-reise="buehne"]'), liste = S[0].parentElement;
  const kopf = sec.querySelector('[data-reise="kapitel"]'), steuer = sec.querySelector('[data-reise="steuer"]');
  const ruhig = reduziert(), heim = steuer && steuer.parentElement;
  const kap = S.map(s => s.getAttribute('data-kapitel') || ''), namen = kap.filter((k, i) => k && kap.indexOf(k) === i);
  let akt = -1, klebt = false, marken = [], balken = [], zahl = null, knoepfe = [];

  if (kopf) {
    const z = document.createElement('div'), f = document.createElement('div');
    Object.assign(z.style, { display: 'flex', flexWrap: 'wrap', gap: '.5rem 1.5rem' });
    /* ab 1.80.1: hat jeder Schritt einen eigenen Namen, steht er ab 768 px genau über seinem Balken */
    if (namen.length === n) {
      const breit = matchMedia('(min-width: 768px)');
      const legen = () => Object.assign(z.style, breit.matches ? { display: 'grid', gridTemplateColumns: 'repeat(' + n + ', minmax(0, 1fr))', gap: '4px', justifyItems: 'start' } : { display: 'flex', gridTemplateColumns: '', gap: '.5rem 1.5rem' });
      legen(); breit.addEventListener('change', legen);
    }
    marken = namen.map(k => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = k;
      Object.assign(b.style, { font: 'inherit', fontSize: '.75rem', fontWeight: '800', letterSpacing: '.14em', textTransform: 'uppercase', color: LEISE, background: 'none', border: '0', padding: '.75rem 0', cursor: 'pointer', transition: 'color .3s' });
      b.addEventListener('click', () => zu(kap.indexOf(k)));
      z.appendChild(b); return b;
    });
    Object.assign(f.style, { display: 'flex', gap: '4px' });
    f.setAttribute('aria-hidden', 'true');
    balken = S.map(() => {
      const i = document.createElement('i');
      Object.assign(i.style, { flex: '1', height: '3px', borderRadius: '2px', background: 'rgba(160,196,223,.2)', transition: 'background .3s' });
      f.appendChild(i); return i;
    });
    kopf.append(z, f);
  }
  if (steuer) {
    const knopf = (t, l, d) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', l);
      Object.assign(b.style, { font: 'inherit', fontSize: '.75rem', fontWeight: '800', letterSpacing: '.12em', textTransform: 'uppercase', color: '#fff', background: 'rgba(160,196,223,.1)', border: '0', borderRadius: '4px', boxShadow: 'inset 0 0 0 1px rgba(160,196,223,.24)', padding: '0 1.2rem', minHeight: '44px', cursor: 'pointer' });
      b.addEventListener('click', () => zu(akt + d));
      return b;
    };
    zahl = document.createElement('span');
    zahl.setAttribute('aria-live', 'polite');
    Object.assign(zahl.style, { fontSize: '.75rem', fontWeight: '800', letterSpacing: '.14em', color: LEISE, minWidth: '4.5em', textAlign: 'center' });
    knoepfe = [knopf('← Zurück', 'Vorheriger Schritt', -1), knopf('Weiter →', 'Nächster Schritt', 1)];
    steuer.append(knoepfe[0], zahl, knoepfe[1]);
  }

  buehne.style.scrollMarginTop = '48px';
  liste.style.display = 'grid';
  S.forEach(s => Object.assign(s.style, { gridArea: '1 / 1', transition: ruhig ? 'none' : 'opacity .35s, visibility .35s' }));

  const filme = i => S.forEach((s, j) => s.querySelectorAll('video').forEach(v => {
    v.muted = true;
    if (j === i && !ruhig && sichtbar) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }));
  const zeige = i => {
    if (i === akt) return;
    akt = i;
    S.forEach((s, j) => { const an = j === i; s.style.opacity = an ? '1' : '0'; s.style.visibility = an ? 'visible' : 'hidden'; s.setAttribute('aria-hidden', an ? 'false' : 'true'); });
    marken.forEach((m, j) => { m.style.color = namen[j] === kap[i] ? HELL : LEISE; });
    balken.forEach((b, j) => { b.style.background = j <= i ? HELL : 'rgba(160,196,223,.2)'; });
    if (zahl) zahl.textContent = zwei(i + 1) + ' / ' + zwei(n);
    knoepfe.forEach((b, j) => { const aus = j ? i === n - 1 : i === 0; b.disabled = aus; b.style.opacity = aus ? '.4' : '1'; b.style.cursor = aus ? 'default' : 'pointer'; });
    filme(i);
  };
  const weg = () => sec.offsetHeight - innerHeight;
  const oben = () => sec.getBoundingClientRect().top + scrollY;
  function zu(i, vonFern) {
    i = clamp(i, 0, n - 1);
    if (klebt) scrollTo({ top: Math.round(oben() + weg() * (i + .5) / n), behavior: ruhig || vonFern ? 'instant' : 'smooth' });
    else { zeige(i); if (vonFern) buehne.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  }
  const stand = () => { if (klebt) zeige(clamp(Math.floor(clamp((scrollY - oben()) / weg(), 0, 1) * n), 0, n - 1)); };
  const messen = () => {
    const alt = klebt, i = Math.max(0, akt);
    if (steuer && kopf) { const klein = innerWidth < 768, ort = klein ? kopf : heim; if (steuer.parentElement !== ort) ort.appendChild(steuer); steuer.style.marginTop = klein ? '.5rem' : ''; }
    sec.style.height = ''; Object.assign(buehne.style, { position: '', top: '', height: '', display: '', flexDirection: '', justifyContent: '' });
    klebt = !ruhig && innerWidth >= 992 && buehne.offsetHeight <= innerHeight;
    if (klebt) {
      sec.style.height = Math.round(innerHeight * (1 + n * .55)) + 'px';
      Object.assign(buehne.style, { position: 'sticky', top: '0', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' });
      stand();
    } else if (alt || akt < 0) { akt = -1; zeige(i); }
  };
  let sichtbar = false, breite = 0, wartet = false;
  new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; filme(akt); }, { rootMargin: '80px' }).observe(sec);
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(() => { wartet = false; stand(); }); } }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== breite || innerWidth >= 992) { breite = innerWidth; messen(); } });
  addEventListener('load', messen);
  document.querySelectorAll('[data-reise-ziel]').forEach(l => l.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); zu(parseInt(l.getAttribute('data-reise-ziel'), 10) - 1, true); }));
  zeige(0);
  messen();
}

/* Schleife (ab 1.63.0): stummer Kurzfilm, der nur läuft, solange er im Bild ist. data-grafik="schleife" am Feld um das Video. */
export function schleife(el) {
  const v = el.tagName === 'VIDEO' ? el : el.querySelector('video');
  if (!v || reduziert()) return;
  v.muted = true; v.loop = true; v.playsInline = true;
  new IntersectionObserver(e => { if (e[0].isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); }, { threshold: .15 }).observe(v);
}
