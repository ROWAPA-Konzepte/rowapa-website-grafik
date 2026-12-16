/* Punktfigur: baut sich einmal aus dem Standbild auf und ruht dann.
   Das Standbild (PNG mit transparentem Hintergrund) ist die Vorlage: Die Figur setzt sich aus kleinen
   Ausschnitten genau dieses Bildes zusammen, die von unten an ihren Platz fliegen; am Ende steht das Original.
   Das Bild wird dafür weder ein zweites Mal geladen noch ausgelesen. */
import { clamp, easeOut, zahl, sobaldNahe, takt, istHandy, beiMaus } from './util.js';

const gruppen = new WeakMap();

/* Lage des sichtbaren Bildes im Element (object-fit / object-position) */
function bildRahmen(img) {
  const bw = img.clientWidth, bh = img.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight, cs = getComputedStyle(img);
  let w = bw, h = bh;
  if (cs.objectFit === 'cover' || cs.objectFit === 'contain') {
    const s = cs.objectFit === 'cover' ? Math.max(bw / nw, bh / nh) : Math.min(bw / nw, bh / nh);
    w = nw * s; h = nh * s;
  }
  const pos = cs.objectPosition.split(' ').map(p => (p.endsWith('%') ? parseFloat(p) / 100 : 0.5));
  return { x: (bw - w) * pos[0], y: (bh - h) * (pos[1] ?? 0.5), w, h, bw, bh };
}

