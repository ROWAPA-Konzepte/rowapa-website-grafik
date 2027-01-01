/* Tore (ab 2.16.0, Runde 233): Zwei Türen mit einem Raum dahinter (Fit for Sales, Fit for Leadership). data-grafik="tore" am Paar.
   [data-tor="tor"]    die ganze Tür mit Text und Knopf (Link)
   [data-tor="blatt"]  das Türblatt, [data-tor="teil"] Bild, Satz und Lichtschein dahinter
   Kommen die Türen ins Bild, stehen sie einen Spalt offen (Klasse is-spalt): Man sieht, dass dahinter etwas wartet. Unter der Maus und mit
   der Tabulatortaste öffnet sich die Tür ganz (Klasse is-offen). Auf dem Handy öffnen sie sich nacheinander, wenn sie in der Mitte stehen.
   Wie weit und wie schnell, steht in Webflow in den Klassen tor_blatt (links) und tor_fluegel (rechts), je mit is-spalt und is-offen. Bei «Bewegung reduzieren» bleibt
   der Spalt, ganz öffnen sie ohne Fahrt. */
import { hatMaus } from './util.js';

export function tore(el) {
  const T = [...el.querySelectorAll('[data-tor="tor"]')];
  const setz = (t, k, an) => t.querySelectorAll(k === 'is-spalt' ? '[data-tor="blatt"]' : '[data-tor="blatt"],[data-tor="teil"]').forEach(e => e.classList.toggle(k, an));
  const auf = t => { setz(t, 'is-offen', true); }, zu = t => { setz(t, 'is-offen', false); };
  /* Im Designer und ohne Skript stehen die Türen einen Spalt offen. Sind sie noch nicht im Bild, schliesst das Skript sie zuerst. */
  if (el.getBoundingClientRect().top > innerHeight) T.forEach(t => setz(t, 'is-spalt', false));
  const maus = typeof hatMaus === 'function' ? hatMaus() : hatMaus;
  T.forEach(t => {
    t.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') auf(t); });
    t.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') zu(t); });
    t.addEventListener('focusin', () => { if (t.matches(':focus-visible')) auf(t); });
    t.addEventListener('focusout', () => zu(t));
  });
  const io = new IntersectionObserver(E => E.forEach(e => {
    if (!e.isIntersecting) return;
    io.disconnect();
    T.forEach((t, i) => setTimeout(() => { setz(t, 'is-spalt', true); if (!maus) setTimeout(() => auf(t), 900 + i * 500); }, 250 + i * 220));
  }), { threshold: .55 });
  io.observe(el);
}
