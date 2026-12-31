/* Verbindung (ab 1.88.0), zuerst auf «Für Unternehmen», Abschnitt «Zwei Dialoge»: Aus jedem Kasten wachsen Linien zu den möglichen Wegen.
   data-grafik="verbindung" an der Liste, je Zeile: [data-v="kasten"], [data-v="stamm"], [data-v="senkrecht"], [data-v="ast"], [data-v="ziel"].
   Jede Zeile läuft einmal, sobald sie im Bild ist. Ohne Skript und bei «Bewegung reduzieren» steht alles fertig da. */
import { sichtbar } from './util.js';

const WEICH = 'cubic-bezier(.2,.7,.2,1)';
const AUF = [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }];

export function verbindung(el) {
  [...el.children].forEach(z => {
    /* ab 2.9.2: Beim Darüberfahren oder mit der Tastatur bleibt nur der Ast zum gewählten Weg rot */
    const W = [...z.querySelectorAll('[data-v="ziel"]')], A = [...z.querySelectorAll('[data-v="ast"]')];
    if (W.length > 1 && W.length === A.length) W.forEach((w, i) => {
      const an = () => A.forEach((x, j) => { x.style.transition = 'background-color .3s'; x.style.backgroundColor = j === i ? '' : '#a0c4df'; }), aus = () => A.forEach(x => { x.style.backgroundColor = ''; });
      w.addEventListener('pointerenter', an); w.addEventListener('focus', an); w.addEventListener('pointerleave', aus); w.addEventListener('blur', aus);
    });
    const alle = n => [...z.querySelectorAll(`[data-v="${n}"]`)], T = alle('kasten').concat(alle('stamm'), alle('senkrecht'), alle('ast'), alle('ziel'));
    if (!T.length || z.getBoundingClientRect().top < innerHeight * .88) return; /* schon im Bild: nichts mehr verstecken */
    T.forEach(t => { t.style.opacity = 0; });
    let los = false;
    sichtbar(z, s => {
      if (!s || los) return;
      los = true;
      const spiel = (t, b, dauer, wann) => { t.style.opacity = ''; t.animate(b, { duration: dauer, delay: wann, easing: WEICH, fill: 'backwards' }); };
      /* 1.89.0: Linie und Ziele kommen zusammen, damit keine Linie ins Leere zeigt; nach rund einer Sekunde steht alles */
      alle('kasten').forEach(t => spiel(t, AUF, 450, 0));
      alle('ziel').forEach((t, i) => spiel(t, AUF, 450, 200 + i * 80));
      alle('stamm').forEach(t => spiel(t, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 250, 300));
      alle('senkrecht').forEach(t => spiel(t, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 250, 500));
      alle('ast').forEach(t => spiel(t, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 250, 700));
    }, '0px 0px -12% 0px');
  });
}