export function figur(box, art, opt) {
  /* ab 1.58.0: opt.fertig meldet einmal, sobald der erste Aufbau steht (oder das Standbild gezeigt wird) */
  let gemeldet = false;
  const melde = () => { if (!gemeldet) { gemeldet = true; if (opt && opt.fertig) opt.fertig(); } };
  const img = box.querySelector('img');
  if (!img) { melde(); return; }
  const sec = box.closest('section') || document.body;
  const liste = gruppen.get(sec) || [];
  liste.push(box); gruppen.set(sec, liste);
  const index = liste.length - 1;

  /* nur PNG (transparenter Hintergrund); bereits im Bild beim Laden: Standbild lassen,
     ausser data-start="sofort" (z. B. Lupe im Header der Unterseiten, ab 1.19.0) */
  const sofort = (box.getAttribute('data-start') || '').trim().toLowerCase() === 'sofort';
  const zeige = () => { img.style.opacity = sofort ? '1' : ''; };
  /* ab 1.28.0: Kommt die Seite über den Seitenwechsel (html[data-rg-angekommen], Kopf-Skript ab 1.2.0), ist sie schon
     vollständig eingefahren; die Figur bleibt dann als Standbild stehen und baut sich nicht noch einmal auf */
  if (sofort && document.documentElement.hasAttribute('data-rg-angekommen')) { zeige(); melde(); return; }
  if (!/\.png(\?|\s|$)/i.test(img.getAttribute('src') || '')) { if (sofort) zeige(); melde(); return; }
  const tempo = clamp(zahl(box, 'data-tempo', 1), 0.2, 3);
  const verz = zahl(box, 'data-verzoegerung', sofort ? 0.25 : index * 0.12);
  const gross = box.clientWidth * box.clientHeight > 120000;
  /* ab 1.58.0: Zeichnungen im Header (sofort) mit 1600 statt 2400 Teilen und kürzerem Flug je Teil (siehe zeiten) */
  const ziel = Math.round((gross ? (sofort ? 1600 : 2400) : 900) * clamp(zahl(box, 'data-dichte', 1), 0.3, 2) * (istHandy() ? 0.6 : 1));
  /* ab 1.35.0: data-wiederholen="ja" baut die Figur bei jedem neuen Hineinscrollen wieder auf */
  const wieder = (box.getAttribute('data-wiederholen') || '').trim().toLowerCase() === 'ja';
  /* ab 1.36.0: data-aufbau="scroll" koppelt den Aufbau an die Scrollposition (vorwärts baut auf, rückwärts löst auf) */
  const scrollAufbau = (box.getAttribute('data-aufbau') || '').trim().toLowerCase() === 'scroll';
  /* ab 1.41.0: data-vorschau (0–1) zeigt das Bild während des Aufbaus schwach (Karte wirkt nie leer);
     data-ausloeser (CSS-Auswahl, z. B. .hebel_item) startet den Aufbau, sobald dieses umgebende Element ins Bild kommt */
  const vorschau = clamp(zahl(box, 'data-vorschau', 0), 0, 1);
  const ausSel = (box.getAttribute('data-ausloeser') || '').trim();
  const ausloeser = (ausSel && box.closest(ausSel)) || null;
  let cv, ctx, teile, quelle, fest, festCtx, n0 = 0, fertig = false, beobachtet = false, hoverAn = false;

  const r0 = box.getBoundingClientRect();
  if (scrollAufbau) { scrollModus(); melde(); return; }
  if (!sofort && r0.top < innerHeight && r0.bottom > 0) { fertig = true; wiederholen(); melde(); return; }

  /* Vorbereiten, sobald die Figur näher als 1,5 Bildschirmhöhen ist */
  sobaldNahe(box, () => {
    img.style.opacity = String(vorschau);
    img.loading = 'eager';
    const los = () => {
      if (!vorbereiten()) return zeigeOriginal();
      if (ausloeser) sobaldNahe(ausloeser, () => setTimeout(starten, verz * 1000), '0px 0px 8% 0px');
      else sobaldNahe(box, () => setTimeout(starten, verz * 1000), '0px 0px -12% 0px');
    };
    if (img.complete && img.naturalWidth) los();
    else { img.addEventListener('load', los, { once: true }); img.addEventListener('error', zeigeOriginal, { once: true }); }
    setTimeout(() => { if (!teile) zeigeOriginal(); }, 8000);
  }, '150% 0px');

  function zeigeOriginal() {
    zeige();
    if (cv) cv.remove();
    fertig = true;
    melde();
  }

  function vorbereiten() {
    const R = bildRahmen(img);
    if (!R.bw || !R.bh || !img.naturalWidth) return false;
    /* sichtbarer Teil des Bildes im Element, in Zellen zerlegt */
    const x0 = Math.max(0, R.x), y0 = Math.max(0, R.y), x1 = Math.min(R.bw, R.x + R.w), y1 = Math.min(R.bh, R.y + R.h);
    const fw = x1 - x0, fh = y1 - y0;
    if (fw < 10 || fh < 10) return false;
    const c = Math.max(3, Math.round(Math.sqrt((fw * fh) / ziel)));
    /* ab 1.54.0: Teile aus einer verkleinerten Kopie in Anzeigegrösse zeichnen (statt aus dem Original in voller
       Auflösung); das macht jedes Bild der Animation leicht und gleichmässig */
    const dprQ = Math.min(devicePixelRatio || 1, 2), qs = dprQ;
    quelle = document.createElement('canvas');
    quelle.width = Math.max(1, Math.round(R.w * qs)); quelle.height = Math.max(1, Math.round(R.h * qs));
    try { quelle.getContext('2d').drawImage(img, 0, 0, quelle.width, quelle.height); } catch (e) { quelle = img; }
    const kopie = quelle !== img;
    const sxO = img.naturalWidth / R.w, syO = img.naturalHeight / R.h;
    teile = [];
    for (let y = y0; y < y1; y += c) for (let x = x0; x < x1; x += c) {
      const w = Math.min(c, x1 - x), h = Math.min(c, y1 - y);
      /* Aufbau von unten nach oben, leicht von links */
      const k = (1 - (y - y0) / fh) * 0.78 + ((x - x0) / fw) * 0.18 + Math.random() * 0.06;
      const ax = x + (Math.random() - 0.5) * fw * 0.25, ay = y1 + 4 + Math.random() * 10;
      teile.push({
        x, y, w, h, k, ax, ay,
        qx: (x - R.x) * qs, qy: (y - R.y) * qs, qw: w * qs, qh: h * qs,
        cx: (ax + x) / 2 + (Math.random() - 0.5) * fw * 0.18,
        cy: Math.min(ay, y) - Math.random() * fh * 0.12
      });
    }
    if (!kopie) teile.forEach(p => { p.qx = p.qx / qs * sxO; p.qy = p.qy / qs * syO; p.qw = p.qw / qs * sxO; p.qh = p.qh / qs * syO; });
    /* ab 1.58.0: in der Reihenfolge des Aufbaus sortiert; angekommene Teile werden einmal fest eingezeichnet (siehe zeichne) */
    teile.sort((p, q) => p.k - q.k);
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(R.bw * dpr); cv.height = Math.round(R.bh * dpr);
    cv.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${R.bw}px;height:${R.bh}px;pointer-events:none;transition:opacity .6s ease`;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    img.insertAdjacentElement('afterend', cv);
    ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    teile.bw = R.bw; teile.bh = R.bh;
    fest = document.createElement('canvas'); fest.width = cv.width; fest.height = cv.height;
    festCtx = fest.getContext('2d'); festCtx.scale(dpr, dpr); n0 = 0;
    return true;
  }

  /* ab 1.58.0: Mit backen = true (Aufbau nach der Zeit, nur vorwärts) wird jedes angekommene Teil einmal in ein festes Bild
     gezeichnet und danach nicht mehr einzeln bewegt. Der Browser rechnet je Bild nur noch die Teile, die gerade fliegen:
     gleiches Aussehen, deutlich weniger Arbeit, gleichmässiger Lauf. Der Scroll-Aufbau (vor und zurück) zeichnet wie bisher. */
  /* Staffelung der Teile und Flugzeit je Teil. Im Header (sofort): gleiche Gesamtzeit, aber längere Staffel und kürzerer Flug.
     So ist höchstens gut die Hälfte der Teile gleichzeitig unterwegs; der Aufbau zieht ruhig von unten nach oben durch. */
  function zeiten() {
    if (sofort && gross) return [0.8 / tempo, 0.45 / tempo];
    return [(gross ? 0.55 : 0.4) / tempo, (gross ? 0.7 : 0.55) / tempo];
  }

  function zeichne(t, backen) {
    const [spread, dauer] = zeiten();
    ctx.clearRect(0, 0, teile.bw, teile.bh);
    if (backen && n0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fest, 0, 0); ctx.restore(); }
    for (let i = backen ? n0 : 0; i < teile.length; i++) {
      const p = teile[i];
      const u = clamp((t - p.k * spread) / dauer, 0, 1);
      if (u <= 0) { if (backen) break; continue; }
      if (backen && u >= 1 && i === n0) {
        festCtx.drawImage(quelle, p.qx, p.qy, p.qw, p.qh, p.x, p.y, p.w, p.h);
        ctx.globalAlpha = 1; ctx.drawImage(quelle, p.qx, p.qy, p.qw, p.qh, p.x, p.y, p.w, p.h);
        n0 = i + 1; continue;
      }
      const e = easeOut(u), m = 1 - e;
      ctx.globalAlpha = u < 0.3 ? u / 0.3 : 1;
      ctx.drawImage(quelle, p.qx, p.qy, p.qw, p.qh,
        m * m * p.ax + 2 * m * e * p.cx + e * e * p.x,
        m * m * p.ay + 2 * m * e * p.cy + e * e * p.y, p.w, p.h);
    }
    ctx.globalAlpha = 1;
    return spread + dauer;
  }

  function starten() {
    if (fertig) return;
    /* ab 1.54.0: Bild vorher dekodieren und die Zeit je Bild auf 1/30 s begrenzen: Stockt der Browser (z. B. beim
       Seitenstart), springt die Figur danach nicht nach vorne, sondern baut sich gleichmässig weiter auf */
    /* ab 1.57.0: Der Aufbau wartet kurz, bis der Browser ruhig läuft (zwei flüssige Bilder in Folge, höchstens 0,5 s),
       ab 1.58.0 höchstens 0,3 s), und läuft dann nach der echten Zeit: gleichmässig, ohne Stocken am Anfang und ohne Nachlaufen. Am Ende steht
       sofort das Original unter der Zeichnung, erst dann blendet die Zeichnung aus (kein Aufhellen dazwischen). */
    const los = () => {
      let t = 0, vor = 0, ruhig = 0;
      const seit = performance.now();
      takt(now => {
        if (!vor) { vor = now; return true; }
        const dt = Math.max(0, (now - vor) / 1000); vor = now;
        if (t === 0 && ruhig < 2 && now - seit < 300) { ruhig = dt < 0.034 ? ruhig + 1 : 0; return true; }
        t += Math.min(dt, 1 / 15);
        if (t < zeichne(t, true)) return true;
        /* Original sofort darunter zeigen, dann die Zeichnung ausblenden */
        img.style.transition = 'none';
        zeige();
        const alt = cv;
        alt.style.transition = 'opacity .35s ease';
        requestAnimationFrame(() => { alt.style.opacity = '0'; });
        melde();
        setTimeout(() => { alt.remove(); if (cv === alt) cv = null; fertig = true; hover(); wiederholen(); }, 420);
        return false;
      });
    };
    const dek = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    dek.then(() => requestAnimationFrame(los));
  }

  /* beim Darüberfahren zieht sich die Figur leicht zusammen */
  /* Scroll-Aufbau: Fortschritt 0, wenn die Figur unten ins Bild kommt, 1, wenn ihre Oberkante bei 35 % der Fensterhöhe steht */
  function scrollModus() {
    let bereit = false, wartet = false;
    const zeichneFortschritt = () => {
      wartet = false;
      if (!bereit) return;
      const r = box.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight * 0.65), 0, 1);
      if (p >= 1) { img.style.opacity = sofort ? '1' : ''; cv.style.opacity = '0'; return; }
      img.style.opacity = '0'; cv.style.opacity = '1';
      const [spread, dauer] = zeiten();
      zeichne(p * (spread + dauer));
    };
    const anstossen = () => { if (!wartet) { wartet = true; requestAnimationFrame(zeichneFortschritt); } };
    sobaldNahe(box, () => {
      img.loading = 'eager';
      const los = () => {
        if (!vorbereiten()) { zeige(); return; }
        cv.style.transition = 'none';
        bereit = true; zeichneFortschritt();
        addEventListener('scroll', anstossen, { passive: true });
        addEventListener('resize', () => { if (cv) cv.remove(); cv = null; bereit = vorbereiten(); if (bereit) cv.style.transition = 'none'; anstossen(); });
      };
      if (img.complete && img.naturalWidth) los(); else img.addEventListener('load', los, { once: true });
    }, '150% 0px');
  }

  /* Figur ganz aus dem Bild: zurücksetzen; zu 30 % wieder im Bild: neu aufbauen */
  function wiederholen() {
    if (!wieder || beobachtet || !('IntersectionObserver' in window)) return;
    beobachtet = true;
    let draussen = false;
    new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) {
        if (!fertig) return;
        draussen = true; fertig = false;
        img.style.transition = 'none'; img.style.opacity = String(vorschau);
        if (cv) { cv.remove(); cv = null; }
      } else if (draussen && e.intersectionRatio >= (ausloeser ? 0.06 : 0.3)) {
        draussen = false;
        if (vorbereiten()) starten(); else zeigeOriginal();
      }
    }), { threshold: [0, ausloeser ? 0.06 : 0.3] }).observe(ausloeser || box);
  }

  function hover() {
    if (hoverAn) return;
    const karte = box.closest('a, [class*="card"]');
    if (!karte) return;
    hoverAn = true;
    beiMaus(() => {
      img.style.transition = 'transform .7s cubic-bezier(.2,.7,.1,1), opacity .6s ease';
      img.style.transformOrigin = '50% 70%';
      karte.addEventListener('mouseenter', () => { img.style.transform = 'scale(.97)'; });
      karte.addEventListener('mouseleave', () => { img.style.transform = ''; });
    });
  }
}
