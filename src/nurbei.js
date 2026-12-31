/* Felder, die nur bei einer bestimmten Anfrageart erscheinen (ab 2.9.0): data-nur-bei="partner-werden" an einem Block im Formular.
   Der Wert ist der Name der Auswahl in Kleinbuchstaben mit Bindestrichen, mehrere mit Leerzeichen getrennt. Beim Wechsel der Anfrageart
   erscheint oder verschwindet der Block. Ausgeblendete Felder werden nicht mitgeschickt. Ohne Skript sind alle Felder sichtbar. */
import { kurz } from './vorwahl.js';

export function nurBei() {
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
