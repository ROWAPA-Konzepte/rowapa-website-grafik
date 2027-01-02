/* ROWAPA Grafik: Punkte-Grafiken und kleine Bewegungen der ROWAPA-Website.
   Gesteuert über Attribute in Webflow (Settings › Custom attributes), siehe LIESMICH.md.
   Ohne dieses Skript bleiben überall die Standbilder stehen. */
import { reduziert } from './util.js';
import { punktemeer } from './punktemeer.js';
import { figur } from './figur.js';
import { zaehler } from './zaehler.js';
import { treppe } from './treppe.js';
import { orbit } from './orbit.js';
import { reihe } from './reihe.js';
import { zeiger } from './zeiger.js';
import { vorschau } from './vorschau.js';
import { hoverVideos } from './hovervideo.js';
import { nachoben } from './nachoben.js';
import { themen } from './themen.js';
import { diagnose } from './diagnose.js';
import { methoden } from './methoden.js';
import { aufbau } from './aufbau.js';
import { diagramm } from './diagramm.js';
import { kopfleiste } from './kopfleiste.js';
import { auswertung } from './auswertung.js';
import { punktbild } from './punktbild.js';
import { punktwandel } from './punktwandel.js';
import { punktfeld } from './punktfeld.js';
import { aufloesen } from './aufloesen.js';
import { wortweise } from './wortweise.js';
import { laufband } from './laufband.js';
import { fortschritt } from './fortschritt.js';
import { staffel } from './staffel.js';
import { loesungswelt } from './loesungswelt.js';
import { einrasten, einrastenAlle } from './einrasten.js';
import { bahn } from './bahn.js';
import { filmliste } from './filmliste.js';
import { showroom } from './showroom.js';
import { wissenskugel } from './wissenskugel.js';
import { reise, schleife } from './reise.js';
import { profil } from './profil.js';
import { film, einbettung } from './film.js';
import { countdown } from './countdown.js';
import { karten } from './karten.js';
import { umfang } from './umfang.js';
import { rechner } from './rechner.js';
import { treiber } from './treiber.js';
import { rollen } from './rollen.js';
import { schritte, ausbau } from './start.js';
import { vorwahl } from './vorwahl.js';
import { jahresgespraech } from './jahresgespraech.js';
import { prioritaeten } from './prioritaeten.js';
import { szene } from './szene.js';
import { verbindung } from './verbindung.js';
import { register } from './register.js';
import { zeitlinie } from './zeitlinie.js';
import { kreise } from './kreise.js';
import { auswahl, teamfilm } from './auswahl.js';
import { zeichnen } from './zeichnen.js';
import { linien, linienbuehne } from './linien.js';
import { skala } from './skala.js';
import { lernpfad } from './lernpfad.js';
import { frisch } from './frisch.js';
import { wochen } from './wochen.js';
import { varianten } from './varianten.js';
import { hundert } from './hundert.js';
import { etappen } from './etappen.js';
import { blatt } from './blatt.js';
import { wege } from './wege.js';
import { schichten } from './schichten.js';
import { blaettern } from './blaettern.js';
import { fassungen } from './fassung.js';
import { menue } from './menue.js';
import { textlinks } from './textlinks.js';
import { themensprung } from './sprung.js';
import { gleichhoch } from './gleichhoch.js';
import { extern } from './extern.js';
import { fristen } from './fristen.js';
import { selbstcheck } from './selbstcheck.js';
import { fuellen } from './fuellen.js';
import { werte } from './werte.js';
import { raster } from './raster.js';
import { beitraege, inhalt } from './beitrag.js';
import { aufstieg } from './aufstieg.js';
import { kursansicht } from './kursansicht.js';
import { profilnetz } from './profilnetz.js';
import { gespraech } from './gespraech.js';
import { stuhlkreis } from './stuhlkreis.js';
import { wellen } from './wellen.js';
import { komfort } from './komfort.js';
import { folge } from './folge.js';
import { klappen } from './klappen.js';
import { tore } from './tore.js';
import { woche, agenda } from './woche.js';
import { nurBei } from './nurbei.js';

