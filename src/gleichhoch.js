/* Karten auf gleicher Höhe (ab 2.16.1, Entscheid 730): In diesen Reihen stehen Bild, Thema, Titel, Text und Link aller Karten auf einer Linie, auch wenn ein Titel länger ist.
   Insights (insights_reihe) auf allen Breiten, dazu auf der Startseite die digitalen Lösungen (tools_grid is-gleich-hoch) und «Meine Entwicklung» (layout-grid is-zeilen) am Computer.
   Läuft von selbst. Die Kartenkomponenten bleiben unverändert, darum steht die Regel hier. */
const S = 'grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr)';
const reihe = (r, k, bild) => `${r}{grid-template-rows:repeat(5,auto)}${r} ${k}{display:grid;grid-row:1/span 5;${S}}${r} ${k}>.card_content{display:grid;grid-row:${bild ? '2/span 4' : '1/span 5'};${S}}`;
export function gleichhoch() {
  if (!document.querySelector('.insights_reihe,.tools_grid.is-gleich-hoch,.layout-grid.is-zeilen') || document.getElementById('rg-gleichhoch')) return;
  const s = document.createElement('style'), i = '.insights_reihe:not(.is-magazin)';
  s.id = 'rg-gleichhoch';
  s.textContent = `${i} .reihe_item{grid-row:1/span 5;grid-template-rows:subgrid}${reihe(i, '.card', true)}@media (min-width:992px){${reihe('.tools_grid.is-gleich-hoch', '>.card', false)}.tools_grid.is-gleich-hoch{row-gap:0}${reihe('.layout-grid.is-zeilen', '>.card', true)}}`;
  document.head.append(s);
}
