/* Vorauswahl im Kontaktformular (ab 1.82.0): Ein Knopf darf auf /kontakt?anfrage=kompass-demo zeigen, dann steht im Auswahlfeld
   «Anfrageart» bereits «Kompass-Demo». Der Teil nach «anfrage=» ist der Name der Auswahl in Kleinbuchstaben mit Bindestrichen.
   Gesucht wird das Feld mit dem Namen «Anfrageart» (Webflow vergibt die ID selbst). Neue Auswahlen im Designer brauchen keine Änderung am Skript. Ohne Treffer bleibt die erste Auswahl stehen. */
const kurz = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function vorwahl() {
  const wunsch = kurz(new URLSearchParams(location.search).get('anfrage'));
  const feld = wunsch && document.querySelector('select[name="Anfrageart"]');
  if (!feld || !feld.options) return;
  const treffer = [...feld.options].find(o => kurz(o.value) === wunsch || kurz(o.textContent) === wunsch);
  if (!treffer) return;
  feld.value = treffer.value;
  feld.dispatchEvent(new Event('change', { bubbles: true }));
  // ab 1.98.0: Diese Anfragen kommen von Einzelpersonen, darum ist das Feld «Bereich» gleich mitgewählt (ab 1.98.2 auch alle CAS-Anfragen, ab 2.3.3 «Fit for …»)
  const bereich = (['persoenliche-beratung', 'souveraen-ich'].includes(wunsch) || /^(cas-|fit-for-)/.test(wunsch)) && document.querySelector('select[name="Bereich"]');
  if (bereich && [...bereich.options].some(o => o.value === 'Einzelperson')) { bereich.value = 'Einzelperson'; bereich.dispatchEvent(new Event('change', { bubbles: true })); }
}
