/* Selbstcheck (ab 1.99.0): Der Test läuft direkt auf der Seite, ohne fremdes Fenster. data-grafik="selbstcheck" am Rahmen.
   Inhalte kommen aus Webflow (CMS «Selbstchecks»):
   - [data-check="fragen"]      Rich Text. Überschrift = Frage, Absatz darunter = Hinweis, Liste = Antworten.
                                Am Ende jeder Antwort steht die Wertung in eckigen Klammern: [5] = Punkte, [A] = Typ.
                                Endet die Überschrift mit [mehrere], dürfen mehrere Antworten gewählt werden.
   - [data-check="auswertung"]  Text. Punkte: «0-15 = slug-der-ergebnisseite», Typ: «A = slug-der-ergebnisseite».
   - [data-check="name"]        Name des Selbstchecks, erscheint in der E-Mail.
   - [data-check="start"]       Knopf. Der Link zeigt auf den Test bei Typeform und gilt nur noch ohne Skript.
   Ablauf: Fragen → kurze Auswertung → E-Mail-Adresse (Typeform, data-abschluss am Rahmen) → Ergebnisseite.
   Alle Schritte liegen übereinander im selben Feld. Der Rahmen ist darum immer gleich hoch und springt nicht.
   Von Typeform wird erst geladen, wenn die letzte Frage beantwortet ist. Antwortet Typeform nicht, geht es ohne
   E-Mail-Adresse weiter: Das Ergebnis ist immer erreichbar. */
import { reduziert } from './util.js';

const BASIS = 'https://cdn.jsdelivr.net/npm/@typeform/embed@6.1.2/build/';
const TEILE = { js: ['index.js', 'sha384-+k37cRpAzx5oCyDAMbL0GlFSuUKdeQaSmUYQpi9Jhxh6uj61RqxJbZxz7aWFP17t'], css: ['css/widget.css', 'sha384-t5eW363pfw8lDfcndVSBG0zJrSKQOi4JcbOrSxd+z6hLGDNF2WyDRQWuQ3N2yk4Q'] };
let geladen = null;
const teil = (art, name) => new Promise((ja, nein) => {
  const [datei, sri] = TEILE[art], e = document.createElement(name);
  if (art === 'js') e.src = BASIS + datei; else { e.rel = 'stylesheet'; e.href = BASIS + datei; }
  e.integrity = sri; e.crossOrigin = 'anonymous'; e.onload = ja; e.onerror = nein;
  document.head.appendChild(e);
});
const lade = () => geladen || (geladen = Promise.all([teil('js', 'script'), teil('css', 'link')]).then(() => window.embed).catch(f => { geladen = null; throw f; }));
const warte = ms => new Promise(j => setTimeout(j, ms));
const MARKE = /\s*\[([^\]]+)\]\s*$/;
const ohneMarke = s => s.replace(/\u00a0/g, ' ').replace(MARKE, '').trim();
const marke = s => (MARKE.exec(s.replace(/\u00a0/g, ' ')) || [])[1] || '';

/* Fragen aus dem Rich Text lesen */
export function liesFragen(quelle) {
  const fragen = []; let f = null;
  quelle.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li').forEach(e => {
    const t = e.textContent.trim(); if (!t) return;
    if (/^H\d$/.test(e.tagName)) { f = { frage: ohneMarke(t), mehrere: /^mehrere$/i.test(marke(t)), hinweis: '', antworten: [] }; fragen.push(f); }
    else if (f && e.tagName === 'P') f.hinweis = t;
    else if (f && e.tagName === 'LI') f.antworten.push({ text: ohneMarke(t), wert: marke(t) });
  });
  return fragen.filter(x => x.antworten.length > 1);
}
/* Slug der Ergebnisseite aus den gewählten Wertungen */
export function werteAus(text, werte) {
  const punkte = werte.reduce((s, w) => s + (/^-?\d+$/.test(w) ? +w : 0), 0), bereich = /(\d+)\s*[-–]\s*(\d+)\s*=\s*([a-z0-9-]+)/gi, typ = /(?:^|[\s,;])([A-Z])\s*=\s*([a-z0-9-]+)/g;
  let m, letzter = '';
  while ((m = bereich.exec(text))) { letzter = m[3]; if (punkte >= +m[1] && punkte <= +m[2]) return { slug: m[3], punkte }; }
  if (letzter) return { slug: letzter, punkte };
  let best = null;
  while ((m = typ.exec(text))) { const n = werte.filter(w => w === m[1]).length; if (!best || n > best.punkte) best = { slug: m[2], punkte: n }; }
  return best;
}

