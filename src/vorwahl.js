/* Vorauswahl im Kontaktformular (ab 1.82.0): Ein Knopf darf auf /kontakt?anfrage=kompass-demo zeigen, dann steht im Auswahlfeld
   «Anfrageart» bereits «Kompass-Demo». Der Teil nach «anfrage=» ist der Name der Auswahl in Kleinbuchstaben mit Bindestrichen.
   Gesucht wird das Feld mit dem Namen «Anfrageart» (Webflow vergibt die ID selbst). Neue Auswahlen im Designer brauchen keine Änderung am Skript. Ohne Treffer bleibt die erste Auswahl stehen. */
export const kurz = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function vorwahl() {
  const angaben = new URLSearchParams(location.search), wunsch = kurz(angaben.get('anfrage'));
  const feld = wunsch && document.querySelector('select[name="Anfrageart"]');
  if (!feld || !feld.options) return;
  const treffer = [...feld.options].find(o => kurz(o.value) === wunsch || kurz(o.textContent) === wunsch);
  if (!treffer) return;
  feld.value = treffer.value;
  feld.dispatchEvent(new Event('change', { bubbles: true }));
  // ab 1.98.0: Diese Anfragen kommen von Einzelpersonen, darum ist das Feld «Bereich» gleich mitgewählt (ab 1.98.2 auch alle CAS-Anfragen, ab 2.3.3 «Fit for …»)
  // ab 2.8.3 auch E-Learnings und Broker Excellence; «Partner werden» wählt den Bereich «Partnerschaft»
  const wer = wunsch === 'partner-werden' ? 'Partnerschaft' : ['persoenliche-beratung', 'souveraen-ich', 'e-learnings', 'broker-excellence'].includes(wunsch) || /^(cas-|fit-for-)/.test(wunsch) ? 'Einzelperson' : '';
  const bereich = wer && document.querySelector('select[name="Bereich"]');
  if (bereich && [...bereich.options].some(o => o.value === wer)) { bereich.value = wer; bereich.dispatchEvent(new Event('change', { bubbles: true })); }
  // ab 2.4.0: &angebot=Lead Generator schreibt das gewählte Angebot ins Feld «Anliegen», damit es in der Anfrage steht
  const angebot = (angaben.get('angebot') || '').replace(/[<>]/g, '').trim().slice(0, 80), text = angebot && document.querySelector('textarea[name="Anliegen"]');
  if (text && !text.value) text.value = `Angebot: ${angebot}\n`;
  // ab 2.4.0: Wer über einen Knopf mit Anfrage kommt, landet beim Formular statt am Seitenanfang
  // ab 2.14.0: Ziel ist der Block mit dem Titel über dem Formular, sonst läge der Titel unter dem Menü
  const form = feld.closest('form');
  let ziel = form;
  while (ziel && ziel.parentElement && !ziel.querySelector('h2')) ziel = ziel.parentElement;
  if (!ziel || ziel.matches('main,body,.main-wrapper,.page-wrapper')) ziel = form;
  if (form && !location.hash) requestAnimationFrame(() => { if (scrollY < 40 && form.getBoundingClientRect().top > innerHeight * .6) scrollTo({ top: ziel.getBoundingClientRect().top + scrollY - 104, behavior: 'instant' }); });
}
