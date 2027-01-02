/* Prioritäten im Header der Werft (ab 1.86.0, Entscheid 547): data-grafik="prioritaeten" auf der Bühne im Tablet. Darin:
   - [data-prio="thema"]  ein Thema aus dem Leben; data-ziel="1-1" nennt Spalte und Platz, auf den es gezogen wird
   - [data-prio="platz"]  die Plätze, data-platz="1-1" (Spalte 1 bis 3, Platz 1 oder 2)
   - [data-prio="fertig"] Satz und Knopf, die am Schluss aufleuchten
   Die Bühne ist 960 × 540 gezeichnet und wird wie ein Bild auf die Breite des Tablets verkleinert. Ein Finger zieht Thema um Thema
   nach unten, tauscht am Schluss zwei Prioritäten und die Themen gleiten gemeinsam zurück. Der Loop beginnt mit dem fertigen Bild, das
   auch als Standbild darunter liegt: kein Sprung beim Laden und keiner beim Neubeginn.
   Beim ersten Mal stehen die Themen noch ungeordnet da und der Finger zieht gleich das erste, zusammen mit dem Aufbau des Headers
   (ab 2.19.2, Runde 238). Erst nach dem ersten Durchgang bleibt das fertige Bild 2,6 Sekunden stehen, damit man es lesen kann.
   Bei «Bewegung reduzieren» steht das fertige Bild. */
import { reduziert, sichtbar } from './util.js';

export function prioritaeten(b) {
  const alle = n => [...b.querySelectorAll(`[data-prio="${n}"]`)], T = alle('thema'), P = {}, [fertig] = alle('fertig'), feld = b.parentElement;
  alle('platz').forEach(p => { P[p.getAttribute('data-platz')] = p; });
  if (!T.length || T.some(t => !P[t.getAttribute('data-ziel')])) return;
  const gross = () => { b.style.transform = `scale(${feld.clientWidth / 960})`; };
  b.style.transformOrigin = '0 0'; gross();
  new ResizeObserver(gross).observe(feld);
  b.style.visibility = 'visible'; b.style.opacity = 1;
  /* Lage innerhalb der Bühne, unabhängig von Verkleinerung und Neigung */
  const lage = e => { let x = 0, y = 0; for (let n = e; n && n !== b; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
  const weg = (t, ziel) => { const a = lage(t), z = lage(P[ziel]); return [z[0] - a[0] + (P[ziel].offsetWidth - t.offsetWidth) / 2, z[1] - a[1] + (P[ziel].offsetHeight - t.offsetHeight) / 2]; };
  const stand = T.map(() => [0, 0]), setze = (i, [x, y], ms) => { T[i].style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,.05,.25,1), box-shadow .2s` : 'none'; T[i].style.transform = `translate(${x}px,${y}px)`; stand[i] = [x, y]; };
  const licht = (an, ms = 400) => { if (fertig) { fertig.style.transition = `opacity ${ms}ms`; fertig.style.opacity = an ? 1 : 0; } };
  let an = false, lauf = 0, erst = true;
  const nach = b.getAttribute('data-tausch'), l = T.length - 1, letzt = T[l].getAttribute('data-ziel'), k = T.findIndex(t => t.getAttribute('data-ziel') === nach), tausch = k > -1 && nach !== letzt;
  const amSchluss = () => { T.forEach((t, i) => setze(i, weg(t, tausch && i === l ? nach : tausch && i === k ? letzt : t.getAttribute('data-ziel')))); licht(true, 0); };
  const amAnfang = () => { T.forEach((_, i) => setze(i, [0, 0])); licht(false, 0); };
  const ruhe = () => (reduziert() ? amSchluss() : amAnfang());
  ruhe();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!lauf || reduziert()) ruhe(); });
  if (reduziert()) return;
  const f = document.createElement('div');
  f.setAttribute('aria-hidden', 'true');
  Object.assign(f.style, { position: 'absolute', left: 0, top: 0, width: '52px', height: '52px', margin: '-26px 0 0 -26px', borderRadius: '50%', background: 'rgba(170,19,81,.28)', border: '4px solid #AA1351', boxSizing: 'border-box', opacity: 0, zIndex: 9, pointerEvents: 'none' });
  b.appendChild(f);
  const mitte = i => { const a = lage(T[i]); return [a[0] + stand[i][0] + T[i].offsetWidth * .72, a[1] + stand[i][1] + T[i].offsetHeight * .62]; };
  const finger = ([x, y], ms, an = 1, druck) => { f.style.transition = `translate ${ms}ms cubic-bezier(.45,.05,.25,1), opacity .25s, scale .18s`; f.style.translate = `${x}px ${y}px`; f.style.opacity = an; f.style.scale = druck ? .8 : 1; };
  const warte = ms => new Promise(r => setTimeout(r, ms));
  async function ziehe(i, ziel, ich, rasch) {
    finger(mitte(i), rasch ? 0 : 380); await warte(rasch ? 260 : 420); if (ich !== lauf) return;
    finger(mitte(i), 100, 1, true); T[i].style.zIndex = 5; T[i].style.boxShadow = '0 16px 32px rgba(29,49,73,.28)'; await warte(140); if (ich !== lauf) return;
    setze(i, weg(T[i], ziel), 620); finger(mitte(i), 620, 1, true); await warte(660); if (ich !== lauf) return;
    T[i].style.boxShadow = ''; T[i].style.zIndex = ''; finger(mitte(i), 100); await warte(120);
  }
  async function spiele() {
    const ich = ++lauf;
    const gleich = erst; erst = false;
    if (gleich) amAnfang(); else amSchluss();
    finger(gleich ? mitte(0) : [560, 470], 0, 0);
    for (let n = 0; an && ich === lauf; n++) {
      const rasch = gleich && !n;
      if (!rasch) { await warte(2600); if (ich !== lauf) return; licht(false); T.forEach((_, i) => setze(i, [0, 0], 900)); await warte(1500); }
      for (let i = 0; i < T.length && ich === lauf; i++) await ziehe(i, T[i].getAttribute('data-ziel'), ich, rasch && !i);
      if (ich !== lauf) return;
      /* umentscheiden: Das letzte Thema wird wichtiger, dafür rutscht ein anderes nach hinten */
      await warte(500); if (ich !== lauf) return;
      if (tausch) { setTimeout(() => { if (ich === lauf) setze(k, weg(T[k], letzt), 620); }, 720); await ziehe(l, nach, ich); }
      if (ich !== lauf) return;
      finger(mitte(l), 200, 0); licht(true);
    }
  }
  sichtbar(feld, s => { if (s === an) return; an = s; if (s) spiele(); else lauf++; });
}
