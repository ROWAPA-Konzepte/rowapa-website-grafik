/* Blog und Wissen (ab 2.8.0).
   beitraege() läuft auf jeder Seite von selbst:
     data-beitrag="kurzname"  : Die Karte führt zu /blog/kurzname. In Webflow an das Feld «Slug» binden; Ersatz ohne Skript ist der Link im Designer.
                                Ab 2.8.4 auch an einem Rahmen: Dann führt der erste Link darin zum Beitrag (für Karten aus einer Komponente).
     data-datum="tag"         : Ein Datum aus dem CMS erscheint als 24.04.2026, "lang" als 24. April 2026.
     data-nachsatz=" Min."    : hängt etwas an einen Wert aus dem CMS an.
     data-weitere="3"         : Liste mit anderen Beiträgen. Der gerade gelesene fällt weg, es bleiben höchstens so viele wie angegeben
                                (ab 2.8.2), Beiträge zum selben Thema zuerst (ab 2.8.5). Thema und Auswahl sind am Rahmen einstellbar (ab 2.12.1),
                                so bei den Abschnitten «Insights» unter «Was wir tun».
                                Ab 2.19.1 auch ohne data-beitrag: Dann fällt die Karte weg, deren Link zur geöffneten Seite führt (Unterlagen).
   data-grafik="inhalt" am Block eines Beitrags: liest alle H2 aus [data-inhalt="text"], gibt ihnen eine Sprungmarke und füllt jede
     [data-inhalt="liste"] (Vorlage ist der erste Link darin). Beim Lesen ist der aktuelle Abschnitt markiert (Klasse is-aktiv).
     Bei weniger als drei Zwischentiteln verschwinden die Blöcke [data-inhalt="block"]. */
import { reduziert } from './util.js';

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function beitraege() {
  document.querySelectorAll('[data-beitrag]').forEach(e => { const s = e.getAttribute('data-beitrag').trim(), a = e.matches('a') ? e : e.querySelector('a'); if (s && a) a.setAttribute('href', '/blog/' + encodeURIComponent(s)); });
  document.querySelectorAll('[data-weitere]').forEach(l => {
    const hier = decodeURIComponent(location.pathname.replace(/\/$/, '').split('/').pop()), max = parseInt(l.getAttribute('data-weitere'), 10) || 3;
    const A = [...l.querySelectorAll('.w-dyn-item')].filter(e => { const a = e.querySelector('[data-beitrag]'), weg = a ? a.getAttribute('data-beitrag').trim() === hier : [...e.querySelectorAll('a[href]')].some(x => x.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')); if (weg) e.style.display = 'none'; return !weg; });
    /* ab 2.8.5: Zuerst Beiträge zum selben Thema (.checks_marke wie die letzte Angabe im Kopf der Seite), dann die neusten.
       ab 2.12.1: Ein Rahmen darum kann beides vorgeben: data-thema="Sales, Recruiting" (Reihenfolge zählt) und data-zuerst="kurzname, kurzname" */
    const rahmen = l.closest('[data-thema],[data-zuerst]'), liste = n => (rahmen && rahmen.getAttribute(n) || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    const K = [...document.querySelectorAll('.header-unterseite_bereich')].pop(), zuerst = liste('data-zuerst'), themen = liste('data-thema');
    if (!themen.length && K) themen.push(K.textContent.trim().toLowerCase());
    const rang = e => {
      const s = (e.querySelector('[data-beitrag]')?.getAttribute('data-beitrag') || '').trim().toLowerCase(), m = (e.querySelector('.checks_marke')?.textContent || '').trim().toLowerCase();
      const i = zuerst.indexOf(s), k = themen.indexOf(m);
      return i >= 0 ? i : 100 + (k >= 0 ? k : 50);
    };
    const R = A.map((e, i) => [rang(e), i, e]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
    R.forEach((e, i) => { e.style.display = i < max ? '' : 'none'; });
    R.slice(0, max).reverse().forEach(e => e.parentElement.prepend(e));
  });
  document.querySelectorAll('[data-datum]').forEach(e => {
    /* Webflow schreibt den Monat in der Sprache der Website: «März 25, 2025» */
    const m = e.textContent.trim().match(/^([^\s\d.]+)\.? (\d{1,2}), (\d{4})/), n = m ? MONATE.findIndex(x => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3))) : -1;
    const d = n >= 0 ? new Date(+m[3], n, +m[2]) : new Date(e.textContent.trim()); if (isNaN(d)) return;
    const z = n => String(n).padStart(2, '0');
    e.textContent = e.getAttribute('data-datum') === 'lang' ? `${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}` : `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}`;
  });
  document.querySelectorAll('[data-nachsatz]').forEach(e => { const t = e.textContent.trim(), n = e.getAttribute('data-nachsatz'); if (t && !t.endsWith(n.trim())) e.textContent = t + n.replace(/^ /, '\u00a0'); });
}

export function inhalt(el) {
  const T = el.querySelector('[data-inhalt="text"]'), L = [...el.querySelectorAll('[data-inhalt="liste"]')], B = el.querySelectorAll('[data-inhalt="block"]');
  const H = T ? [...T.querySelectorAll('h2')].filter(h => h.textContent.trim()) : [];
  if (H.length < 3 || !L.length) { B.forEach(b => { b.style.display = 'none'; }); return; }
  /* ab 2.8.6: Der Zwischentitel steht nach dem Sprung unter dem Menü (scroll-margin wirkt auf dieser Seite nicht) */
  const hin = (h, sanft) => scrollTo({ top: scrollY + h.getBoundingClientRect().top - 96, behavior: sanft ? 'smooth' : 'instant' });
  const kennt = new Set();
  H.forEach((h, i) => {
    let k = h.textContent.trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'abschnitt-' + (i + 1);
    while (kennt.has(k) || document.getElementById(k)) k += '-' + (i + 1);
    kennt.add(k); h.id = k;
  });
  const alle = L.map(l => {
    const v = l.querySelector('a'); if (!v) return [];
    const A = H.map(h => { const a = v.cloneNode(false); a.classList.remove('is-aktiv'); a.setAttribute('href', '#' + h.id); a.textContent = h.textContent.trim(); a.setAttribute('data-kein-schein', ''); return a; });
    l.replaceChildren(...A);
    A.forEach((a, i) => a.addEventListener('click', e => {
      e.preventDefault(); const d = a.closest('details'); if (d) d.open = false;
      hin(H[i], !reduziert()); history.replaceState(null, '', '#' + H[i].id);
    }));
    return A;
  });
  let jetzt = -1, wartet = false;
  const pruef = () => {
    wartet = false; let n = 0; const linie = innerHeight * .33;
    H.forEach((h, i) => { if (h.getBoundingClientRect().top < linie) n = i; });
    if (n === jetzt) return; jetzt = n;
    alle.forEach(A => A.forEach((a, i) => { a.classList.toggle('is-aktiv', i === n); if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }));
  };
  addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(pruef); } }, { passive: true });
  pruef();
  if (location.hash.length > 1) { const z = H.find(h => '#' + h.id === decodeURIComponent(location.hash)); if (z) setTimeout(() => hin(z, false), 80); }
}