const VERSION = '__VERSION__';

/* Bedienung (immer) und Bewegung (nur ohne «Bewegung reduzieren»); themen, diagramm und kopfleiste prüfen «Bewegung reduzieren» selbst
   (diagramm muss immer laufen, weil es die Werte überhaupt erst setzt; punktbild zeichnet auch ohne Bewegung den Zustand) */
const BEDIENUNG = { etappen, blatt, schichten, blaettern, reihe, zeiger, vorschau, nachoben, themen, diagramm, kopfleiste, punktbild, punktwandel, punktfeld, fortschritt, loesungswelt, einrasten, showroom, wissenskugel, reise, schleife, profil, film, rechner, treiber, karten, rollen, jahresgespraech, prioritaeten, szene, zeitlinie, kreise, auswahl, teamfilm, hundert, register, selbstcheck, einbettung, countdown, fuellen, werte, raster, inhalt, zeichnen, linien, linienbuehne, skala, lernpfad, wochen, aufstieg, kursansicht, profilnetz, gespraech, woche, stuhlkreis, wellen, komfort, klappen, tore, bahn, filmliste };
const BEWEGUNG = { punktemeer, punktfigur: figur, zaehler, treppe, orbit, methoden, aufbau, auswertung, aufloesen, wortweise, laufband, staffel, umfang, schritte, ausbau, verbindung, wege, agenda, folge };

const info = (window.ROWAPAGrafik = { version: VERSION });
let gestartet = false;

/* Ab 1.96.1: Wer über einen Link auf einen Abschnitt kommt (#branchen), bleibt dort, auch wenn beim Start darüber etwas die Höhe ändert
   (z. B. wird ein Logoband flacher). Sobald jemand selbst scrollt, greift das nicht mehr. */
function ankerHalten() {
  let ziel = null;
  try { ziel = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* kein gültiger Name */ }
  const soll = ziel ? ziel.getBoundingClientRect().top : 0;
  if (!ziel || Math.abs(soll) > innerHeight * .25) return () => {};
  let frei = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { frei = true; }, { once: true, passive: true }));
  const richten = () => { const d = ziel.getBoundingClientRect().top - soll; if (!frei && Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); };
  return () => { richten(); [150, 600, 1500].forEach(t => setTimeout(richten, t)); };
}

function start() {
  if (gestartet) return;
  gestartet = true;
  info.gestartet = performance.now();
  const halten = ankerHalten();
  hoverVideos(info);
  menue();
  fristen();
  beitraege();
  textlinks();
  extern();
  gleichhoch();
  themensprung();
  fassungen();
  einrastenAlle();
  const ruhig = reduziert();
  document.querySelectorAll('[data-grafik]').forEach(el => {
    if (el.hasAttribute('data-rg-kopf-laeuft')) return; /* schon mit dem Kopf gestartet (1.30.0) */
    const art = (el.getAttribute('data-grafik') || '').trim().toLowerCase();
    const name = art.split('-')[0];
    const f = BEDIENUNG[name] || (!ruhig && BEWEGUNG[name]);
    try {
      if (f) f(el, art);
    } catch (e) {
      /* Fehler in einer Grafik lässt deren Standbild stehen */
    }
  });
  halten();
}

/* Seitenwechsel (Kopf-Skript «ROWAPASeitenwechsel» ab 1.1.0; ab 1.2.0 immer): Solange die Seite im Hintergrund
   vorgeladen wird (document.prerendering) oder beim Seitenwechsel noch einfährt (html[data-rg-wechsel]), warten die Grafiken;
   bis dahin stehen die Standbilder. So muss der Browser während des Einfahrens nichts anderes rechnen. Ohne dieses Attribut
   (direkter Aufruf, Seitenwechsel 1.0.0) startet alles wie bisher. */
