/* Links nach aussen (ab 2.18.0, Entscheid 602, erneuert 751): läuft auf jeder Seite von selbst. Alles, was die Website verlässt (Studien, Partner,
   YouTube, LinkedIn) und jedes Dokument (PDF) öffnet in einem neuen Fenster, die Website bleibt offen. In Webflow muss dafür nichts eingestellt werden,
   auch nicht bei Links in Texten aus dem CMS. Wer eine Vorlesehilfe nutzt, hört «öffnet in neuem Fenster» (WCAG-Technik G201).
   Ausnahme: data-fenster="gleich" am Link.
   Dazu: Links auf derselben Seite, die als Schaltfläche dienen (Sprache wechseln, nächste Person), lösen kein Rollen von Webflow mehr aus. */
const DATEI = /\.(pdf|docx?|xlsx?|pptx?|zip|ics)(\?|#|$)/i;
const aussen = a => {
  if (a.dataset.fenster === 'gleich' || a.hasAttribute('download')) return false;
  const h = a.getAttribute('href') || '';
  if (!h || h[0] === '#' || /^(mailto|tel|sms|javascript):/i.test(h)) return false;
  try { const u = new URL(a.href); return /^https?:$/.test(u.protocol) && (u.host !== location.host || DATEI.test(u.pathname)); } catch (e) { return false; }
};
const setze = a => {
  if (a.target !== '_blank') a.target = '_blank';
  if (!/noopener/.test(a.rel)) a.rel = (a.rel + ' noopener').trim();
  if (a.dataset.aussen) return;
  a.dataset.aussen = 'ja';
  const hinweis = 'öffnet in neuem Fenster', l = a.getAttribute('aria-label');
  if (l) { if (!/neue[mns]* (Fenster|Tab)/i.test(l)) a.setAttribute('aria-label', `${l}, ${hinweis}`); return; }
  const s = document.createElement('span');
  s.textContent = ` (${hinweis})`;
  s.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0';
  a.append(s);
};
export function extern() {
  document.querySelectorAll('a[href]').forEach(a => { if (aussen(a)) setze(a); });
  /* später eingefügte Links (Selbstcheck, Übersichten) */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && aussen(a)) setze(a); }, true);
  /* Hat ein Modul den Klick schon verarbeitet, soll Webflow nicht zusätzlich zum Ziel rollen */
  document.documentElement.addEventListener('click', e => { if (e.defaultPrevented && e.target.closest && e.target.closest('a[href^="#"]')) e.stopPropagation(); });
}
