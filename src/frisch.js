/* Frisch (ab 2.6.0), nur auf der Testadresse (*.webflow.io): Webflow erlaubt dem Browser, einen 404 fünf Tage lang zu speichern
   (cache-control: max-age=432000). Wer einen Menülink anklickt, bevor es die Seite gibt, sieht darum noch tagelang «nicht gefunden»,
   auch wenn die Seite längst steht. Dieses Modul geht die Links im Menü und in der Fusszeile in Ruhe einmal durch, einen nach dem andern.
   Findet es einen gespeicherten 404, holt es die Seite neu; damit ist auch der Speicher des Browsers wieder richtig.
   Bestätigte Seiten merkt es sich und fragt sie nicht noch einmal ab. */
export function frisch() {
  if (!/\.webflow\.io$/.test(location.hostname) || navigator.webdriver) return;
  const lies = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch (e) { return {}; } }, schreib = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher: beim nächsten Mal wieder */ } };
  const gut = lies(localStorage, 'rg-seiten'), heute = lies(sessionStorage, 'rg-seiten');
  const P = [...new Set([...document.querySelectorAll('.navbar_component a[href], [class*="navbar"] a[href], [class*="footer"] a[href]')].filter(a => a.origin === location.origin).map(a => a.pathname))].filter(p => p !== location.pathname && !gut[p] && !heute[p]);
  let i = 0;
  const naechste = async () => {
    const p = P[i++]; if (!p) return;
    heute[p] = 1; schreib(sessionStorage, 'rg-seiten', heute);
    try {
      let r = await fetch(p, { cache: 'force-cache' });
      if (r.status === 404) r = await fetch(p, { cache: 'reload' });
      if (r.ok) { gut[p] = 1; schreib(localStorage, 'rg-seiten', gut); }
    } catch (e) { return; }
    setTimeout(naechste, 250);
  };
  setTimeout(naechste, 2500);
}
