/* Wochen (ab 2.6.2): Der Plan auf der Ergebnisseite steht im CMS als einfache Liste («Woche 1: Notiere …»). Dieses Modul zeigt sie als vier Zeilen:
   links die Woche in der Farbe der kleinen Titel, rechts der Schritt, dazwischen feine Linien. Ohne Skript bleibt die Liste stehen.
   data-grafik="wochen" am Rahmen um den Text. Beginnt ein Punkt nicht mit «Wort Zahl:», bleibt die ganze Liste, wie sie ist. */
export function wochen(el) {
  const ul = el.querySelector('ul,ol'), L = ul ? [...ul.children] : [], M = L.map(li => li.textContent.match(/^\s*(\S+ \d+):\s*([\s\S]+)$/));
  if (!L.length || M.some(m => !m)) return;
  const linie = '1px solid var(--_theme---linie, currentColor)';
  Object.assign(ul.style, { listStyle: 'none', padding: '0', margin: '0', borderTop: linie });
  L.forEach((li, i) => {
    const marke = document.createElement('span'), text = document.createElement('span'), satz = M[i][2].trim();
    marke.textContent = M[i][1]; text.textContent = satz.charAt(0).toUpperCase() + satz.slice(1);
    Object.assign(marke.style, { color: 'var(--_theme---kicker, inherit)', fontWeight: '600', whiteSpace: 'nowrap' });
    Object.assign(li.style, { display: 'grid', gridTemplateColumns: '5.5rem minmax(0, 1fr)', columnGap: '1rem', padding: 'clamp(.75rem, 2.2svh, 1.25rem) 0', margin: '0', borderBottom: linie, lineHeight: '1.5' });
    li.replaceChildren(marke, text);
  });
}
