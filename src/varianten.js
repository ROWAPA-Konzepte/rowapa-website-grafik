/* Varianten (ab 2.5.0): Eine CMS-Vorlage enthält Abschnitte in zwei Gestaltungen. data-variante="warm" ist an einen Schalter im CMS gebunden
   (bedingte Sichtbarkeit in Webflow), data-variante="standard" steht immer da. Ist die warme Fassung sichtbar, entfällt die normale, sonst umgekehrt.
   So gibt es jede Kennung und jeden Titel nur einmal. Die Fragen eines Selbstchecks (.check_quelle) bleiben erhalten. */
export function varianten() {
  const W = [...document.querySelectorAll('[data-variante="warm"]')], N = [...document.querySelectorAll('[data-variante="standard"]')];
  if (!W.length || !N.length) return;
  const warm = W.some(e => !e.classList.contains('w-condition-invisible')), weg = warm ? N : W;
  weg.forEach(e => { if (warm) e.querySelectorAll('.check_quelle').forEach(q => document.body.appendChild(q)); e.remove(); });
}
