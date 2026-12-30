/* Fristen (ab 2.1.0): läuft auf jeder Seite von selbst. Ein Element erscheint oder verschwindet an einem Datum.
   data-zeig-bis="2027-01-13" : sichtbar bis zum Beginn dieses Tages, danach ausgeblendet.
   data-zeig-ab="2027-01-13"  : erst ab diesem Tag sichtbar. In Webflow bekommt das Element dazu die Klasse «erst-spaeter» (display: none).
   Beides zusammen geht. data-zeig-als = Anzeigeart (Standard block, für Knöpfe inline-flex). Gerechnet wird mit Schweizer Winterzeit. */
export function fristen() {
  const jetzt = Date.now(), tag = s => Date.parse(s.length === 10 ? s + 'T00:00:00+01:00' : s);
  document.querySelectorAll('[data-zeig-ab], [data-zeig-bis]').forEach(e => {
    const ab = e.getAttribute('data-zeig-ab'), bis = e.getAttribute('data-zeig-bis');
    const an = (!ab || jetzt >= tag(ab)) && (!bis || jetzt < tag(bis));
    if (!an) e.style.display = 'none'; else if (ab) e.style.display = e.getAttribute('data-zeig-als') || 'block';
  });
}
