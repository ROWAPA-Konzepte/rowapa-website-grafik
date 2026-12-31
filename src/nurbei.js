/* Felder, die nur bei einer bestimmten Anfrageart erscheinen (ab 2.9.0): data-nur-bei="partner-werden" an einem Block im Formular.
   Der Wert ist der Name der Auswahl in Kleinbuchstaben mit Bindestrichen, mehrere mit Leerzeichen getrennt. Beim Wechsel der Anfrageart
   erscheint oder verschwindet der Block. Ausgeblendete Felder werden nicht mitgeschickt. Ohne Skript sind alle Felder sichtbar. */
import { kurz } from './vorwahl.js';

/* ab 2.9.2: Webflow liefert die Meldungen der Upload-Felder nur englisch aus. Hier stehen die deutschen Fassungen. */
const MELDUNG = { 'data-w-size-error': 'Die Datei ist grösser als 10 MB. Bitte wählen Sie eine kleinere Datei.', 'data-w-type-error': 'Dieses Dateiformat passt nicht. Bitte wählen Sie eine andere Datei.', 'data-w-generic-error': 'Das Hochladen hat nicht geklappt. Bitte versuchen Sie es noch einmal.' };
const deutsch = () => {
  document.querySelectorAll('.w-file-upload-error-msg').forEach(m => { Object.entries(MELDUNG).forEach(([k, v]) => m.setAttribute(k, v)); m.textContent = MELDUNG['data-w-size-error']; });
  document.querySelectorAll('.w-file-remove-link').forEach(x => x.setAttribute('aria-label', 'Datei entfernen'));
};

export function nurBei() {
  deutsch();
  document.querySelectorAll('[data-nur-bei]').forEach(el => {
    const form = el.closest('form'), feld = form && form.querySelector('select[name="Anfrageart"]');
    if (!feld) return;
    const arten = el.getAttribute('data-nur-bei').split(/\s+/).filter(Boolean);
    const stelle = () => {
      const an = arten.includes(kurz(feld.value));
      el.style.display = an ? '' : 'none';
      el.querySelectorAll('input,textarea,select').forEach(x => { x.disabled = !an; });
    };
    feld.addEventListener('change', stelle);
    stelle();
  });
}
