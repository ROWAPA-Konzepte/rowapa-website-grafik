/* Selbstcheck (ab 1.99.0): Der Test läuft direkt auf der Seite, ohne fremdes Fenster. data-grafik="selbstcheck" am Rahmen.
   Inhalte kommen aus Webflow (CMS «Selbstchecks»):
   - [data-check="fragen"]      Rich Text. Überschrift = Frage, Absatz darunter = Hinweis, Liste = Antworten.
                                Am Ende jeder Antwort steht die Wertung in eckigen Klammern: [5] = Punkte, [A] = Typ.
                                Endet die Überschrift mit [mehrere], dürfen mehrere Antworten gewählt werden.
                                Endet sie mit [skala 1-5] (ab 2.2.0), ist jeder Listenpunkt eine Aussage mit Skala. Der Buchstabe in eckigen
                                Klammern nennt den Bereich, z. B. «Entscheidungen fallen mir leicht. [E]».
   - [data-check="auswertung"]  Text. Punkte: «0-15 = slug-der-ergebnisseite», Typ: «A = slug-der-ergebnisseite».
                                Bei Skalen mit Typ zählt, wie viele Aussagen eines Bereichs mit einem der zwei höchsten Werte bewertet sind;
                                bei Gleichstand entscheidet die Summe.
   - [data-check="name"]        Name des Selbstchecks, erscheint in der E-Mail.
   - [data-check="start"]       Knopf. Der Link zeigt auf den Test bei Typeform und gilt nur noch ohne Skript.
   Ablauf: Fragen → kurze Auswertung → E-Mail-Adresse (Typeform, data-abschluss am Rahmen) → Ergebnisseite.
   Ergebnis per E-Mail (ab 2.2.0): data-ergebnis="mail" am Rahmen. Dann erscheinen nach dem Absenden nur Titel und Kurzfassung
   ([data-check="geschickt"]), das ganze Ergebnis kommt über den Link in der E-Mail. Ohne das Attribut öffnet sich die Ergebnisseite.
   Die Werte je Bereich stehen im Link zum Ergebnis hinter dem Zeichen # (siehe werte.js).
   An Typeform gehen E-Mail-Adresse, Name des Tests und Ergebnis samt diesem Link, aber keine einzelnen Antworten.
   Alle Schritte liegen übereinander im selben Feld. Der Rahmen ist darum immer gleich hoch und springt nicht.
   Eine Aussage pro Schritt (ab 2.5.0): data-darstellung="einzeln" am Rahmen teilt Skalen in einzelne Aussagen auf.
   Jeder Schritt meldet seinen Fortschritt als Ereignis «rg-stand» an [data-linie="feld"]; eine Zeichnung dort wächst mit (linien.js).
   Eingebettet (ab 2.6.0): data-quelle nennt die Seite mit den Fragen, data-sofort zeigt gleich die erste Frage.
   Von Typeform wird erst geladen, wenn die letzte Frage beantwortet ist. Antwortet Typeform nicht, geht es ohne
   E-Mail-Adresse weiter: Das Ergebnis ist immer erreichbar.
   Feste Reihenfolge (ab 2.9.0): Endet die Überschrift mit [fest], bleiben die Antworten in der Reihenfolge aus dem CMS (Nein … Ja).
   Ergebnis ohne E-Mail-Adresse (ab 2.9.0): Ist [data-check="ergebnisse"] gefüllt (Rich Text aus dem CMS, im Block .check_quelle), zeigt der
   Rahmen das Ergebnis sofort an Ort und Stelle im Schritt [data-check="ergebnis"]. Es wird nichts versendet und nichts von Typeform geladen.
   Überschrift = Titel, am Ende die Punkte in eckigen Klammern: «Du hast eine gute Basis. [13-17]». Absätze = Text. Ein Absatz, der nur aus
   einem Link besteht = nächster Schritt (Knopf). Ist das Feld leer, bleibt alles wie bisher. */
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
    if (/^H\d$/.test(e.tagName)) {
      const k = /^skala\s*(\d+)\s*[-–]\s*(\d+)$/i.exec(marke(t));
      f = { frage: ohneMarke(t), mehrere: /^mehrere$/i.test(marke(t)), fest: /^fest$/i.test(marke(t)), skala: k ? { von: +k[1], bis: +k[2] } : null, hinweis: '', antworten: [] }; fragen.push(f);
    }
    else if (f && e.tagName === 'P') f.hinweis = t;
    else if (f && e.tagName === 'LI') f.antworten.push({ text: ohneMarke(t), wert: marke(t) });
  });
  return fragen.filter(x => x.antworten.length > 1);
}
/* Ergebnisse, die ohne E-Mail-Adresse gleich im Rahmen erscheinen (ab 2.9.0) */
export function liesErgebnisse(quelle) {
  const E = [];
  if (quelle) quelle.querySelectorAll('h1,h2,h3,h4,h5,h6,p').forEach(e => {
    const t = e.textContent.trim(), r = E[E.length - 1]; if (!t) return;
    if (/^H\d$/.test(e.tagName)) {
      const k = /^(\d+)\s*[-–]\s*(\d+)$/.exec(marke(t));
      if (k) E.push({ titel: ohneMarke(t), von: +k[1], bis: +k[2], texte: [], link: null }); return;
    }
    if (!r) return;
    const a = e.querySelector('a[href]');
    if (a && a.textContent.trim() === t) r.link = { text: t, ziel: a.getAttribute('href') }; else r.texte.push(t);
  });
  return E;
}
/* Slug der Ergebnisseite aus den gewählten Wertungen. Eine Wertung ist ein Text («3», «A») oder bei Skalen { typ, zahl, bis } */
export function werteAus(text, werte) {
  const zahl = w => typeof w === 'object' ? w.zahl : /^-?\d+$/.test(w) ? +w : 0, typVon = w => typeof w === 'object' ? w.typ : w;
  const punkte = werte.reduce((s, w) => s + zahl(w), 0), bereich = /(\d+)\s*[-–]\s*(\d+)\s*=\s*([a-z0-9-]+)/gi, typ = /(?:^|[\s,;])([A-Z])\s*=\s*([a-z0-9-]+)/g;
  let m, letzter = '';
  while ((m = bereich.exec(text))) { letzter = m[3]; if (punkte >= +m[1] && punkte <= +m[2]) return { slug: m[3], punkte }; }
  if (letzter) return { slug: letzter, punkte };
  let best = null;
  while ((m = typ.exec(text))) {
    const eigen = werte.filter(w => typVon(w) === m[1]), n = eigen.filter(w => typeof w !== 'object' || w.zahl >= w.bis - 1).length, summe = eigen.reduce((s, w) => s + zahl(w), 0);
    if (!best || n > best.punkte || (n === best.punkte && summe > best.summe)) best = { slug: m[2], punkte: n, summe };
  }
  return best;
}

