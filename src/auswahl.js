/* Auswahl und Fenster (ab 1.88.0).
   data-grafik="auswahl": [data-wahl="knopf"] schaltet die [data-wahl="tafel"] an gleicher Stelle ein (Klasse is-aktiv an beiden). Pfeiltasten wechseln.
   data-grafik="teamfilm": Karten [data-person="karte"], darunter ein Fenster [data-person="fenster"], das sich nach der angeklickten Reihe öffnet.
     Das Fenster holt sich seine Texte aus der Karte: Name aus .person_name, Funktion aus .person_role, Zitat aus .tafel_zitat, Persönliches aus
     .tafel_privat, Ergebnis aus .quote_headline, Bild aus dem ersten Bild. data-film = Adresse des Films (lädt erst beim Klick),
     data-film-fr = französische Fassung. [data-person="schleife"] ist ein kurzer stummer Film, der nur unter der Maus läuft.
     Texte und Filme lassen sich so ganz in Webflow pflegen. */
import { reduziert, hatMaus } from './util.js';

const taste = (e, f) => e.addEventListener('keydown', x => { if (x.target === e && (x.key === 'Enter' || x.key === ' ')) { x.preventDefault(); f(x); } });

export function auswahl(el) {
  /* ab 2.13.0: data-knoepfe="#uebersicht": Weitere Knöpfe liegen in einem anderen Abschnitt (Übersicht mit Standbildern unter einer Bühne). Ein Klick
     rollt zur Bühne und startet dort den Film. Damit die Reihenfolge der Listen keine Rolle spielt, tragen Knopf (data-ziel) und Tafel (data-name)
     denselben Namen, in Webflow an das Feld «Slug» gebunden. Was zurzeit auf der Bühne ist, hat die Klasse is-aktiv. */
  const fern = el.dataset.knoepfe ? document.querySelector(el.dataset.knoepfe) : null;
  const K = [...el.querySelectorAll('[data-wahl="knopf"]'), ...(fern ? fern.querySelectorAll('[data-wahl="knopf"]') : [])], T = [...el.querySelectorAll('[data-wahl="tafel"]')];
  if (fern) { const nr = k => T.findIndex(t => t.dataset.name === k.dataset.ziel); K.sort((a, b) => nr(a) - nr(b)); }
  const zeig = i => { K.forEach((k, n) => { k.classList.toggle('is-aktiv', n === i); k.setAttribute('aria-pressed', n === i); }); T.forEach((t, n) => { t.classList.toggle('is-aktiv', n === i); t.setAttribute('aria-hidden', n !== i); t.inert = n !== i; if (n !== i) { t.querySelectorAll('iframe').forEach(f => f.remove()); t.dispatchEvent(new Event('film-stopp')); /* ab 2.7.0: eigener Film stoppt */ } /* ab 2.0.0: verdeckte Tafel nicht bedienbar, laufender Film stoppt */ }); };
  /* ab 2.2.0: Beim Wechsel bauen sich die Teile der neuen Tafel [data-wahl="teil"] kurz nacheinander auf */
  const bauAuf = i => { if (T[i] && !reduziert()) T[i].querySelectorAll('[data-wahl="teil"]').forEach((e, n) => e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + n * 90, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })); };
  const roh = zeig, geh = i => { if (!K[i] || K[i].classList.contains('is-aktiv')) return; roh(i); bauAuf(i); };
  K.forEach((k, i) => {
    /* ab 2.3.4: data-rollen="handy" am Block: Nach dem Tippen rollt die Seite auf dem Handy zur Tafel (lange Listen, z. B. acht Module) */
    const hin = () => { geh(i); if (el.dataset.rollen === 'handy' && innerWidth < 768 && T[i]) scrollTo({ top: scrollY + T[i].getBoundingClientRect().top - 88, behavior: reduziert() ? 'auto' : 'smooth' }); };
    if (fern && fern.contains(k)) {
      const buehne = e => {
        e.preventDefault(); geh(i);
        const s = el.closest('section') || el, r = s.getBoundingClientRect(), passt = innerWidth > 991 && r.height <= innerHeight + 4;
        scrollTo({ top: scrollY + (passt || !T[i] ? r.top : T[i].getBoundingClientRect().top - 88), behavior: reduziert() ? 'auto' : 'smooth' });
        T[i]?.querySelector('[data-film="start"]')?.click();
      };
      k.addEventListener('click', buehne); taste(k, buehne); return;
    }
    k.addEventListener('click', hin); taste(k, hin);
    k.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + K.length) % K.length; geh(n); K[n].focus(); } });
  });
  /* ab 2.0.0: [data-wahl="weiter"] in einer Tafel öffnet die nächste. Liegt der Anfang der Tafel über dem Bildschirm, rollt die Seite dorthin (Handy). */
  el.querySelectorAll('[data-wahl="weiter"]').forEach(w => w.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const n = (T.findIndex(t => t.contains(w)) + 1) % T.length;
    geh(n); K[n]?.focus({ preventScroll: true });
    const o = T[n].getBoundingClientRect().top;
    if (o < 72) scrollTo({ top: scrollY + o - 88, behavior: reduziert() ? 'auto' : 'smooth' }); /* Handy: zum Anfang der neuen Tafel */
  }));
  zeig(0);
  /* ab 2.4.0: Ein Link auf #abschnitt-2 öffnet die zweite Tafel im Block dieses Abschnitts (z. B. #angebote-2), auch von einer anderen Seite aus */
  const id = el.closest('section')?.id;
  const oeffne = (ziel, sanft) => {
    const n = id && ziel && ziel.startsWith('#' + id + '-') ? parseInt(ziel.slice(id.length + 2), 10) : 0;
    if (!n || !K[n - 1]) return false;
    geh(n - 1); K[n - 1].focus({ preventScroll: true });
    /* Computer: Passt der Abschnitt ganz in den Bildschirm, steht er oben an (Titel bleibt sichtbar), sonst der Block. Handy: die Tafel. (ab 2.5.2) */
    const sek = el.closest('section'), ziel1 = () => {
      if (innerWidth < 768 && T[n - 1]) return T[n - 1].getBoundingClientRect().top - 96;
      const r = sek.getBoundingClientRect(); return r.height <= innerHeight + 4 ? r.top : el.getBoundingClientRect().top - 96;
    };
    scrollTo({ top: scrollY + ziel1(), behavior: sanft && !reduziert() ? 'smooth' : 'instant' });
    if (!sanft) {   /* Beim Laden kann darüber noch etwas wachsen: nachrichten, bis jemand selbst scrollt */
      let frei = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { frei = true; }, { once: true, passive: true }));
      [150, 600, 1500].forEach(ms => setTimeout(() => { const d = ziel1(); if (!frei && Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); }, ms));
    }
    return true;
  };
  if (id) {
    document.addEventListener('click', e => { const a = e.target.closest?.('a[href*="#' + id + '-"]'); if (!a || a.pathname !== location.pathname || !oeffne(a.hash, true)) return; e.preventDefault();
      /* ab 2.21.0: data-starten="ja" am Link: Der Film in der geöffneten Tafel läuft gleich los (Knopf mit Abspielzeichen) */
      if (a.dataset.starten === 'ja') T[parseInt(a.hash.slice(id.length + 2), 10) - 1]?.querySelector('[data-film="start"]')?.click(); });
    if (location.hash.startsWith('#' + id + '-')) setTimeout(() => oeffne(location.hash, false), 60);
  }
}

