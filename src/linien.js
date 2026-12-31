/* Linien (ab 2.5.0): Eine Strichzeichnung entsteht wie von Hand, Strich für Strich. Für die Designwelt Female Empowerment.
   Das Bild in Webflow ist eine SVG-Datei aus einzelnen Linien. Ohne Skript und bei «Bewegung reduzieren» steht es einfach fertig da.
   Reihenfolge der Linien in der Datei = Reihenfolge beim Zeichnen.

   data-grafik="linien" am Bild. data-antrieb bestimmt, was die Zeichnung antreibt:
     (leer)    einmal, sobald das Bild gut im Blick ist
     "laden"   einmal beim Aufruf der Seite (Header)
     "stand"   folgt dem Fortschritt im Selbstcheck: Mit jeder Antwort kommen Linien dazu
     "scroll"  wächst mit, während der Abschnitt ins Bild kommt; fertig, sobald er oben ansteht (ab 2.6.2). Nur vorwärts. Steht das Bild nicht fest neben dem Text
               (Rahmen [data-linie="fest"] mit position: sticky), zeichnet es sich wie bei (leer) einmal.
   data-dauer in Sekunden (Standard 2.2), data-verzug in Sekunden.
   Vorzeichnung: Hat das Bild in Webflow eine geringe Deckkraft (Klasse is-vorzeichnung), bleibt es so schwach unter den Linien stehen und
   wird am Schluss ganz sichtbar. So blitzt im Header beim Laden nichts auf.
   data-linien="Adresse.svg": eigene Liniendatei, wenn das Bild selbst Flächen hat (Titelbild); am Schluss blendet das Bild ein.

   data-grafik="linienbuehne" am hohen Rahmen: Der Abschnitt bleibt stehen, beim Scrollen wechseln die Szenen.
     [data-linie="buehne"] (sticky), darin mehrere [data-linie="szene"] untereinander, je mit einem Bild [data-linie="bild"] und Text.
     [data-linie="strich"] je Szene ein Strich, der sich füllt. Im Designer stehen die Szenen untereinander und lassen sich dort bearbeiten. */
import { reduziert, clamp, lerp, easeInOut, easeOut, zahl, takt } from './util.js';
import { punktbild, verankere } from './punktzeichnung.js';

const TEILE = 'path,line,circle,rect,polyline,polygon,ellipse';
const ausrichtung = b => { const [x, y] = getComputedStyle(b).objectPosition.split(' ').map(parseFloat), t = v => (v < 25 ? 'Min' : v > 75 ? 'Max' : 'Mid'); return `x${t(x)}Y${t(y)} meet`; };

/* Lädt die Linien und legt sie genau über das Bild. setze(0…1) zeigt den Anteil. */
export async function linienbild(bild, { rest = 0 } = {}) {
  const getrennt = !!bild.dataset.linien;
  const url = bild.dataset.linien || bild.currentSrc || bild.src, r = await fetch(url);
  if (!r.ok) throw new Error('Linien');
  const q = new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement;
  if (q.nodeName !== 'svg' || !q.querySelector(TEILE)) throw new Error('Linien');
  if (q.getAttribute('data-art') === 'punkte') return punktbild(bild, q, { rest });   // Punktzeichnung (ab 2.6.0)
  const s = document.importNode(q, true), eltern = bild.parentElement;
  verankere(eltern);
  s.setAttribute('aria-hidden', 'true'); s.setAttribute('preserveAspectRatio', ausrichtung(bild));
  Object.assign(s.style, { position: 'absolute', pointerEvents: 'none', overflow: 'visible', zIndex: getComputedStyle(bild).zIndex });
  const lege = () => Object.assign(s.style, { left: bild.offsetLeft + 'px', top: bild.offsetTop + 'px', width: bild.offsetWidth + 'px', height: bild.offsetHeight + 'px' });
  const P = [...s.querySelectorAll(TEILE)]; P.forEach(p => { p.style.visibility = 'hidden'; });
  bild.after(s); lege();
  const voll = P.map(p => { const f = getComputedStyle(p).fill; return f !== 'none' && f !== 'rgba(0, 0, 0, 0)'; });
  const L = P.map(p => Math.max(1, p.getTotalLength())), summe = L.reduce((a, b) => a + b, 0) || 1, lang = Math.max(...L), w = .16;
  let vor = 0;
  const Z = L.map(l => { const a = vor / summe * (1 - w); vor += l; return [a, a + w * (.4 + .6 * l / lang)]; }), war = L.map(() => -1);
  if (window.ResizeObserver) { const o = new ResizeObserver(lege); o.observe(bild); o.observe(eltern); }   // auch der Rahmen: Lädt die Schrift später, verschiebt sich das Bild (ab 2.6.1)
  const fertig = an => {
    if (an && getrennt) { bild.style.transition = 'opacity .7s ease'; bild.style.opacity = '1'; setTimeout(() => { if (stand === 1) s.style.display = 'none'; }, 750); return; }
    bild.style.transition = ''; bild.style.opacity = an ? '1' : String(rest); s.style.display = an ? 'none' : '';
  };
  let stand = -1;
  const setze = p => {
    p = clamp(p, 0, 1); if (Math.abs(p - stand) < .0004 && p !== 1 && p !== 0) return;
    if ((p === 1) !== (stand === 1) || stand < 0) fertig(p === 1);
    stand = p; if (p === 1) return;
    P.forEach((e, i) => {
      const [a, b] = Z[i], t = clamp((p - a) / (b - a), 0, 1);
      if (t === war[i]) return; war[i] = t;
      e.style.visibility = t > 0 ? 'visible' : 'hidden'; if (voll[i]) e.style.opacity = t;
      if (t >= 1) e.removeAttribute('stroke-dasharray'); else if (t > 0) { e.setAttribute('stroke-dasharray', `${(L[i] * easeOut(t)).toFixed(1)} ${(L[i] + 9).toFixed(1)}`); }
    });
  };
  return { setze, stand: () => stand, svg: s };
}