/* Werte je Bereich für den Link: «w=24-30-18&m=40», Bereiche nach Buchstaben geordnet */
export function bereiche(werte) {
  const B = {};
  werte.forEach(w => { if (typeof w === 'object' && w.typ) { const b = B[w.typ] || (B[w.typ] = { s: 0, m: 0 }); b.s += w.zahl; b.m += w.bis; } });
  const K = Object.keys(B).sort();
  return K.length ? `w=${K.map(k => B[k].s).join('-')}&m=${B[K[0]].m}` : '';
}

/* Eingebettet auf einer anderen Seite (ab 2.6.0): data-quelle="/check/verkaufsstil" holt Fragen, Auswertung und Name von der Seite des Selbstchecks.
   So stehen sie nur einmal im CMS. */
export async function selbstcheck(el) {
  const von = el.getAttribute('data-quelle');
  if (von && !el.querySelector('[data-check="fragen"]')) {
    try {
      const r = await fetch(von), d = r.ok && new DOMParser().parseFromString(await r.text(), 'text/html'), q = d && d.querySelector('.check_quelle');
      if (!q) return; const k = document.importNode(q, true); k.style.display = 'none'; el.appendChild(k);
    } catch (e) { return; }                         // der Link auf die eigene Seite bleibt
  }
  baue(el);
}

