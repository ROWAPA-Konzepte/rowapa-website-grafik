/* Showroom (ab 1.62.0): Auswahl zwischen mehreren Lösungen, zuerst auf «Digitale Lösungen».
   data-grafik="showroom" an der Section. Darin:
   - [data-show="wahl"]   ein Knopf je Lösung (Reihenfolge = Reihenfolge der Tafeln)
   - [data-show="tafel"]  eine Tafel je Lösung mit Bildern (.dl-bild) und Text
   - [data-show="steuer"] leeres Feld in der Tafel; hier entstehen Pfeile und Punkte, wenn es mehrere Bilder gibt
   Ohne Skript stehen alle Tafeln untereinander und zeigen ihr erstes Bild. Links mit data-show-ziel="2" (ab 1 gezählt)
   irgendwo auf der Seite wählen die Lösung und führen zum Showroom.
   ab 1.83.0: Ein .dl-bild darf auch ein <video> sein. Es läuft stumm in Schleife, aber nur, wenn seine Lösung gewählt ist, es vorne steht
   und der Showroom im Bild ist. Bei «Bewegung reduzieren» bleibt das Standbild (poster). */
import { reduziert } from './util.js';

/* ab 1.81.0: Auf hellem Grund (Section mit theme-hell oder theme-soft) sind Pfeile und Punkte dunkel. Lösen sich darüber Karten in Punkte
   auf (karten.js, data-ziel="[data-show=reihe]"), sammeln sie sich in den Symbolen der Knöpfe ([data-show="symbol"]). */
const TON = { dunkel: ['#D6407E', 'rgba(160,196,223,.3)', 'rgba(160,196,223,.1)', '#fff', 'rgba(160,196,223,.22)', '#A0C4DF'], hell: ['#AA1351', 'rgba(29,49,73,.22)', '#fff', '#1D3149', 'rgba(29,49,73,.28)', '#4A5A70'] };

export function showroom(root) {
  const wahl = [...root.querySelectorAll('[data-show="wahl"]')];
  const tafeln = [...root.querySelectorAll('[data-show="tafel"]')];
  if (!wahl.length || wahl.length !== tafeln.length) return;
  const ruhig = reduziert(), F = TON[root.matches('.theme-hell, .theme-soft') ? 'hell' : 'dunkel'], reihe = wahl[0].parentElement;
  reihe.kartenPunkte = () => { const o = reihe.getBoundingClientRect(); return wahl.map(w => (w.querySelector('[data-show="symbol"]') || w).getBoundingClientRect()).map(q => ({ x: q.left - o.left + q.width / 2, y: q.top - o.top + q.height / 2, r: Math.min(q.width, q.height) / 2 })); };
  wahl[0].parentElement.setAttribute('role', 'tablist');

  let gewaehlt = 0, imBild = false;
  const filme = [...root.querySelectorAll('video.dl-bild')];
  const spiele = () => filme.forEach(v => {
    const an = !ruhig && imBild && tafeln[gewaehlt].contains(v) && v.classList.contains('is-vorn');
    if (!an) { v.pause(); return; }
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  });
  filme.forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; });
  if (filme.length) new IntersectionObserver(e => { imBild = e[e.length - 1].isIntersecting; spiele(); }, { threshold: .1 }).observe(filme[0].closest('[data-show="tafel"]').parentElement);

  const bilder = tafeln.map((t, i) => {
    const b = [...t.querySelectorAll('.dl-bild')], feld = t.querySelector('[data-show="steuer"]');
    t.id = t.id || 'showroom-' + (i + 1);
    t.setAttribute('role', 'tabpanel');
    let n = 0;
    const zeige = k => {
      n = (k + b.length) % b.length;
      b.forEach((e, j) => { e.classList.toggle('is-vorn', j === n); e.setAttribute('aria-hidden', j === n ? 'false' : 'true'); });
      spiele();
      if (!feld || b.length < 2) return;
      feld.querySelectorAll('i').forEach((p, j) => { p.style.background = j === n ? F[0] : F[1]; });
      feld.querySelector('em').textContent = (n + 1) + ' von ' + b.length;
    };
    if (feld && b.length > 1) {
      feld.innerHTML = '<button type="button" aria-label="Vorheriges Bild">‹</button>' + b.map(() => '<i></i>').join('') + '<button type="button" aria-label="Nächstes Bild">›</button><em></em>';
      feld.querySelectorAll('button').forEach((k, j) => {
        Object.assign(k.style, { width: '44px', height: '44px', borderRadius: '50%', border: '0', cursor: 'pointer', background: F[2], color: F[3], font: 'inherit', fontSize: '1.25rem', lineHeight: '1', boxShadow: 'inset 0 0 0 1px ' + F[4] });
        k.addEventListener('click', () => zeige(n + (j ? 1 : -1)));
      });
      feld.querySelectorAll('i').forEach(p => Object.assign(p.style, { width: '8px', height: '8px', borderRadius: '50%', transition: 'background .3s' }));
      Object.assign(feld.querySelector('em').style, { fontStyle: 'normal', fontSize: '.8rem', color: F[5], marginLeft: '.4rem' });
    }
    zeige(0);
    return zeige;
  });

  const waehle = (i, fokus) => {
    if (i !== gewaehlt) filme.forEach(v => { if (tafeln[i].contains(v)) v.currentTime = 0; }); /* ab 1.92.0: Film beginnt beim Wechsel von vorn */
    gewaehlt = i;
    wahl.forEach((w, j) => {
      const an = j === i;
      w.classList.toggle('is-gewaehlt', an);
      w.setAttribute('role', 'tab');
      w.setAttribute('aria-selected', an ? 'true' : 'false');
      w.setAttribute('aria-controls', tafeln[j].id);
      w.tabIndex = an ? 0 : -1;
      tafeln[j].style.display = an ? '' : 'none';
    });
    bilder[i](0);
    if (!ruhig && tafeln[i].animate) tafeln[i].animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (fokus) wahl[i].focus({ preventScroll: true });
  };
  wahl.forEach((w, i) => {
    w.addEventListener('click', () => waehle(i));
    w.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(i); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); waehle((i + (e.key === 'ArrowRight' ? 1 : -1) + wahl.length) % wahl.length, true); }
    });
  });
  document.querySelectorAll('[data-show-ziel]').forEach(l => l.addEventListener('click', e => {
    const i = parseInt(l.getAttribute('data-show-ziel'), 10) - 1;
    if (!wahl[i]) return;
    e.preventDefault();
    waehle(i);
    wahl[0].parentElement.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'center' });
  }));
  /* ab 1.65.0: Ein Anker in der Adresse (z. B. /digitale-loesungen#lotse) wählt die Tafel mit dieser ID, etwa aus dem Menü */
  const ausAdresse = () => {
    const i = tafeln.findIndex(t => t.id && '#' + t.id === location.hash);
    if (i < 0) return false;
    waehle(i);
    requestAnimationFrame(() => root.scrollIntoView({ behavior: 'instant', block: 'start' }));
    return true;
  };
  addEventListener('hashchange', ausAdresse);
  if (!ausAdresse()) waehle(0);
}