function nachWechsel(f) {
  if (document.prerendering) {
    let weiter = false;
    const w = () => { if (!weiter) { weiter = true; setTimeout(() => nachWechsel(f), 0); } };
    document.addEventListener('prerenderingchange', () => { addEventListener('pagereveal', w, { once: true }); setTimeout(w, 400); }, { once: true });
    return;
  }
  if (!document.documentElement.hasAttribute('data-rg-wechsel')) { f(); return; }
  let los = false;
  const g = () => { if (!los) { los = true; f(); } };
  addEventListener('rg-wechsel-fertig', g, { once: true });
  setTimeout(g, 2500);
}

/* Ab 1.30.0: Kopf gemeinsam einblenden. Steht am html-Element data-rg-kopf (Einblendzeit in Sekunden, z. B. "0.8"), startet
   das Wellenmeer im ersten Bildschirm sofort, nicht erst nach dem Laden und auch während eines Seitenwechsels, und blendet in
   genau dieser Zeit ein. Mit seinem ersten Bild setzt das Skript html.rg-kopf-an; daran hängt das CSS, das den übrigen Inhalt
   des Headers gleich lang einblendet (heute im Kopf-Skript der Entwurfsseiten). Ohne WebGL, ohne Wellenmeer oder bei
   «Bewegung reduzieren» kommen rg-kopf-an und rg-kopf-standbild sofort: Der Header steht mit dem Standbild da. */
function kopf() {
  const H = document.documentElement;
  const d = parseFloat(H.getAttribute('data-rg-kopf'));
  if (!(d > 0)) return;
  info.kopf = d;
  const an = live => {
    if (!live) H.classList.add('rg-kopf-standbild');
    if (!H.classList.contains('rg-kopf-an')) { H.classList.add('rg-kopf-an'); info.kopfAn = performance.now(); }
  };
  if (reduziert()) { an(false); return; }
  const box = [...document.querySelectorAll('[data-grafik="punktemeer"]')].find(e => e.getBoundingClientRect().top < innerHeight);
  if (!box) { an(false); return; }
  box.setAttribute('data-rg-kopf-laeuft', '');
  try { punktemeer(box, 'punktemeer', { dauer: d, bereit: an }); } catch (e) { an(false); }
}

/* Ab 1.58.0: Zeichnungen im Header (data-grafik="punktfigur" mit data-start="sofort") starten zusammen mit dem Kopf, nicht erst,
   wenn die ganze Seite fertig geladen ist. Vorher wartete die Zeichnung auf alle Bilder weiter unten (z. B. das Porträt) und kam
   dadurch spürbar nach dem Titel. Beim Seitenwechsel und bei «Bewegung reduzieren» bleibt es beim bisherigen Ablauf. */
function kopfFiguren() {
  const H = document.documentElement;
  if (reduziert() || document.prerendering || H.hasAttribute('data-rg-wechsel')) return;
  document.querySelectorAll('[data-grafik="punktfigur"]').forEach(el => {
    if ((el.getAttribute('data-start') || '').trim().toLowerCase() !== 'sofort') return;
    if (el.getBoundingClientRect().top >= innerHeight) return;
    el.setAttribute('data-rg-kopf-laeuft', '');
    offen++;
    let einmal = false;
    const fertig = () => { if (einmal) return; einmal = true; offen--; if (!offen) { const w = warten; warten = []; w.forEach(f => f()); } };
    try { figur(el, 'punktfigur', { fertig }); } catch (e) { fertig(); /* Standbild bleibt stehen */ }
  });
  /* hängt das Bild der Zeichnung (langsames Netz), wartet der Rest der Seite höchstens 2,5 s */
  if (offen) setTimeout(() => { offen = 0; const w = warten; warten = []; w.forEach(f => f()); }, 2500);
}
/* Die übrigen Grafiken starten erst, wenn die Zeichnung im Header steht: Sonst unterbricht ihr Start den Aufbau (sichtbarer Ruckler). */
let offen = 0, warten = [];
function nachKopf(f) { if (offen) warten.push(f); else f(); }

