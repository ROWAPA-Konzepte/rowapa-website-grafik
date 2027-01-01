/* Sprung zu einer haftenden Karte (ab 2.17.3). Karten, die sich mit position: sticky übereinanderschieben, trifft der Browser nicht: Er landet um die
   Hafthöhe daneben, bei Direktlinks von aussen sogar bei einer anderen Karte. Hier gilt der Platz der Karte im Ablauf, ohne das Haften.
   Genutzt von register.js und, auf den Themenseiten, von den vier grossen Karten (thema_hebel-liste). */
import { reduziert } from './util.js';

export function sprung(K, nach) {
  /* Platz der Karte im Ablauf: dafür kurz lösen, messen, wieder haften */
  const platz = k => {
    const oben = parseFloat(getComputedStyle(k).top) || 0, vorher = K.map(x => x.style.top);
    K.forEach(x => { x.style.position = 'relative'; x.style.top = '0'; });
    const y = k.getBoundingClientRect().top + scrollY;
    K.forEach((x, i) => { x.style.position = ''; x.style.top = vorher[i]; });
    return y - Math.max(oben, 0);
  };
  const zu = (k, weich) => scrollTo({ top: platz(k) + 2, behavior: weich && !reduziert() ? 'smooth' : 'instant' });
  const karte = h => K.find(x => x.id && '#' + x.id === decodeURIComponent(h));
  const zurKarte = () => { const k = karte(location.hash); if (k) zu(k, false); return !!k; };
  addEventListener('hashchange', zurKarte);
  if (location.hash.length > 1 && zurKarte()) {
    let frei = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { frei = true; }, { once: true, passive: true }));
    const nochmals = Z => Z.forEach(ms => setTimeout(() => { if (!frei) zurKarte(); }, ms));
    nochmals([200, 700, 1700]);
    /* Ist alles geladen, springt der Browser von sich aus noch einmal */
    if (document.readyState !== 'complete') addEventListener('load', () => nochmals([50, 300, 900]), { once: true });
  }
  /* Link auf derselben Seite, der zu einer Karte führt. Links im Hauptmenü bleiben wie bisher (hashchange). */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.closest('.w-nav')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash.length < 2) return;
    const k = karte(u.hash);
    if (!k) return;
    e.preventDefault(); e.stopPropagation();
    if (location.hash !== u.hash) history.pushState(null, '', u.hash);
    zu(k, true);
    if (nach) nach(k);
  }, true);
  return k => zu(k, true);
}

/* Themenseiten: läuft von selbst */
export function themensprung() {
  const l = document.querySelector('.thema_hebel-liste');
  if (l && !l.dataset.sprung) { l.dataset.sprung = 'ja'; sprung([...l.children]); }
}