export function teamfilm(el) {
  const K = [...el.querySelectorAll('[data-person="karte"]')], W = el.querySelector('[data-person="fenster"]');
  if (!W || !K.length) return;
  const t = n => W.querySelector(`[data-person="${n}"]`), film = t('film'), bild = t('bild'), spr = t('sprache');
  const kinder = () => [...el.children].filter(c => c !== W);
  const aus = { name: '.person_name', rolle: '.person_role', zitat: '.tafel_zitat', privat: '.tafel_privat', titel: '.quote_headline' };
  let offen = -1;
  const zu = () => { if (film) { film.pause(); film.removeAttribute('src'); film.load(); } W.style.display = 'none'; K.forEach(k => k.setAttribute('aria-expanded', 'false')); offen = -1; };
  const spiel = src => { if (!film || !src) return; film.src = src; const p = film.play(); if (p) p.catch(() => {}); };
  const auf = i => {
    const k = K[i];
    zu(); offen = i; k.setAttribute('aria-expanded', 'true');
    Object.entries(aus).forEach(([n, s]) => { const z = t(n), q = k.querySelector(s); if (z && q) z.textContent = q.textContent; });
    const b = k.querySelector('img');
    if (bild && b) { bild.removeAttribute('srcset'); bild.removeAttribute('sizes'); bild.src = b.currentSrc || b.src; bild.alt = b.alt; }
    if (film && b) film.poster = b.currentSrc || b.src;
    if (spr) { const fr = k.getAttribute('data-film-fr'); spr.style.display = fr ? '' : 'none'; spr.textContent = 'Français'; spr.onclick = e => { e.preventDefault(); e.stopPropagation(); /* ab 2.18.0: Der Link zeigt auf #team. Ohne diesen Halt rollte Webflow zum Anfang des Abschnitts */ const f = spr.textContent === 'Français'; spiel(f ? fr : k.getAttribute('data-film')); spr.textContent = f ? 'Deutsch' : 'Français'; }; }
    const weiter = t('weiter'), n = K[(i + 1) % K.length].querySelector('.person_name');
    if (weiter && n && !el.querySelector('.stimme_karte')) weiter.textContent = 'Weiter zu ' + n.textContent.trim().split(' ')[0]; /* bei Kundenstimmen bleibt der Text aus dem Designer */
    const oben = c => c.offsetTop - (parseFloat(getComputedStyle(c).marginTop) || 0); /* versetzte Karten (Team, ab 1.92.0) gehören zur selben Reihe */
    const reihe = kinder().filter(c => Math.abs(oben(c) - oben(k)) < 4);
    reihe[reihe.length - 1].after(W);
    W.style.display = 'grid';
    spiel(k.getAttribute('data-film'));
    const m = W.getBoundingClientRect();
    /* bleibt der Titel des Abschnitts oben stehen (padding-global is-haft), öffnet das Fenster darunter (ab 1.92.0) */
    const h = el.closest('section')?.querySelector('.padding-global.is-haft'), s = h && getComputedStyle(h), rand = s && s.position === 'sticky' ? Math.max(64, h.offsetHeight + (parseFloat(s.top) || 0)) : 64;
    if (m.bottom > innerHeight - 8 || m.top < rand) scrollTo({ top: scrollY + (m.top < rand ? m.top - rand - 24 : Math.min(m.top - rand - 24, m.bottom - innerHeight + 24)), behavior: reduziert() ? 'auto' : 'smooth' });
  };
  K.forEach((k, i) => {
    k.setAttribute('aria-expanded', 'false');
    const f = () => (offen === i ? zu() : auf(i));
    k.addEventListener('click', f); taste(k, f);
    const v = k.querySelector('[data-person="schleife"]');
    if (!v || !hatMaus() || reduziert()) return;
    v.muted = true;
    k.addEventListener('pointerenter', () => { v.currentTime = 0; const p = v.play(); if (p) p.then(() => { v.style.opacity = 1; }).catch(() => {}); });
    k.addEventListener('pointerleave', () => { v.style.opacity = 0; v.pause(); });
  });
  const kl = (n, f) => { const e = t(n); if (e) e.addEventListener('click', x => { x.preventDefault(); x.stopPropagation(); f(); }); };
  kl('zu', () => { const k = K[offen]; zu(); if (k) k.focus({ preventScroll: true }); });
  kl('weiter', () => auf((offen + 1) % K.length));
}