/* Ab 1.92.1: Blättern legt die Höhe des Abschnitts fest und startet darum sofort, nicht erst nach dem Laden.
   Sonst stehen zuerst alle Einträge untereinander und die Seite springt, wenn das Skript beginnt. */
function sofort() {
  document.querySelectorAll('[data-grafik="blaettern"]').forEach(el => {
    if (el.hasAttribute('data-rg-kopf-laeuft')) return;
    try { blaettern(el); el.setAttribute('data-rg-kopf-laeuft', ''); } catch (e) { /* alle Einträge bleiben sichtbar */ }
  });
  /* ab 2.16.0: Wer über das Menü direkt auf «So arbeiten wir» springt, sieht den Aufbau von Anfang an. Sonst stünde die fertige Treppe schon da. */
  if (!reduziert()) document.querySelectorAll('[data-grafik="treppe"]').forEach(el => {
    const s = (el.closest('section') || el).getBoundingClientRect();
    if (el.hasAttribute('data-rg-kopf-laeuft') || s.top >= innerHeight || s.bottom <= 0 || document.documentElement.hasAttribute('data-rg-wechsel') || document.prerendering) return;
    try { treppe(el); el.setAttribute('data-rg-kopf-laeuft', ''); } catch (e) { /* das Standbild bleibt stehen */ }
  });
  /* ab 2.15.0: Abspielknöpfe sind gleich bereit, nicht erst wenn die ganze Seite geladen ist. Ein früher Klick ging sonst verloren. */
  document.querySelectorAll('[data-grafik="einbettung"]').forEach(el => {
    if (el.hasAttribute('data-rg-kopf-laeuft')) return;
    try { einbettung(el); el.setAttribute('data-rg-kopf-laeuft', ''); } catch (e) { /* der Link auf den Film bleibt */ }
  });
  /* ab 2.9.1: data-frueh an einem Block, der ohne Skript alles untereinander zeigt: Er klappt vor dem Laden zusammen, die Seite springt nicht */
  document.querySelectorAll('[data-grafik][data-frueh]').forEach(el => {
    const art = el.getAttribute('data-grafik').trim().toLowerCase(), f = BEDIENUNG[art.split('-')[0]];
    if (!f || el.hasAttribute('data-rg-kopf-laeuft')) return;
    try { f(el, art); el.setAttribute('data-rg-kopf-laeuft', ''); } catch (e) { /* alles bleibt sichtbar */ }
  });
}

/* Ab 2.5.0: Zeichnungen aus Linien im ersten Bildschirm beginnen gleich, ihre Vorzeichnung steht schon da. */
function ersteLinien() {
  if (document.prerendering) return;
  document.querySelectorAll('[data-grafik="linien"][data-antrieb="laden"], [data-grafik="linien"][data-antrieb="stand"]').forEach(el => { el.setAttribute('data-rg-kopf-laeuft', ''); linien(el).catch(() => { el.style.opacity = '1'; }); });
}

diagnose(info);
try { frisch(); } catch (e) { /* nur Komfort auf der Testadresse */ }
try { varianten(); } catch (e) { /* beide Fassungen bleiben stehen */ }
sofort();
ersteLinien();
try { vorwahl(); } catch (e) { /* Auswahl bleibt auf dem ersten Eintrag */ }
try { nurBei(); } catch (e) { /* alle Felder bleiben sichtbar */ }
kopf();
kopfFiguren();
/* erst nach dem Laden der Seite, damit der erste Bildaufbau nicht verzögert wird; hängt eine Datei (langsames Netz),
   startet alles spätestens 5 s nach dem Aufbau der Seite */
if (document.readyState === 'complete') nachWechsel(() => nachKopf(() => setTimeout(start, 0)));
else {
  addEventListener('load', () => nachWechsel(() => nachKopf(() => setTimeout(start, 0))), { once: true });
  const spaetestens = () => setTimeout(() => nachWechsel(() => nachKopf(start)), 5000);
  if (document.readyState === 'interactive') spaetestens();
  else document.addEventListener('DOMContentLoaded', spaetestens, { once: true });
}