/* Läuft in der angegebenen Zeit von einem Stand zum andern */
export function gleite(Z, bis, dauer, verzug = 0) {
  const von = Math.max(0, Z.stand()), t0 = performance.now() + verzug; if (Z.stopp) Z.stopp();
  Z.stopp = takt(t => { const f = clamp((t - t0) / dauer, 0, 1); if (t < t0) return; Z.setze(lerp(von, bis, bis === 1 || bis === 0 ? easeInOut(f) * .5 + f * .5 : easeOut(f))); if (f >= 1) { Z.stopp = null; return false; } });
}

export async function linien(bild) {
  const art = bild.dataset.antrieb || '';
  if (bild.loading === 'lazy') bild.loading = 'eager';   // Ein Bild mit Breite 0 am Rand lädt der Browser auf dem Handy sonst nie (ab 2.6.2)
  if (art === 'buehne') return;                       // gehört zu einer Linienbühne
  const ruhig = reduziert(), vor = parseFloat(getComputedStyle(bild).opacity), voll = () => { bild.style.opacity = '1'; };
  if (ruhig) { voll(); return; }
  const dauer = zahl(bild, 'data-dauer', 2.2) * 1000, verzug = zahl(bild, 'data-verzug', 0) * 1000, rest = vor < 1 ? vor : 0;
  const r0 = bild.getBoundingClientRect(), schonDa = r0.top < innerHeight * .75 && r0.bottom > 0;
  if (!art && schonDa) { voll(); return; }                         // beim Laden schon zu sehen: bleibt stehen
  if (!(vor < 1)) bild.style.opacity = '0';            // erst zeichnen, dann zeigen
  let Z; try { Z = await linienbild(bild, { rest }); } catch (e) { voll(); return; }
  if (art === 'stand') {
    const test = bild.closest('[data-linie="feld"]') || document;
    Z.setze(0);
    test.addEventListener('rg-stand', e => gleite(Z, e.detail.p, e.detail.p === 1 ? 1400 : 900));
    gleite(Z, zahl(bild, 'data-anfang', .16), 1500, 250);
    return;
  }
  const fest = bild.closest('[data-linie="fest"]');
  if (art === 'scroll' && fest && getComputedStyle(fest).position === 'sticky') {
    const sek = bild.closest('section'); let ziel = 0, ist = 0, laeuft = null;
    const lauf = () => { ist = lerp(ist, ziel, .12); if (ziel - ist < .002) ist = ziel; Z.setze(ist); if (ist === ziel) { laeuft = null; if (ziel >= 1) removeEventListener('scroll', lage); return false; } };
    const lage = () => { const r = sek.getBoundingClientRect(); ziel = Math.max(ziel, clamp((innerHeight * .85 - r.top) / (innerHeight * .85), 0, 1)); if (ziel > ist && !laeuft) laeuft = takt(lauf); };
    Z.setze(0); addEventListener('scroll', lage, { passive: true }); lage(); return;
  }
  Z.setze(0);
  if (art === 'laden') { gleite(Z, 1, dauer, verzug); return; }
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); gleite(Z, 1, dauer, verzug); } }, { rootMargin: '0px 0px -30% 0px' });
  io.observe(bild);
}

