/* Fassungen vergleichen (ab 1.88.0), nur auf der Testadresse *.webflow.io: Mehrere Abschnitte mit data-fassung="gruppe|Name" stehen im Designer
   untereinander. Auf der Testadresse zeigt die Seite einen davon, eine kleine Leiste darüber schaltet um. Auf der echten Adresse steht nur der erste.
   Nach dem Entscheid werden die übrigen Abschnitte im Designer gelöscht und das Attribut entfernt. */
export function fassungen() {
  const G = new Map();
  document.querySelectorAll('[data-fassung]').forEach(s => { const [g, n] = s.getAttribute('data-fassung').split('|'); if (!G.has(g)) G.set(g, []); G.get(g).push({ s, n: n || '' }); });
  const test = /\.webflow\.io$|^localhost$|^127\./.test(location.hostname) || location.protocol === 'file:';
  G.forEach((L, g) => {
    const zeig = i => { L.forEach((x, k) => { x.s.style.display = k === i ? '' : 'none'; if (x.b) { x.b.setAttribute('aria-pressed', k === i); x.b.style.background = k === i ? '#AA1351' : '#FFFFFF'; x.b.style.color = k === i ? '#FFFFFF' : '#1D3149'; } }); dispatchEvent(new Event('resize')); dispatchEvent(new Event('scroll')); };
    if (test && L.length > 1) {
      const d = document.createElement('div'); d.setAttribute('data-fassung-leiste', g);
      d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:12px 16px;background:#D9E7F2;color:#1D3149;font-size:15px;line-height:1.4';
      const t = document.createElement('span'); t.textContent = 'Zur Wahl:'; d.appendChild(t);
      L.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.n; b.style.cssText = 'min-height:44px;padding:8px 16px;border:1px solid #1D3149;border-radius:4px;font:inherit;font-weight:600;cursor:pointer'; b.onclick = () => zeig(i); x.b = b; d.appendChild(b); });
      L[0].s.before(d);
    }
    zeig(0);
  });
}
