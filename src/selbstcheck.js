/* Selbstcheck (ab 1.98.0): startet einen Typeform-Test im ROWAPA-Rahmen. data-grafik="selbstcheck" am Rahmen.
   - [data-check="einstieg"]  unser eigener Einstieg (Titel, Text, Knopf), sichtbar bis der Test bereit ist
   - [data-check="start"]     Link auf den Test (https://rowapa.typeform.com/to/KENNUNG). Die Kennung wird aus dem Link gelesen,
                              in Webflow muss also nur der Link gepflegt werden. Ohne Skript öffnet der Link den Test direkt.
   - [data-check="feld"]      hier erscheint der Test
   Von Typeform wird erst beim Klick etwas geladen. Kommt der Test nicht (z. B. gesperrt), öffnet der Knopf ihn in einem neuen Fenster. */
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

export function selbstcheck(el) {
  const knopf = el.querySelector('[data-check="start"]'), feld = el.querySelector('[data-check="feld"]'), einstieg = el.querySelector('[data-check="einstieg"]');
  const kennung = knopf && (/\/to\/([A-Za-z0-9]+)/.exec(knopf.getAttribute('href') || '') || [])[1];
  if (!kennung || !feld || !einstieg) return;
  const text = knopf.textContent;
  let laeuft = false, offen = false, notaus = false;
  const auf = () => {
    if (offen) return;
    offen = true; clearTimeout(frist);
    einstieg.style.display = 'none'; feld.style.opacity = '1'; feld.style.pointerEvents = 'auto'; feld.style.position = 'relative';
    el.classList.add('is-offen');
    const oben = el.getBoundingClientRect().top;
    if (oben < 0 || oben > 160) scrollTo({ top: Math.max(0, oben + scrollY - 88), behavior: reduziert() ? 'auto' : 'smooth' });
  };
  let frist = 0;
  const ausweichen = () => {
    if (offen) return;
    notaus = true; laeuft = false; clearTimeout(frist);
    feld.textContent = ''; knopf.removeAttribute('aria-busy'); knopf.textContent = 'In neuem Fenster starten';
  };
  Object.assign(feld.style, { opacity: '0', pointerEvents: 'none', position: 'absolute', left: '0', right: '0', top: '0', transition: 'opacity .4s' });
  knopf.addEventListener('click', e => {
    if (notaus || e.metaKey || e.ctrlKey || e.shiftKey) return;      // Ausweichlösung und «in neuem Tab öffnen» bleiben normale Links
    e.preventDefault();
    if (laeuft) return;
    laeuft = true; knopf.setAttribute('aria-busy', 'true'); knopf.textContent = 'Wird geladen …';
    frist = setTimeout(ausweichen, 12000);
    lade().then(embed => {
      if (!laeuft) return;
      embed.createWidget(kennung, {
        container: feld, autoResize: '430,1600', inlineOnMobile: true, autoFocus: true, transitiveSearchParams: false, disableScroll: true,
        iframeProps: { title: el.getAttribute('aria-label') || 'Selbstcheck' }, onReady: auf
      });
    }).catch(ausweichen);
  });
  addEventListener('pageshow', e => { if (e.persisted && !offen) { laeuft = false; knopf.removeAttribute('aria-busy'); knopf.textContent = text; } });
}