function baue(el) {
  const q = n => el.querySelector(`[data-check="${n}"]`);
  // erste Frage steht gleich da, ohne Einstieg (ab 2.6.0). Ab 2.14.0 auch mit ?start=ja in der Adresse: Die Einführung stand dann schon auf der Seite davor
  const sofort = el.hasAttribute('data-sofort') || (!el.hasAttribute('data-quelle') && new URLSearchParams(location.search).has('start'));
  const fern = n => q(n) || document.querySelector(`[data-check="${n}"]`); /* Fragen dürfen auch ausserhalb des Rahmens stehen */
  const start = q('start'), einstieg = q('einstieg'), test = q('test'), stapel = q('stapel'), quelle = fern('fragen'), regel = fern('auswertung'), bild = el.closest('[data-linie="feld"]');
  const musterS = q('muster-schritt'), musterA = q('muster-antwort'), musterG = q('muster-aussage'), geschickt = q('geschickt'), offen = q('ergebnis'), ergebnisse = offen ? liesErgebnisse(fern('ergebnisse')) : [];
  const zaehler = q('zaehler'), balken = q('balken'), zurueck = q('zurueck'), weiter = q('weiter'), auswerten = q('auswerten'), abschluss = q('abschluss'), feld = q('feld'), direkt = q('direkt');
  if ((!start && !sofort) || !test || !stapel || !quelle || !regel || !musterS || !musterA) return;
  const einzeln = el.getAttribute('data-darstellung') === 'einzeln', gelesen = liesFragen(quelle);
  const fragen = einzeln ? gelesen.flatMap(f => f.skala ? f.antworten.map(a => ({ ...f, antworten: [a] })) : f) : gelesen;
  if (!fragen.length) return;                       // ohne Fragen bleibt der Link auf den Test bestehen
  const ruhig = reduziert(), wahl = fragen.map(() => []), schritte = [];
  let jetzt = -1, gesperrt = false, fertig = null;

  const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  fragen.forEach((f, i) => {
    const s = musterS.cloneNode(true), id = 'check-frage-' + (i + 1);
    s.removeAttribute('data-check'); s.style.display = 'flex';
    const titel = s.querySelector('[data-check="frage"]'), hinweis = s.querySelector('[data-check="hinweis"]'), liste = s.querySelector('[data-check="antworten"]');
    titel.textContent = f.frage; if (einzeln && !f.skala) titel.classList.add('is-gross'); titel.id = id; titel.tabIndex = -1; titel.style.outline = 'none';
    const h = f.hinweis || (f.mehrere ? einzeln ? 'Wähle alles, was zutrifft. Nichts dabei? Geh einfach weiter.' : 'Wähle alle Aussagen, die auf Dich zutreffen. Trifft keine zu, geh einfach weiter.' : '');
    if (h) hinweis.textContent = h; else hinweis.remove();
    liste.textContent = ''; liste.setAttribute('role', 'group'); liste.setAttribute('aria-labelledby', id);
    if (f.skala && musterG) {
      liste.classList.add('is-skala'); wahl[i] = f.antworten.map(() => null);
      f.antworten.forEach((a, n) => {
        const z = musterG.cloneNode(true), feldS = z.querySelector('[data-check="stufen"]'), muster = z.querySelector('[data-check="stufe"]'), tx = z.querySelector('[data-check="antworttext"]');
        z.removeAttribute('data-check'); tx.textContent = a.text; tx.id = id + '-' + (n + 1);
        feldS.textContent = ''; feldS.setAttribute('role', 'group'); feldS.setAttribute('aria-labelledby', tx.id);
        for (let v = f.skala.von; v <= f.skala.bis; v++) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = muster.className; b.textContent = v; b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', () => {
            if (gesperrt || i !== jetzt) return;
            const voll = wahl[i].every(Boolean);
            wahl[i][n] = { typ: a.wert, zahl: v, bis: f.skala.bis };
            feldS.querySelectorAll('button').forEach(x => { const an = x === b; x.setAttribute('aria-pressed', String(an)); x.classList.toggle('is-gewaehlt', an); });
            z.classList.add('is-beantwortet');
            if (!wahl[i].every(Boolean)) return;
            if (weiter) weiter.style.visibility = 'visible';
            if (!voll) { gesperrt = true; setTimeout(() => { gesperrt = false; naechste(); }, dauer ? 420 : 0); }   /* beim ersten Mal weiter, danach mit «Weiter» */
          });
          feldS.appendChild(b);
        }
        liste.appendChild(z);
      });
      stapel.insertBefore(s, auswerten || null); schritte.push(s);
      return;
    }
    if (f.mehrere) liste.classList.add('is-mehrere');
    (f.mehrere || f.fest ? f.antworten : mische(f.antworten.slice())).forEach(a => {
      const v = musterA.cloneNode(true), b = document.createElement('button');
      b.type = 'button'; b.className = v.className + (f.mehrere && einzeln ? ' is-klein' : ''); b.innerHTML = v.innerHTML; b.setAttribute('aria-pressed', 'false');
      const zeichen = b.querySelector('[data-check="zeichen"]'); if (f.mehrere && zeichen) zeichen.classList.add('is-eckig');
      (b.querySelector('[data-check="antworttext"]') || b).textContent = a.text;
      b.addEventListener('click', () => waehle(i, a, b, liste));
      liste.appendChild(b);
    });
    stapel.insertBefore(s, auswerten || null); schritte.push(s);
  });
  if (offen && !ergebnisse.length) offen.style.display = 'none';
  if (ergebnisse.length) {   // der Hinweis zur E-Mail-Adresse passt hier nicht
    const mit = q('hinweis-mail'), ohne = q('hinweis-ohne');
    if (mit) mit.style.display = 'none'; if (ohne) { ohne.classList.remove('is-aus'); ohne.style.display = ''; }
  }
  [auswerten, abschluss, geschickt, ergebnisse.length ? offen : null].forEach(s => { if (s) { s.style.display = 'flex'; schritte.push(s); } });
  const nAus = fragen.length, nAb = fragen.length + 1, skalen = fragen.some(f => f.skala);
  const fertigGewaehlt = n => fragen[n].skala ? wahl[n].every(Boolean) : fragen[n].mehrere || wahl[n].length > 0;

  const dauer = ruhig ? 0 : 1;
  schritte.forEach(s => { s.style.transition = dauer ? 'opacity .26s ease, transform .42s cubic-bezier(.2,.7,.2,1), visibility 0s .26s' : 'none'; stelle(s, 1); });
  function stelle(s, seite) { s.style.opacity = '0'; s.style.visibility = 'hidden'; s.style.pointerEvents = 'none'; s.style.transform = dauer ? `translate3d(${seite * 28}px,0,0)` : 'none'; s.inert = true; }

  /* Handy (ab 2.6.3): Der Rahmen folgt der Höhe der gezeigten Frage statt der längsten. So steht die Zeichnung gleich darunter, und man sieht sie wachsen. */
  const hoehe = () => {
    const eng = einzeln && innerWidth < 768 && schritte[jetzt];
    stapel.style.alignItems = eng ? 'start' : ''; stapel.style.transition = eng && dauer ? 'height .38s cubic-bezier(.2,.7,.2,1)' : '';
    stapel.style.height = eng ? schritte[jetzt].offsetHeight + 'px' : '';
  };
  if (window.ResizeObserver) { const o = new ResizeObserver(() => hoehe()); schritte.forEach(s => o.observe(s)); }
  addEventListener('resize', hoehe);

  function zeige(n) {
    const vor = n >= jetzt, alt = schritte[jetzt], neu = schritte[n];
    if (alt && alt !== neu) stelle(alt, vor ? -1 : 1);
    if (dauer && !alt) neu.style.transform = 'translate3d(0,14px,0)';
    else if (dauer) { neu.style.transition = 'none'; neu.style.transform = `translate3d(${vor ? 28 : -28}px,0,0)`; void neu.offsetWidth; neu.style.transition = 'opacity .32s ease .12s, transform .46s cubic-bezier(.2,.7,.2,1) .1s, visibility 0s .1s'; }
    neu.inert = false; neu.style.visibility = 'visible'; neu.style.opacity = '1'; neu.style.transform = 'none'; neu.style.pointerEvents = 'auto';
    const war = jetzt; jetzt = n; hoehe();
    const frage = n < fragen.length;
    if (einzeln) schritte.slice(fragen.length).forEach(s => Object.assign(s.style, frage ? { position: 'absolute', left: 0, right: 0, top: 0 } : { position: '', left: '', right: '', top: '' }));   // der höhere Schluss zählt erst am Schluss zur Höhe
    if (bild) bild.dispatchEvent(new CustomEvent('rg-stand', { detail: { p: frage ? .16 + .74 * n / fragen.length : 1 } }));
    if (n === fragen.length - 1 && !ergebnisse.length && el.getAttribute('data-abschluss')) lade().catch(() => {});   // Baustein für die letzte Seite bereitlegen, noch ohne Verbindung zu Typeform
    if (zaehler) zaehler.textContent = frage ? `${einzeln ? (fragen[n].skala ? 'Aussage' : 'Frage') : skalen ? 'Schritt' : 'Frage'} ${n + 1} von ${fragen.length}` : 'Dein Ergebnis';
    [q('kopf'), q('fuss')].forEach(x => { if (x) x.style.display = n >= nAb || (ergebnisse.length && neu === offen) ? 'none' : ''; });   // beim Eintragen der Adresse zählt nur noch das Blatt (ab 2.6.0)
    if (balken) balken.style.transform = `scaleX(${Math.min(1, frage ? (n + 1) / (fragen.length + 1) : 1)})`;
    if (zurueck) { zurueck.style.visibility = frage && n > 0 ? 'visible' : 'hidden'; }
    if (weiter) { weiter.style.visibility = frage && fertigGewaehlt(n) ? 'visible' : 'hidden'; }
    if (war >= 0) {                                    // auf dem Handy liegt der Anfang nach einer langen Liste oberhalb des Bildschirms
      const oben = el.getBoundingClientRect().top;
      if (oben < 40) scrollTo({ top: Math.max(0, oben + scrollY - 88), behavior: ruhig ? 'auto' : 'smooth' });
    }
    const t = neu.querySelector('h2,h3,[data-check="frage"]'); if (t && war >= 0) setTimeout(() => t.focus({ preventScroll: true }), dauer ? 160 : 0);
  }

  function markiere(b, an) {
    b.setAttribute('aria-pressed', String(an)); b.classList.toggle('is-gewaehlt', an);
    const z = b.querySelector('[data-check="zeichen"]'); if (z) z.classList.toggle('is-voll', an);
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
  function naechste() {
    if (jetzt < fragen.length - 1) zeige(jetzt + 1); else schluss();
    /* Ist der Rahmen höher als der Bildschirm (Skalen auf dem Handy), beginnt der nächste Schritt wieder oben (ab 2.2.0) */
    const oben = el.getBoundingClientRect().top;
    if (oben < 0) scrollTo({ top: Math.max(0, oben + scrollY - 88), behavior: ruhig ? 'auto' : 'smooth' });
  }

  /* Ergebnis ohne E-Mail-Adresse (ab 2.9.0) */
  function gleichHier(werte) {
    const punkte = werte.reduce((s, w) => s + (typeof w === 'object' ? w.zahl : +w || 0), 0), r = ergebnisse.find(x => punkte >= x.von && punkte <= x.bis);
    if (!r) return false;
    const titel = q('ergebnis-titel'), text = q('ergebnis-text'), link = q('ergebnis-link');
    if (titel) { titel.textContent = r.titel; titel.tabIndex = -1; titel.style.outline = 'none'; }
    if (text) text.textContent = r.texte.join(' ');
    if (link) { link.style.display = r.link ? '' : 'none'; if (r.link) { link.textContent = r.link.text; link.href = r.link.ziel; } }
    zeige(schritte.indexOf(offen)); return true;
  }

  async function schluss() {
    const werte = wahl.flat().map(a => 'zahl' in a ? a : a.wert);
    if (ergebnisse.length && gleichHier(werte)) return;
    const erg = werteAus(regel.textContent, werte), teile = bereiche(werte);
    if (!erg) return;
    const ziel = new URL('/ergebnis/' + erg.slug + (teile ? '#' + teile : ''), location.href);
    fertig = ziel.href; if (direkt) direkt.href = ziel.href;
    if (auswerten) zeige(nAus);
    const punkte = auswerten ? [...auswerten.querySelectorAll('[data-check="punkt"]')] : [];
    punkte.forEach((p, i) => { p.style.transition = 'opacity .4s ease'; p.style.opacity = dauer ? '.35' : '1'; if (dauer) setTimeout(() => { p.style.opacity = '1'; p.classList.add('is-da'); }, 350 + i * 420); });
    const seite = fetch(ziel.pathname).then(r => r.text()).then(t => {
      const d = new DOMParser().parseFromString(t, 'text/html'), h = d.querySelector('h1'), k = d.querySelector('[data-ergebnis="kurz"]');
      /* Für die ausführliche E-Mail (ab 2.6.0): Die Texte der Auswertung gehen als Bausteine mit, je höchstens 900 Zeichen */
      const lang = n => { const x = d.querySelector(`[data-ergebnis="${n}"]`); if (!x) return ''; const L = [...x.querySelectorAll('li,p')].map(y => y.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean); return (L.length ? L.join(' ') : x.textContent.replace(/\s+/g, ' ').trim()).slice(0, 900); };
      return { titel: h ? h.textContent.trim() : '', kurz: k ? k.textContent.trim() : '', staerken: lang('staerken'), achten: lang('achten'), schritte: lang('schritte'), alltag: lang('alltag'), plan: lang('plan') };
    }).catch(() => ({}));
    const text = await Promise.race([seite, warte(1500).then(() => ({}))]);
    if (geschickt) [['geschickt-titel', text.titel], ['geschickt-kurz', text.kurz]].forEach(([n, w]) => { const e = q(n); if (e && w) e.textContent = w; });
    const bereit = mail(erg, ziel, text);
    await Promise.all([warte(dauer ? 1700 : 300), Promise.race([bereit, warte(7000)])]);
    if (await Promise.race([bereit, warte(0).then(() => false)])) { zeige(nAb); el.classList.add('is-mail'); }
    else { if (feld) feld.style.display = 'none'; if (direkt) direkt.style.display = 'inline-block'; zeige(nAb); }   // Typeform nicht erreichbar
  }

  /* E-Mail-Adresse als letzte Angabe. Der Versand läuft über Typeform. */
  function mail(erg, ziel, text) {
    const kennung = el.getAttribute('data-abschluss');
    if (!kennung || !feld || !abschluss) return Promise.resolve(false);
    return new Promise(ja => {
      lade().then(embed => {
        feld.textContent = '';
        embed.createWidget(kennung, {
          container: feld, opacity: 0, hideHeaders: true, hideFooter: true, inlineOnMobile: true, autoFocus: false, disableScroll: true, transitiveSearchParams: false,
          hidden: { check: (fern('name') || {}).textContent || document.title, ergebnis: erg.slug, titel: text.titel || 'Dein Ergebnis', kurz: text.kurz || '', link: ziel.href, punkte: String(erg.punkte), staerken: text.staerken || '', achten: text.achten || '', schritte: text.schritte || '', alltag: text.alltag || '', plan: text.plan || '' },
          iframeProps: { title: 'E-Mail-Adresse für Dein Ergebnis' }, onReady: () => ja(true), onSubmit: hin
        });
      }).catch(() => ja(false));
    });
  }
  function hin() {
    if (!fertig) return;
    /* "mail": nur Kurzfassung, das Ganze kommt per E-Mail. "hier" (ab 2.6.0): Kurzfassung und dazu der Link [data-check="ganz"] auf die Auswertung */
    const wie = el.getAttribute('data-ergebnis'), ganz = q('ganz');
    if (geschickt && (wie === 'mail' || wie === 'hier')) { if (ganz) { ganz.href = fertig; ganz.style.display = wie === 'mail' ? 'none' : ''; } fertig = null; el.classList.remove('is-mail'); zeige(nAb + 1); return; }
    const a = document.createElement('a'); a.href = fertig; a.style.display = 'none'; document.body.appendChild(a);
    schritte[jetzt].style.opacity = '0'; setTimeout(() => a.click(), dauer ? 220 : 0);
  }

  /* Lange Antworten (ab 2.6.1): Ist der Test höher als der Bildschirm, werden zuerst die Antworten, dann die Fragen kleiner. */
  const passe = () => {
    if (!einzeln) return;
    const W = stapel.querySelectorAll('.fe-check_wahl[data-lang]'), F = stapel.querySelectorAll('.fe-check_frage.is-mittel');
    W.forEach(e => { e.classList.remove('is-klein'); e.removeAttribute('data-lang'); }); F.forEach(e => e.classList.replace('is-mittel', 'is-gross'));
    if (innerWidth < 992) return;
    const sek = el.closest('section') || el, hoch = () => sek.offsetHeight > innerHeight - 71;
    if (hoch()) stapel.querySelectorAll('.fe-check_wahl:not(.is-klein)').forEach(e => { e.classList.add('is-klein'); e.setAttribute('data-lang', ''); if (matchMedia('(pointer: coarse)').matches) e.style.minHeight = '2.75rem'; });   // auf dem Tablet bleibt jede Antwort gut zu treffen (ab 2.6.3)
   
    if (hoch()) stapel.querySelectorAll('.fe-check_frage.is-gross').forEach(e => e.classList.replace('is-gross', 'is-mittel'));
  };
  if (sofort && document.fonts) document.fonts.ready.then(passe);   // mit der richtigen Schrift noch einmal messen
  if (sofort) { if (einstieg) einstieg.style.display = 'none'; test.style.display = 'flex'; el.classList.add('is-offen'); passe(); zeige(0); }
  else start.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    el.classList.add('is-offen');
    const auf = () => {
      const vorher = el.offsetHeight;
      einstieg.style.display = 'none'; test.style.display = 'flex'; passe(); zeige(0);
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
