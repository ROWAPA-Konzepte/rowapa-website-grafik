/* Folge (ab 2.11.0, Runde 232): Ein Abschnitt baut sich einmal Schritt für Schritt auf und steht danach ruhig. Ein Modul für alle
   Abschnitte mit wenigen Punkten, bei denen Scrollen nichts bringt (Entscheid 713): Weggabelung, Strecke, Werkzeugkasten, Gespräch, Ebenen.
   data-grafik="folge" am Behälter, data-takt = Abstand zwischen zwei Schritten in Millisekunden (Standard 260).
   data-folge="3" an jedem Teil, das im dritten Schritt erscheint (gleiche Zahl = gleichzeitig, auch 2.5 möglich).
   data-art (Standard «auf»):  auf    blendet ein und steigt 16 px
                               y      Linie wächst nach unten
                               x      Linie wächst nach rechts
                               mitte  Linie wächst von der Mitte nach aussen
                               lang   waagrecht am Computer, senkrecht auf dem Handy (bis 767 px)
                               ab     Fläche deckt sich von oben nach unten auf (ab 2.16.0)
                               hoch   Bild deckt sich von unten nach oben auf (ab 2.16.0)
                               links  kommt von links, rechts kommt von rechts: zwei Kreise schieben sich ineinander (ab 2.16.0)
                               punkt  Kreis springt auf
                               ring   Kreislinie zeichnet sich im Uhrzeigersinn (Ausbildungskreislauf)
                               fach   Fach füllt sich von unten, sein Inhalt folgt
   data-dauer am Teil in Millisekunden (Standard 620). Startet, sobald ein Viertel des Behälters im Bild ist, und läuft nur einmal.
   Auf dem Handy startet jedes Teil, wenn es selbst ins Bild kommt: Sonst wäre der Aufbau vorbei, bevor man ihn sieht.
   Was beim Laden schon zu sehen ist, wird nie versteckt. Ohne Skript und bei «Bewegung reduzieren» steht alles fertig da. */
import { zahl } from './util.js';

/* Winkel für den Ring: nur eine angemeldete Eigenschaft lässt sich in der Maske bewegen */
const ring = (() => { try { CSS.registerProperty({ name: '--rg-ring', syntax: '<angle>', inherits: false, initialValue: '360deg' }); return true; } catch (e) { return false; } })();
const WEICH = 'cubic-bezier(.2,.7,.2,1)';
const WEGE = {
  auf: [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
  y: [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
  x: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
  mitte: [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }],
  ab: [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
  hoch: [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
  links: [{ opacity: 0, transform: 'translateX(-28%)' }, { opacity: 1, transform: 'none' }],
  rechts: [{ opacity: 0, transform: 'translateX(28%)' }, { opacity: 1, transform: 'none' }],
  punkt: [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.12)', offset: .7 }, { opacity: 1, transform: 'none' }],
  fach: [{ clipPath: 'inset(100% 0 0 0 round 6px)' }, { clipPath: 'inset(0 0 0 0 round 6px)' }]
};

export function folge(el) {
  const T = [...el.querySelectorAll('[data-folge]')].filter(t => t.animate);
  if (!T.length || el.getBoundingClientRect().top < innerHeight * .9) return;
  const handy = innerWidth < 768, takt = zahl(el, 'data-takt', 260), A = new Map();
  T.forEach(t => {
    let art = (t.getAttribute('data-art') || 'auf').trim();
    if (art === 'lang') art = handy ? 'y' : 'x';
    if (art === 'ring' && ring) t.style.maskImage = t.style.webkitMaskImage = 'conic-gradient(#000 var(--rg-ring), #0000 0)';
    const a = t.animate(art === 'ring' && ring ? [{ '--rg-ring': '0deg' }, { '--rg-ring': '360deg' }] : WEGE[art] || WEGE.auf, { duration: zahl(t, 'data-dauer', 620), easing: WEICH, fill: 'backwards', delay: handy ? 0 : (zahl(t, 'data-folge', 1) - 1) * takt });
    a.pause();
    const L = [a];
    if (art === 'fach') [...t.children].forEach((k, i) => {
      const b = k.animate(WEGE.auf, { duration: 460, easing: WEICH, fill: 'backwards', delay: (handy ? 0 : (zahl(t, 'data-folge', 1) - 1) * takt) + 260 + i * 70 });
      b.pause(); L.push(b);
    });
    L.forEach(x => { x.onfinish = () => { x.cancel(); if (art === 'ring') t.style.maskImage = t.style.webkitMaskImage = ''; }; });
    A.set(t, L);
  });
  const los = L => L.forEach(x => x.play());
  const blick = new IntersectionObserver(E => E.forEach(e => {
    if (!e.isIntersecting) return;
    blick.unobserve(e.target);
    if (handy) los(A.get(e.target)); else A.forEach(los);
  }), handy ? { rootMargin: '0px 0px -12% 0px' } : { threshold: Math.min(.25, innerHeight * .25 / Math.max(1, el.offsetHeight)) });
  if (handy) T.forEach(t => blick.observe(t)); else blick.observe(el);
}