export function selbstcheck(el) {
  const q = n => el.querySelector(`[data-check="${n}"]`);
  const start = q('start'), einstieg = q('einstieg'), test = q('test'), stapel = q('stapel'), quelle = q('fragen'), regel = q('auswertung');
  const musterS = q('muster-schritt'), musterA = q('muster-antwort');
  const zaehler = q('zaehler'), balken = q('balken'), zurueck = q('zurueck'), weiter = q('weiter'), auswerten = q('auswerten'), abschluss = q('abschluss'), feld = q('feld'), direkt = q('direkt');
  if (!start || !test || !stapel || !quelle || !regel || !musterS || !musterA) return;
  const fragen = liesFragen(quelle);
  if (!fragen.length) return;                       // ohne Fragen bleibt der Link auf den Test bestehen
  const ruhig = reduziert(), wahl = fragen.map(() => []), schritte = [];
  let jetzt = -1, gesperrt = false, fertig = null;

  const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  fragen.forEach((f, i) => {
    const s = musterS.cloneNode(true), id = 'check-frage-' + (i + 1);
    s.removeAttribute('data-check'); s.style.display = 'flex';
    const titel = s.querySelector('[data-check="frage"]'), hinweis = s.querySelector('[data-check="hinweis"]'), liste = s.querySelector('[data-check="antworten"]');
    titel.textContent = f.frage; titel.id = id; titel.tabIndex = -1; titel.style.outline = 'none';
    const h = f.hinweis || (f.mehrere ? 'Wähle alle Aussagen, die auf Dich zutreffen. Trifft keine zu, geh einfach weiter.' : '');
    if (h) hinweis.textContent = h; else hinweis.remove();
    liste.textContent = ''; liste.setAttribute('role', 'group'); liste.setAttribute('aria-labelledby', id);
    if (f.mehrere) liste.classList.add('is-mehrere');
    (f.mehrere ? f.antworten : mische(f.antworten.slice())).forEach(a => {
      const v = musterA.cloneNode(true), b = document.createElement('button');
      b.type = 'button'; b.className = v.className; b.innerHTML = v.innerHTML; b.setAttribute('aria-pressed', 'false');
      const zeichen = b.querySelector('[data-check="zeichen"]'); if (f.mehrere && zeichen) zeichen.classList.add('is-eckig');
      (b.querySelector('[data-check="antworttext"]') || b).textContent = a.text;
      b.addEventListener('click', () => waehle(i, a, b, liste));
      liste.appendChild(b);
    });
    stapel.insertBefore(s, auswerten || null); schritte.push(s);
  });
  [auswerten, abschluss].forEach(s => { if (s) { s.style.display = 'flex'; schritte.push(s); } });
  const nAus = fragen.length, nAb = fragen.length + 1;

  const dauer = ruhig ? 0 : 1;
  schritte.forEach(s => { s.style.transition = dauer ? 'opacity .26s ease, transform .42s cubic-bezier(.2,.7,.2,1), visibility 0s .26s' : 'none'; stelle(s, 1); });
  function stelle(s, seite) { s.style.opacity = '0'; s.style.visibility = 'hidden'; s.style.pointerEvents = 'none'; s.style.transform = dauer ? `translate3d(${seite * 28}px,0,0)` : 'none'; s.inert = true; }

  function zeige(n) {
    const vor = n >= jetzt, alt = schritte[jetzt], neu = schritte[n];
    if (alt && alt !== neu) stelle(alt, vor ? -1 : 1);
    if (dauer && !alt) neu.style.transform = 'translate3d(0,14px,0)';
    else if (dauer) { neu.style.transition = 'none'; neu.style.transform = `translate3d(${vor ? 28 : -28}px,0,0)`; void neu.offsetWidth; neu.style.transition = 'opacity .32s ease .12s, transform .46s cubic-bezier(.2,.7,.2,1) .1s, visibility 0s .1s'; }
    neu.inert = false; neu.style.visibility = 'visible'; neu.style.opacity = '1'; neu.style.transform = 'none'; neu.style.pointerEvents = 'auto';
    const war = jetzt; jetzt = n;
    const frage = n < fragen.length;
    if (n === fragen.length - 1) lade().catch(() => {});   // Baustein für die letzte Seite bereitlegen, noch ohne Verbindung zu Typeform
    if (zaehler) zaehler.textContent = frage ? `Frage ${n + 1} von ${fragen.length}` : 'Dein Ergebnis';
    if (balken) balken.style.transform = `scaleX(${Math.min(1, frage ? (n + 1) / (fragen.length + 1) : 1)})`;
    if (zurueck) { zurueck.style.visibility = frage && n > 0 ? 'visible' : 'hidden'; }
    if (weiter) { weiter.style.visibility = frage && (fragen[n].mehrere || wahl[n].length) ? 'visible' : 'hidden'; }
    if (war >= 0) {                                    // auf dem Handy liegt der Anfang nach einer langen Liste oberhalb des Bildschirms
      const oben = el.getBoundingClientRect().top;
      if (oben < 40) scrollTo({ top: Math.max(0, oben + scrollY - 88), behavior: ruhig ? 'auto' : 'smooth' });
    }
    const t = neu.querySelector('h2,h3,[data-check="frage"]'); if (t && war >= 0) setTimeout(() => t.focus({ preventScroll: true }), dauer ? 160 : 0);
  }

  function markiere(b, an) {
    b.setAttribute('aria-pressed', String(an)); b.classList.toggle('is-gewaehlt', an);
    const z = b.querySelector('.check_zeichen'); if (z) z.classList.toggle('is-voll', an);
  }
  function waehle(i, a, b, liste) {
    if (gesperrt || i !== jetzt) return;
    const an = b.getAttribute('aria-pressed') === 'true';
    if (fragen[i].mehrere) {
      markiere(b, !an);
      wahl[i] = an ? wahl[i].filter(x => x !== a) : wahl[i].concat(a); return;
    }
    liste.querySelectorAll('button').forEach(x => markiere(x, x === b));
    wahl[i] = [a]; gesperrt = true;
    setTimeout(() => { gesperrt = false; naechste(); }, dauer ? 260 : 0);
  }
  function naechste() { if (jetzt < fragen.length - 1) zeige(jetzt + 1); else schluss(); }

  async function schluss() {
    const werte = wahl.flat().map(a => a.wert), erg = werteAus(regel.textContent, werte);
    if (!erg) return;
    const ziel = new URL('/ergebnis/' + erg.slug, location.href);
    fertig = ziel.href; if (direkt) direkt.href = ziel.href;
    if (auswerten) zeige(nAus);
    const punkte = auswerten ? [...auswerten.querySelectorAll('[data-check="punkt"]')] : [];
    punkte.forEach((p, i) => { p.style.transition = 'opacity .4s ease'; p.style.opacity = dauer ? '.35' : '1'; if (dauer) setTimeout(() => { p.style.opacity = '1'; p.classList.add('is-da'); }, 350 + i * 420); });
    const seite = fetch(ziel.href).then(r => r.text()).then(t => { const d = new DOMParser().parseFromString(t, 'text/html'); return (d.querySelector('h1') || {}).textContent || ''; }).catch(() => '');
    const titel = await Promise.race([seite, warte(1500).then(() => '')]);
    const bereit = mail(erg, ziel, titel);
    await Promise.all([warte(dauer ? 1700 : 300), Promise.race([bereit, warte(7000)])]);
    if (await Promise.race([bereit, warte(0).then(() => false)])) { zeige(nAb); el.classList.add('is-mail'); }
    else { if (feld) feld.style.display = 'none'; if (direkt) direkt.style.display = 'inline-block'; zeige(nAb); }   // Typeform nicht erreichbar
  }

  /* E-Mail-Adresse als letzte Angabe. Der Versand läuft über Typeform. */
  function mail(erg, ziel, titel) {
    const kennung = el.getAttribute('data-abschluss');
    if (!kennung || !feld || !abschluss) return Promise.resolve(false);
    return new Promise(ja => {
      lade().then(embed => {
        feld.textContent = '';
        embed.createWidget(kennung, {
          container: feld, opacity: 0, hideHeaders: true, hideFooter: true, inlineOnMobile: true, autoFocus: false, disableScroll: true, transitiveSearchParams: false,
          hidden: { check: (q('name') || {}).textContent || document.title, ergebnis: erg.slug, titel: titel || 'Dein Ergebnis', link: ziel.href, punkte: String(erg.punkte), antworten: wahl.map((w, i) => (i + 1) + ':' + w.map(a => fragen[i].antworten.indexOf(a) + 1).join('+')).join(' ') },
          iframeProps: { title: 'E-Mail-Adresse für Dein Ergebnis' }, onReady: () => ja(true), onSubmit: hin
        });
      }).catch(() => ja(false));
    });
  }
  function hin() {
    if (!fertig) return;
    const a = document.createElement('a'); a.href = fertig; a.style.display = 'none'; document.body.appendChild(a);
    schritte[jetzt].style.opacity = '0'; setTimeout(() => a.click(), dauer ? 220 : 0);
  }

  start.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    el.classList.add('is-offen');
    const auf = () => {
      const vorher = el.offsetHeight;
      einstieg.style.display = 'none'; test.style.display = 'flex'; zeige(0);
      const nachher = el.offsetHeight;                // der Rahmen gleitet auf die Höhe der längsten Frage und bleibt danach gleich
      if (dauer && Math.abs(nachher - vorher) > 2) {
        el.style.minHeight = '0'; el.style.height = vorher + 'px'; void el.offsetWidth;
        el.style.transition = 'height .38s cubic-bezier(.2,.7,.2,1)'; el.style.height = nachher + 'px';
        setTimeout(() => { el.style.height = el.style.minHeight = el.style.transition = ''; }, 420);
      }
      const oben = el.getBoundingClientRect().top;
      if (oben < 0 || oben > 200) scrollTo({ top: Math.max(0, oben + scrollY - 88), behavior: ruhig ? 'auto' : 'smooth' });
    };
    if (!dauer) { auf(); return; }
    einstieg.style.transition = 'opacity .2s ease'; einstieg.style.opacity = '0'; setTimeout(auf, 200);
  });
  if (zurueck) zurueck.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); /* sonst rollt Webflow zum Anker, ab 2.1.1 */ if (!gesperrt && jetzt > 0 && jetzt < fragen.length) zeige(jetzt - 1); });
  if (weiter) weiter.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!gesperrt) naechste(); });
  addEventListener('pageshow', e => { if (e.persisted && fertig) location.reload(); });
}