export async function linienbuehne(el) {
  const B = el.querySelector('[data-linie="buehne"]'), S = [...el.querySelectorAll('[data-linie="szene"]')], T = [...el.querySelectorAll('[data-linie="strich"]')], n = S.length;
  if (!B || n < 2 || reduziert()) return;
  const bilder = S.map(s => s.querySelector('[data-linie="bild"]')), feld = S[0].parentElement;
  /* Zuerst die Höhe, dann die Bilder (ab 2.5.1): Sonst springt die Seite, wenn jemand über einen Link weiter unten ankommt. */
  let Z = bilder.map(() => ({ setze() {} })); bilder.forEach(b => { b.style.opacity = '0'; });
  let steht = false, ziel = 0, ist = 0, laeuft = null, breite = innerWidth, akt = -1;
  /* x = Szene und Fortschritt darin (0 … n). Der Text wechselt an der Schwelle in 0,2 s und hängt nicht am Scrollen: Er ist nie halb sichtbar (ab 2.5.1). */
  const ZEICHNEN = .62;
  const male = x0 => {
    const x = clamp(x0, 0, n - .0001), i = Math.floor(x);
    S.forEach((s, j) => { Z[j].setze(j === i ? clamp((x - i) / ZEICHNEN, 0, 1) : j < i ? 1 : 0); });
    T.forEach((e, j) => { e.style.transform = `scaleX(${clamp(x0 - j, 0, 1)})`; });
    if (i !== akt) { akt = i; S.forEach((s, j) => { s.style.opacity = j === i ? '1' : '0'; s.style.visibility = j === i ? 'visible' : 'hidden'; s.toggleAttribute('inert', j !== i); }); }
  };
  const lauf = () => { if (!steht) { laeuft = null; return false; } ist = lerp(ist, ziel, .16); if (Math.abs(ist - ziel) < .0015) ist = ziel; male(ist); if (ist === ziel) { laeuft = null; return false; } };
  const lage = () => {
    if (!steht) return;
    const r = el.getBoundingClientRect(), je = (r.height - B.offsetHeight) / n, vor = innerHeight * .55, y = -r.top; /* beginnt schon, während der Abschnitt einfährt; danach steht jede Szene gleich lang */
    ziel = clamp(y < je ? (y + vor) / (je + vor) : y / je, 0, n);
    if (r.bottom < -innerHeight || r.top > innerHeight * 1.5) { ist = ziel; male(ist); return; }
    if (!laeuft) laeuft = takt(lauf);
  };
  const messen = () => {
    [el, B, feld].forEach(e => { e.style.height = ''; }); B.style.position = '';
    S.forEach(s => Object.assign(s.style, { position: '', inset: '', opacity: '', visibility: '', transition: '' }));
    const hoch = Math.max(...S.map(s => s.offsetHeight)), voll = B.offsetHeight - feld.offsetHeight + hoch;
    steht = voll <= innerHeight + 2;
    if (!steht) { el.style.height = B.style.height = 'auto'; B.style.position = 'relative'; Z.forEach(z => z.setze(1)); S.forEach(s => s.removeAttribute('inert')); T.forEach(e => { e.style.transform = 'none'; }); return; }
    el.style.height = `calc(100svh + ${n * zahl(el, 'data-weg', innerWidth < 768 ? 70 : 85)}svh)`;
    feld.style.position = 'relative'; feld.style.height = hoch + 'px'; akt = -1;
    S.forEach(s => Object.assign(s.style, { position: 'absolute', inset: '0 0 auto 0', transition: 'opacity .2s ease, visibility .2s' }));
    lage(); ist = ziel; male(ist);
  };
  addEventListener('scroll', lage, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== breite || innerWidth > 767) { breite = innerWidth; messen(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(messen);
  messen();
  try { Z = await Promise.all(bilder.map(b => linienbild(b))); } catch (e) { bilder.forEach(b => { b.style.opacity = ''; }); return; } /* Bilder stehen fertig da */
  Z.forEach(z => z.setze(steht ? 0 : 1)); akt = -1; if (steht) male(ist); else messen();
}
