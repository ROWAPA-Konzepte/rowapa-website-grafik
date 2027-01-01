/* Hauptmenü (ab 1.95.0, Entscheide 594 und 595): läuft auf jeder Seite von selbst.
   1. Wo bin ich? Der Menüpunkt, zu dem die offene Seite gehört, erhält die Klasse is-hier (roter Strich, Gestaltung in Webflow), ebenso der
      Eintrag im aufgeklappten Menü und im Handymenü. Zugeordnet wird über die Links im Menü; steht eine Seite in zwei Menüs, zählt das hintere
      («Digitale Lösungen» vor «Was wir tun»). Ein Link auf einen Abschnitt
      (/ueber-uns#partner) zählt nur, wenn die Seite in keinem Menü einen eigenen Link hat (ab 2.10.2, «Über uns» leuchtete sonst bei «Partner werden»). Seiten ohne eigenen Link: gleicher erster Teil der Adresse (/themen/…, /entwicklung/…) oder das
      Attribut data-menue-auch am Dropdown, z. B. "/blog/ /webinare/".
   2. Öffnen erst mit Absicht: Webflow klappt auf, sobald die Maus den oberen Rand streift. Hier zählt erst, wer 220 ms beim Wort bleibt
      (Wort plus 10 px rundum). Ist schon ein Menü offen, wechselt es nach 120 ms. Klick, Tastatur und Schliessen bleiben wie in Webflow.
      Einstellbar an der Navigation: data-menue-warten, data-menue-wechsel (Millisekunden). */
import { zahl } from './util.js';

const glatt = p => p.replace(/\/+$/, '') || '/';

function woBinIch(nav) {
  const hier = glatt(location.pathname), D = [...nav.querySelectorAll('.navbar_menu .navbar_dropdown')];
  const ziele = e => [...e.querySelectorAll('a[href]:not([href^="#"])')].map(a => ({ a, u: new URL(a.href, location.href) })).filter(x => x.u.origin === location.origin && glatt(x.u.pathname) !== '/');
  if (hier !== '/') {
    const teil = '/' + hier.split('/')[1] + '/', L = D.map(d => ({ d, z: ziele(d) }));
    const treffer = L.filter(x => x.z.some(y => glatt(y.u.pathname) === hier && !y.u.hash)).pop()
      || L.filter(x => x.z.some(y => glatt(y.u.pathname) === hier)).pop()
      || L.filter(x => (x.d.getAttribute('data-menue-auch') || '').split(/\s+/).some(t => t && (hier + '/').startsWith(t))).pop()
      || L.filter(x => x.z.some(y => y.u.pathname.startsWith(teil) && y.u.pathname.length > teil.length)).pop();
    if (treffer) {
      const w = treffer.d.querySelector('.w-dropdown-toggle');
      if (w) w.classList.add('is-hier');
      treffer.z.filter(y => glatt(y.u.pathname) === hier && !y.u.hash).slice(0, 1).forEach(y => y.a.classList.add('is-hier'));
    }
    const H = nav.querySelector('.navbar_mobile-list');
    if (H) ziele(H).filter(y => glatt(y.u.pathname) === hier && !y.u.hash).slice(0, 1).forEach(y => y.a.classList.add('is-hier'));
  }
}

function absicht(nav) {
  const $ = window.jQuery, D = [...nav.querySelectorAll('.navbar_menu .navbar_dropdown[data-hover="true"]')];
  if (!$ || !D.length) return;
  const warten = zahl(nav, 'data-menue-warten', 220), wechsel = zahl(nav, 'data-menue-wechsel', 120), RAND = 10;
  const kopf = d => d.querySelector('.w-dropdown-toggle'), offen = d => kopf(d).classList.contains('w--open');
  let uhr = 0, wer = null, durch = false, seit = 0;
  const halt = () => { clearTimeout(uhr); uhr = 0; wer = null; };
  const auf = d => { seit = performance.now(); durch = true; $(kopf(d)).trigger('mouseenter'); durch = false; };
  /* Webflow öffnet über «mouseover». Solange das Menü zu ist, erreicht es dieses Ereignis nicht. */
  document.addEventListener('mouseover', e => {
    if (durch || !e.target.closest) return;
    const d = e.target.closest('.navbar_dropdown');
    if (d && D.includes(d) && !offen(d)) e.stopPropagation();
  }, true);
  const beim = e => D.find(d => {
    const r = [...kopf(d).children].map(c => c.getBoundingClientRect()).filter(q => q.width);
    return r.length && e.clientX >= Math.min(...r.map(q => q.left)) - RAND && e.clientX <= Math.max(...r.map(q => q.right)) + RAND
      && e.clientY >= Math.min(...r.map(q => q.top)) - RAND && e.clientY <= Math.max(...r.map(q => q.bottom)) + RAND;
  });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    if (e.clientY > 160 && !wer) return;
    const d = beim(e);
    if (!d || offen(d)) { halt(); return; }
    if (d === wer) return;
    halt(); wer = d;
    uhr = setTimeout(() => { const z = wer; halt(); if (z && !offen(z)) auf(z); }, D.some(offen) ? wechsel : warten);
  }, { passive: true });
  /* Klick öffnet sofort. Wer klickt, kurz nachdem es von selbst aufging, will es nicht gleich wieder schliessen. */
  addEventListener('pointerdown', halt, { passive: true, capture: true });
  document.addEventListener('mouseup', e => {
    const k = e.target.closest && e.target.closest('.w-dropdown-toggle'), d = k && D.find(x => kopf(x) === k);
    if (!d || e.button || matchMedia('(hover: none)').matches) return;
    if (!offen(d)) { e.stopPropagation(); auf(d); } else if (performance.now() - seit < 500) e.stopPropagation();
  }, true);
}

export function menue() {
  const nav = document.querySelector('.navbar_component');
  if (!nav || nav.dataset.menue) return;
  nav.dataset.menue = 'ja';
  woBinIch(nav);
  absicht(nav);
}
