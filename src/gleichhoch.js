/* Insights (ab 2.16.1, Entscheid 730): In der Reihe stehen Bild, Thema, Titel, Text und Link aller Karten auf gleicher Höhe, auch wenn ein Titel länger ist.
   Läuft von selbst, sobald eine Reihe «insights_reihe» auf der Seite ist. Die Kartenkomponente selbst bleibt unverändert, darum steht die Regel hier. */
export function gleichhoch() {
  if (!document.querySelector('.insights_reihe:not(.is-magazin)') || document.getElementById('rg-gleichhoch')) return;
  const s = document.createElement('style'), r = '.insights_reihe:not(.is-magazin)';
  s.id = 'rg-gleichhoch';
  s.textContent = `${r}{grid-template-rows:repeat(5,auto)}${r} .reihe_item{grid-row:1/span 5;grid-template-rows:subgrid}${r} .card{display:grid;grid-row:1/span 5;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr)}${r} .card_content{display:grid;grid-row:2/span 4;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr)}`;
  document.head.append(s);
}
