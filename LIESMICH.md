# ROWAPA Grafik

Ein einziges Skript für alle Punkte-Grafiken und kleinen Bewegungen der ROWAPA-Website. Es bündelt eine einzige Bibliothek, Lenis 1.3.26 (MIT-Lizenz, weiches Scrollen, nur auf Seiten mit den Themenlinien aktiv), insgesamt rund 317 KB, komprimiert rund 110 KB.
Ohne das Skript, bei «Bewegung reduzieren» oder wenn der Browser kein WebGL kann, bleiben überall die Standbilder stehen. Die Pfeile der Insights-Reihe und der Knopf «Nach oben» funktionieren auch bei «Bewegung reduzieren».

## 2.21.0 (02.01.2027)
- `sprung.js`: Karten der Themenseiten (`thema_hebel-liste`) auf dem Handy. Passt eine Karte nicht ganz auf den Bildschirm, stehen alle normal untereinander, ohne Haften und Abdunkeln. Vorher deckte die nächste Karte das Ende zu, bevor es zu lesen war.
- `util.js`: neue Hilfe `schirm()`, die Höhe bei sichtbarer Browserleiste (100svh).
- `themen.js`: Blöcke, die auf dem Handy nicht haften, dunkeln nicht ab. Das Haften selbst ist in Webflow entfernt.
- `auswahl.js`: Link auf `#abschnitt-2` mit `data-starten="ja"` öffnet die Tafel und startet den Film darin.

## 2.20.3 (02.01.2027)
- `komfort`: Die Wörter in der Zeichnung sind auch auf dem Tablet mindestens 13 px gross (vorher 11,2 px bei 1024 und 12,8 px bei 820 px Breite).

## 2.20.2 (02.01.2027)
- `komfort`: Die gepunktete Linie läuft nicht mehr durch «Zertifizierung», «Mein Warum», «Training» und «Praxis». «Komfortzone» und «Start» sind weiss, der Kontrast steigt auf rund 5,2 zu 1.

## 2.20.1 (02.01.2027)
- `komfort`: Die Zone wächst in 1,1 statt 5,2 Sekunden, so ist es auch beim zügigen Scrollen zu sehen. Der Wechsel zwischen Training und Praxis beginnt sofort, läuft einmal hin und zurück und ruht dann. Das Häkchen erscheint nach 0,3 Sekunden.

## 2.20.0 (02.01.2027)
- Neu `komfort`: Bild «Die Komfortzone wächst» für die drei Ausbildungsphasen (Entwicklungsphase, Trainings- und Praxisphase, Umsetzungsphase). Es folgt dem aktiven Titel von `etappen-klapp`. Auf dem Handy steht das Bild in jeder Phase einzeln.
  `data-worte` enthält die zehn Wörter im Bild, getrennt mit `|`. `data-ich="ja"` hebt eine Person hervor (Seiten in Du-Form). Ohne Skript steht ein Standbild da, sein Alternativtext gilt auch für die Zeichnung.

## 2.19.3 (02.01.2027)
- `blaettern`: mehrere Pfeile und Zähler möglich, zum Beispiel über und unter der Liste. Steht der Pfeil unter einer langen Liste, springt die Ansicht an den Anfang der Liste (Unterlagen auf dem Handy).

## 2.19.2 (02.01.2027)
- Prioritätenliste auf dem Tablet: Beim ersten Mal stehen die Themen ungeordnet da, der Finger zieht nach rund 0,4 Sekunden das erste. Das geordnete Bild erscheint erst am Schluss.
- `blaettern`: `data-zuerst="Künzli, Lienhard"` stellt die Zitate mit diesen Namen nach vorne.

## 2.19.1 (02.01.2027)
- «Weitere Unterlagen»: `data-weitere` lässt auch Karten ohne `data-beitrag` weg, wenn ihr Link zur geöffneten Seite führt.

## 2.19.0 (02.01.2027)
- Prioritätenliste auf dem Tablet: Der erste Durchlauf wartet nicht mehr 2,6 Sekunden. Mit `data-frueh="ja"` startet die Bewegung zusammen mit dem Header.

## 2.18.0 (01.01.2027)

- Neu `extern.js`, läuft von selbst: Links, die die Website verlassen, und Dokumente (PDF) öffnen in einem neuen Fenster, auch in Texten aus dem CMS. Vorlesehilfen hören «öffnet in neuem Fenster». Ausnahme mit `data-fenster="gleich"`.
- Sprache im Teamfilm wechseln: Die Seite bleibt stehen. Links, die als Schaltfläche dienen, lösen kein Rollen von Webflow mehr aus.
- `etappen` (Geschichte, Vier Fragen) rascher: Wechsel in 240 ms, kürzere Pause, rund 110 px Weg je Etappe.

## 2.17.3 (01.01.2027)

- Neu `sprung`: gemeinsame Sprunglogik für haftende Karten, genutzt von `register` und von den vier grossen Karten der Themenseiten. Klick und Direktlink (z. B. `/themen/vertriebsperformance#sales-story`) landen genau bei der Karte.

## 2.17.2 (01.01.2027)

- `register`: Ein Link auf derselben Seite führt jetzt genau zur Karte (Auswahl «Womit möchten Sie beginnen?» auf `/verkaufstrainings`). Bisher landete der Sprung um die Hafthöhe zu tief.

## 2.17.1 (01.01.2027)
- `wellen`: Figuren decken ab, was hinter ihnen liegt. Kurze Beschriftungen («Du», «Kunden», «Education Partner») als Webflow-Text mit `data-welle`. Der Schlusssatz (`data-welle="schluss"`) erscheint am Computer erst mit dem vierten Kreis. Eine Kundin steht neu vorne.
- `etappen`: `data-handy="offen"` öffnet auf dem Handy alle Einträge von Anfang an.

## 2.17.0 (01.01.2027)
- Neu `wellen`: «Es zieht Kreise» auf `/managing-partner#aufbau`. Eine Fläche aus Punkten, um eine Person in Plum breiten sich vier Ringe aus. Folgt den Zeilen von `etappen-klapp`, auf dem Handy ein kleines Bild je Zeile. Ohne Skript bleibt das Standbild stehen.
- `stuhlkreis`: Die Menschen und Stühle werden auch von `wellen` benutzt, die Zeichnung selbst ist unverändert.

## 2.16.3 (01.01.2027)

- `bahn`: Alle Namen mit dem Plus stehen von Anfang an da, die Linie öffnet sie danach der Reihe nach. So sieht man sofort, dass es drei Programme sind.

## 2.16.2 (01.01.2027)

- `gleichhoch`: gilt auch für die zwei Kartenreihen der Startseite (digitale Lösungen und «Meine Entwicklung»).

## 2.16.1 (01.01.2027)

- Neu `gleichhoch`: In der Reihe «Insights» stehen Bild, Titel, Text und Link aller Karten auf gleicher Höhe, auch bei unterschiedlich langen Titeln. Läuft von selbst.

## 2.16.0 (01.01.2027)

- `treppe` («So arbeiten wir»): Die vier Punkte-Grafiken bauen sich auf jeder Seite gleich auf wie auf der Startseite. Auch dann, wenn jemand direkt in den Abschnitt springt oder die Seite dort neu lädt, und neu auch auf dem Handy. Prüfung: `tools/pruefung/vorgehen.js` im Hauptrepo.
- Neu `tore`: Türen stehen einen Spalt offen und öffnen sich beim Darüberfahren oder Antippen (`data-tor="tor|blatt|teil"`). Für «Dein Weg» auf den Fit-Seiten.
- Neu `bahn`: Eine Linie läuft nach unten, die Einträge öffnen sich nacheinander und lassen sich mit dem Plus von Hand öffnen und schliessen (`data-bahn`, `data-dauer`). Für die Programme auf `/broker-excellence`.
- Neu `filmliste`: Filme öffnen im selben Abschnitt, daneben steht die Liste aller Filme. Auf dem Handy öffnet der Film unter der angetippten Reihe. Für die Praxistipps auf `/wissen`.
- `folge`: neue Bewegungen `ab`, `hoch`, `links`, `rechts`.
- `einrasten`: gilt für alle bildschirmhohen Abschnitte ohne Formular und ohne Fragen, bei «Bewegung reduzieren» ganz aus.

## 2.15.0 (01.01.2027)

- `einbettung`: Abspielknöpfe sind sofort bereit, nicht erst nach dem Laden der ganzen Seite. Ein früher Klick startet den Film jetzt beim ersten Mal.
- `etappen`: Tippt jemand auf dem Handy auf einen Eintrag, der gerade von selbst aufgegangen ist, bleibt er offen.
- `nachoben`: Bis 1679 px Breite erscheint der Knopf nur beim Hochscrollen. Auf Laptops verdeckte er sonst Text am rechten Rand.

## 2.14.0 (01.01.2027)

- `selbstcheck`: Mit `?start=ja` in der Adresse beginnt der Test gleich mit der ersten Frage. Für Knöpfe auf Seiten, die den Test schon selbst einführen (Entscheid 715), damit nicht zwei Einführungen nacheinander kommen.
- `vorwahl`: Wer über einen Knopf zum Formular kommt, sieht den Titel über dem Formular. Bisher lag er unter dem Menü.

## 2.13.0
- `auswahl` mit `data-knoepfe="#uebersicht"`: Knöpfe aus einem anderen Abschnitt steuern die Bühne. Für die Praxistipps auf `/wissen` (Bühne oben, Übersicht mit Standbildern darunter). Zuordnung über `data-ziel` und `data-name` statt über die Reihenfolge.

## 2.12.1
- Beitragsliste `data-weitere`: Thema und einzelne Beiträge lassen sich am Rahmen vorgeben (`data-thema`, `data-zuerst`). Für die Abschnitte «Insights» am Schluss der Seiten unter «Was wir tun».

## 2.12.0
- Neu `klappen`: Reiter am Computer, Aufklappzeilen auf dem Handy, jeder Text steht nur einmal. Für die Angebote auf den Fit-Seiten und die vier Sätze auf `/standortbestimmung-wachstum`.
- Hauptmenü: Ein Klick auf einen Punkt, dessen Fläche schon offen ist, lässt sie offen. Zu geht sie mit Esc, Klick daneben oder Wegfahren.

## 2.11.0
Neu `folge`: Ein Abschnitt baut sich einmal Schritt für Schritt auf und steht danach ruhig (Linien, Punkte, Fächer, Ring, Einblenden). Für alle Abschnitte mit wenigen Punkten, bei denen Scrollen nichts bringt. Zuerst auf «Partner werden», «Managing Partner» und «Education Partner».

## 2.10.2
Hauptmenü: Ein Link auf einen Abschnitt einer anderen Seite (`/ueber-uns#partner` im Menü «Partner werden») zählt bei «Wo bin ich?» nicht mehr vor dem eigenen Link. «Über uns» ist wieder richtig markiert.

## 2.10.1
- `stuhlkreis`: viertes Bild mit acht Karten an der Tafel, Partner im Gespräch zurückgesetzt, Kundin in eigener Farbe. Wechsel in 450 ms ohne Punktwolke, bei schnellem Scrollen ohne Sprung.
- `etappen`: auf dem Handy kein Leerraum mehr nach dem ersten Eintrag, richtige Höhen nach dem Drehen.

## 2.10.0
- Neu `stuhlkreis`: ein Raum aus Punkten in vier Zuständen für «Ein Auftrag, vier Aufgaben» auf `/education-partner`. Folgt den Begriffen von `etappen-wechsel`, auf dem Handy ein kleines Bild je Aufgabe.

## 2.9.2
- `profilnetz`: Auf dem Handy zeigt jedes geöffnete Angebot ein kleines Netz im passenden Stand.
- `schichten`: Mit der Klasse `is-von-unten` steht auf dem Handy die erste Stufe oben, und der Stapel wächst mit.
- Upload-Felder im Formular: deutsche Meldungen.
- `verbindung`: Beim Darüberfahren bleibt nur der Ast zum gewählten Weg rot.

## 2.9.1
- `data-frueh="ja"`: Blöcke, die ohne Skript alles untereinander zeigen (Kursansicht, Aufstieg, Woche, fünf Antworten), klappen schon vor dem Laden zusammen. Die Seite springt nicht mehr.

## 2.9.0
- Neue Darstellungen für die Seiten der Ausbildung:
  - `aufstieg` (Broker Excellence): Ein Weg führt über drei Stationen nach oben, an jeder hängt ein Programm.
  - `kursansicht` (E-Learnings): Laptop mit zwei Kursen zum Durchklicken.
  - `profilnetz` (Standortbestimmung): Ein Netz aus Punkten füllt sich mit jedem Angebot.
  - `gespraech` (Fit for Sales): Ein Beispielgespräch erscheint Satz für Satz.
  - `woche` und `agenda` (Fit for Leadership): Eine Arbeitswoche öffnet sich Tag für Tag, zwei Gespräche im Verhältnis ihrer Dauer.
- `selbstcheck`: Ergebnis sofort auf der Seite, ohne E-Mail-Adresse, wenn das Feld «Ergebnis ohne E-Mail» im CMS gefüllt ist. `[fest]` am Ende einer Frage behält die Reihenfolge der Antworten.
- `data-nur-bei="partner-werden"`: Felder im Kontaktformular, die nur bei einer bestimmten Anfrageart erscheinen.

## 2.8.6
- Inhaltsübersicht im Blogbeitrag: Nach dem Klick steht der Zwischentitel unter dem Menü und ist nicht mehr verdeckt.

## 2.8.5
- `data-weitere`: Unter einem Beitrag stehen zuerst Beiträge zum selben Thema, danach die neusten. Die Liste in Webflow braucht dafür alle Beiträge (Limite 30).

## 2.8.4
- `data-beitrag` wirkt auch an einem Rahmen um eine Karte: Der erste Link darin führt zum Beitrag.

## 2.8.3
- Kontaktformular: E-Learnings und Broker Excellence wählen den Bereich «Einzelperson» mit, «Partner werden» den Bereich «Partnerschaft».

## 2.8.2
- `data-weitere="3"` an einer Liste mit anderen Blogbeiträgen: Der gerade gelesene Beitrag fällt weg, es bleiben höchstens drei.

## 2.8.1

- `data-datum` versteht deutsche Monatsnamen («März 25, 2025»).

## 2.8.0

- Blog: `data-beitrag` (Kurzname) führt eine Karte zu ihrem Beitrag, `data-datum="tag"` zeigt ein Datum als 24.04.2026, `data-nachsatz` hängt etwas an.
- `inhalt`: baut die Inhaltsübersicht eines Beitrags aus seinen Zwischentiteln und markiert beim Lesen den aktuellen Abschnitt.

## 2.7.1

- Filme mit Untertiteldatei: Knopf «Untertitel ein» oben rechts im Film. Jeder Film läuft zuerst ohne Untertitel.

## 2.7.0

- `einbettung`: spielt auch eigene Filme (`data-film-src` endet auf `.mp4`) direkt auf der Seite ab. Der Film lädt erst beim Klick, ohne fremden Anbieter. Am Schluss kommt das Standbild zurück.
- Es läuft immer nur ein Film. Wechselt die Tafel (`auswahl`), stoppt er.
- `data-film-untertitel`: Adresse einer Untertiteldatei (WebVTT, darf auf `.txt` enden). Die Untertitel lassen sich im Film einschalten und sind zuerst aus.

## 2.6.3

- Selbstcheck auf dem Handy: Der Rahmen folgt der Höhe der gezeigten Frage. Die Zeichnung steht direkt darunter und wächst sichtbar mit.
- Antworten sind auf dem Tablet mindestens 44 px hoch.
- Gestapelte Karten haften auf dem Handy alle auf derselben Linie, wenn eine davon höher als der Bildschirm ist.

## 2.6.2

- Zeichnungen laden auf dem Handy sicher: Ein Bild mit «lazy», Breite 0 und Lage am Rand lud dort nie. Die Punktzeichnung in den Selbstchecks erscheint jetzt überall.
- Zeichnung im Kurs auf `/female-empowerment`: Der Rahmen verrutscht auf Tablet und Handy nicht mehr über die Liste. Am Computer ist sie fertig, sobald der Abschnitt oben ansteht.
- Neues Modul `wochen`: Aus der Liste «Woche 1: …» auf der Ergebnisseite werden vier Zeilen mit Marke und Linie. Die Texte bleiben im CMS.
- «Nach oben» weicht aus, wenn darunter ein Knopf, ein Link, eine Frage oder ein Feld liegt.

## 2.6.1

- `linien`: `data-antrieb="scroll"` lässt eine Zeichnung mitwachsen, während man den Abschnitt liest. Dafür steht das Bild in einem Rahmen `data-linie="fest"` mit `position: sticky`. Ohne diesen Rahmen (Tablet, Handy) zeichnet es sich einmal.
- `linien`, `punktzeichnung`: Die Zeichnung bleibt deckungsgleich, auch wenn die Schrift später lädt.
- `selbstcheck`: Ist ein Test höher als der Bildschirm, werden zuerst die Antworten (`is-klein`), dann die Fragen (`is-mittel`) kleiner.

## 2.6.0

- `punktzeichnung` (neu): Szenen aus einzelnen Punkten entstehen Punkt für Punkt. Einbau wie bei den Linien (`data-grafik="linien"`, `data-antrieb`), das Modul `linien` erkennt die Datei am Attribut `data-art="punkte"` im SVG.
- `selbstcheck`: gleicher Aufbau für alle Tests, eine Frage oder Aussage pro Schritt. `data-quelle="/check/…"` holt Fragen und Auswertung von einer anderen Seite (Einbetten), `data-sofort` zeigt gleich die erste Frage. `data-ergebnis="hier"` zeigt nach dem Absenden die Kurzfassung mit Link, `"mail"` die Kurzfassung ohne Link. Die Texte der Auswertung gehen als Bausteine an Typeform, damit die E-Mail ausführlich ist.
- `varianten`: `data-warm="theme-warm"` wechselt bei gemeinsamen Abschnitten nur die Farbwelt.
- `frisch` (neu, nur auf *.webflow.io): Webflow lässt den Browser einen 404 fünf Tage speichern. Das Modul geht die Links in Menü und Fusszeile durch und erneuert gespeicherte 404.

## 2.5.2

- `auswahl`: Links wie `#module-7` oder `#angebote-2` zeigen am Computer den ganzen Abschnitt mit Titel und richten nach, wenn darüber noch etwas wächst.

## 2.5.1

- `linienbuehne`: Höhe steht vor dem Laden der Bilder fest (Direktlinks wie `#module-7` landen richtig). Der Text wechselt an einer Schwelle in 0,2 s, nur die Zeichnung folgt dem Scrollen. Jede Szene steht gleich lang.
- `selbstcheck` mit `data-darstellung="einzeln"`: kein leerer Raum mehr unter den Aussagen auf dem Handy.

## 2.5.0

- **`linien`**: Eine Strichzeichnung (SVG aus einzelnen Linien) entsteht wie von Hand. `data-antrieb`: leer = beim Erreichen, `laden` = beim Aufruf, `stand` = wächst mit dem Selbstcheck. Vorzeichnung über die Deckkraft des Bildes, `data-linien` für eine eigene Liniendatei.
- **`linienbuehne`**: stehender Abschnitt mit mehreren gezeichneten Szenen, die beim Scrollen wechseln. `data-weg` = Scrollweg je Szene in Prozent der Bildschirmhöhe.
- **`lernpfad`**: Linie läuft von Punkt zu Punkt. **`skala`**: Der gewählte Punkt eines Fragebogens wandert an seinen Platz.
- **`selbstcheck`**: `data-darstellung="einzeln"` zeigt eine Aussage pro Schritt; Fragen dürfen ausserhalb des Rahmens stehen; meldet den Fortschritt als `rg-stand`.
- **`varianten`**: zwei Gestaltungen in einer CMS-Vorlage, gewählt über einen Schalter im CMS.

## Was es heute kann

| Attribut `data-grafik` | Wo | Was passiert |
|---|---|---|
| `punktemeer` | Header (`hero_grafik`) | welliges Punktfeld (WebGL), Kräuseln unter der Maus, ruhig. Ab 1.14.0 mit **Netz** (seit 1.15.0 Standard im Header aller Seiten, seit 1.16.0 kräftiger: Licht addiert sich auf dem dunklen Grund, bis drei Impulse gleichzeitig, Ring beim Ankommen; Entscheid ROWAPA): wenige Plum-Knoten schwingen auf der Welle mit, feine Linien verbinden Nachbarn und blenden langsam ein und aus, alle paar Sekunden läuft ein Impuls von Knoten zu Knoten (Attribut `data-netz`, siehe unten). Mit Netz bleiben die Wellenkämme weiss, Plum gehört dann nur den Knoten |
| `punktemeer-footer` | Footer (`footer_grafik`) | dasselbe Feld, flacher, hinter der Wortmarke |
| `punktfigur…` (z. B. `punktfigur`, `punktfigur-vertrieb`) | Themenkarten, Karte Vertriebsperformance | die Figur baut sich einmal aus dem Standbild auf und ruht dann; beim Darüberfahren zieht sie sich leicht zusammen |
| `punktwandel` | Ablauf «So arbeiten wir» (Entwurf Runde 109) | stehende Bühne: die Katalogbilder im Behälter verwandeln sich beim Scrollen durch die Schritte (`data-schritt`, Auswahl über `data-schritte`) Punkt für Punkt ineinander; Farben aus dem CI (`data-ton` hell/dunkel), Plum bleibt Plum; aktiver Schritt erhält `is-aktiv` |
| `punktfeld` | Herausforderungen (Wolke), Band «Unsere Antwort» (Entwurf Runde 111) | Punktfeld ohne Bild, das sich mit dem Scrollen ordnet: `data-form` = wolke (dichte Wolke verteilt sich), band (Punkte ordnen sich zum Plum-Band in 45°), sammeln (vier Gruppen werden zu einer Linie mit Pfeil); `data-ton` hell/dunkel |
| `methoden` | Performance-Analyse, «Fünf Methoden» (`methode_layout`, ab 1.19.0) | ab 992 px steht die Grafik beim Scrollen; Methode für Methode leuchtet auf, Linie mit Punkt zum Ergebnis, Ergebnis-Punkte füllen sich (`data-punkte` an `methode_zeile`, z. B. `2,3`), am Ende «Fünf Quellen, ein Bild». `data-schritt` (Scrollweg je Methode, Standard 190), `data-text-schritt`, `data-text-fertig`. Tablet, Handy, «Bewegung reduzieren»: steht wie im Designer |
| `aufbau` | Grafiken in Reitern (`auswertung_grafik`, ab 1.19.0) | das Bild wird beim ersten Erscheinen und bei jedem Öffnen des Reiters schrittweise freigegeben; `data-richtung` = `links` (Standard), `mitte`, `oben`; `data-dauer` (Standard 0.9 s) |
| `diagramm` | Musterauswertungen der Performance-Analyse als Diagramme aus Webflow-Elementen (`auswertung_grafik`, ab 1.21.0) | baut sich beim ersten Erscheinen und bei jedem Öffnen des Reiters auf: Balken wachsen (`data-art="breite"`), Marken gleiten an ihre Stelle (`"lage"`), Abstände zeichnen sich Plum (`"spanne"` mit `data-von`/`data-bis`), Zellen färben sich von Plum (tief) bis Sea Cliff (hoch) (`"farbe"`), Zahlen zählen hoch (`"zahl"`, `data-stellen`, `data-vorzeichen="ja"`), Schritte blenden nacheinander ein (`"folge"`), Kreise füllen sich Plum (`"fuellen"`). Werte mit `data-wert`; Reihenfolge `data-takt`. Am Behälter `data-min`/`data-max` (Skala), `data-dauer`, `data-farbe-von`/`-bis`, `data-spalten`. Läuft auch bei «Bewegung reduzieren» (setzt dann alle Werte sofort). Ab 1.24.0 mit `data-hinweis="ja"` am Behälter ein Hinweis auf die auffälligste Stelle (grösster Unterschied Eigen-/Fremdsicht, grösster Abstand zum Soll oder zur Referenz, tiefster Wert der Wärmetabelle; eigener Text mit `data-hinweis-text`); beim Darüberfahren treten die übrigen Zeilen zurück |
| `auswertung` | Performance-Analyse, Beispielauswertungen (Webflow Tabs, Klasse `auswertung_tabs`, ab 1.32.0, Entscheid 406) | jeder Reiter baut sich beim ersten Erscheinen und bei jedem Öffnen in vier Schritten auf: 1 Diagramm, 2 Abweichung (auffälligste Stelle Plum Tint mit Plum-Linie, übrige Zeilen treten leicht zurück), 3 Einordnung (Text unten links erscheint), 4 Empfehlungen (unten rechts). Die Schrittleiste darüber setzt das Skript (nur Anzeige). `data-schritte` (Beschriftung, mit «|» getrennt), `data-takt` (Schritt 2–4 in ms, Standard `1400,2000,2600`). Designer, ohne Skript, «Bewegung reduzieren»: alles steht sofort da |
| `kopfleiste` | Navigation beim Scrollen (Element in der Navigation, `navbar_container`, ab 1.22.0, Entscheid 390) | blendet die Navigation beim Runterscrollen aus (0,6 s) und beim Hochscrollen wieder ein, nach `data-kopfleiste-zurueck` px (Standard 200) oder am Seitenanfang; erst ab `data-kopfleiste-ab` px (Standard 200). Bleibt sichtbar, solange ein Menü offen ist. Elemente mit `data-kopfleiste-folgt` rücken mit. Bewegt ab 1.23.0 die Eigenschaft `translate` und verträgt sich so mit der Themen-Bühne der Startseite. Bei «Bewegung reduzieren» ohne Gleiten |
| `methoden-klapp` | Aufklappbare «Fünf Perspektiven» (`methode_layout`, ab 1.23.0, Entwurf Runde 76) | eine Methode ist offen (zu Beginn die erste), Klick auf eine andere wechselt, Klick auf die offene schliesst; die Punkte der offenen Methode leuchten im Ergebnis (`data-punkte`), ihre Linie ist Plum. Titel wird zur Schaltfläche (Tastatur, `aria-expanded`). Im Designer bleibt alles offen. Bei «Bewegung reduzieren» bleibt alles offen wie im Designer. Ab 1.24.0 mit `data-oeffnen="hover"` am Behälter auch beim Darüberfahren mit der Maus (180 ms Verzögerung; die neu geöffnete Methode bleibt unter der Maus stehen). Ab 1.25.0 mit `data-ergebnis="marke"`: im Ergebnis-Kasten bleiben alle Punkte voll sichtbar, nur die Marke der Punkte der offenen Methode wird Plum. Ab 1.26.0 mit `data-linien="laufen"`: die Linien zum Kasten laufen dauernd als Punktlinie, die Linie der offenen Methode ist Plum |
| `zaehler` | Kennzahlen (`stat_number`) | zählt einmal von 0 bis zum Wert, sobald die Zahl ins Bild kommt; Vorsatz und Zusatz («%», «CHF») bleiben |
| `treppe` | Unser Vorgehen (`vorgehen_media`) | die vier Stufen bauen sich nacheinander auf, die Phase in der Liste (`.step_item`) leuchtet mit; danach Phase 01. Darüberfahren/Klick auf eine Phase oder Klick auf eine Stufe hebt sie hervor (Klasse `is-aktiv` auf `step_item` und `step_number`) |
| `orbit` | ROWAPA Digital (`digital_visual`) | Kugel (`.orbit_kugel`) dreht sich (24 s), Kacheln (`.orbit_tile`) ziehen auf der Bahn (`.orbit_bahn`, 45 s) und halten nur, solange die Maus über den Karten ist; Karte im `.tools_grid` ↔ Kachel gleicher Position: Kachel `is-aktiv`, feine Linie zur Kugel. Klick auf eine Kachel: die passende Karte hebt sich kurz an (Klasse `is-angetippt`, 1,4 s) und wird ins Bild geholt, falls nötig; den Link zur Unterseite trägt die Karte. Handy: Kacheln stehen |
| `reihe` | Insights (`insights_reihe`) | Pfeile `[data-reihe="zurueck"]` / `[data-reihe="weiter"]` blättern um eine Karte, `[data-reihe="balken"]` zeigt den Stand (falls vorhanden); der Scrollbalken des Browsers ist ausgeblendet, wischen und Trackpad gehen weiter |
| `raster` | Übersicht der Selbstchecks (ab 2.2.0) | `[data-raster="feld"]` = Gitter, `[data-raster="karte"]` mit `data-gruppe`, `[data-raster="zusatz"]` = letzte Karte, `[data-raster="filter"]` = Filterknopf. Das Gitter wählt drei oder vier Spalten, die letzte Karte füllt eine Lücke |
| `werte` | Ergebnisseite eines Selbstchecks mit Skala (ab 2.2.0) | liest die Werte aus dem Link (`#w=24-30&m=40`), die Namen aus dem CMS-Feld «Bereiche» und zeigt Balken, höchster Wert zuoberst |
| `fuellen` | CAS-Seite: Module, «Und danach» (ab 2.2.0) | `[data-fuell]` füllt sich mit dem Scrollen, nur vorwärts |
| `einrasten` | Abschnitt, der einen Bildschirm füllt (Porträt unter dem Header, `section_gesicht`, ab 1.59.0) | richtet den Abschnitt am oberen Rand aus, wenn das Scrollen knapp daneben endet; `data-zone` (Standard 0.12) |
| `nachoben` | Footer (Komponente, Link mit Klasse `nach-oben`) | Knopf erscheint, sobald man gut eine Bildschirmhöhe gescrollt hat (Klasse `is-sichtbar`), Klick führt an den Seitenanfang. Da er im Footer liegt, ist er auf jeder Seite |
| `loesungswelt` | Vorlage «Lösungswelten» (`/digital/…`, am main-Element, ab 1.52.0, Entscheid 484) | Bewegungen der Lösungswelt aus CMS-Inhalten: Verben im Header leuchten nacheinander, Tablet neigt sich mit der Maus; «Warum»: Foto blendet ein, Karten drehen nacheinander (Antippen dreht von Hand, Handy: Karten schieben sich übereinander); «Was … leistet»: Kompassrose aus den Kartenlabels, Nadel folgt dem Kartenstapel; «Vier Phasen»: Bildschirme liegen perspektivisch auf dem Foto (`data-quad` an `section_lw-phasen`, Standard Kompass-Foto 1672 × 941), Kreislauf und Phasenkarten folgen dem Scrollen, Handy mit Querbalken; Individuell: Punkte blenden ein, Fächer fährt auf; Aufstellungen: Bühne wechselt beim Scrollen je 300 px (Desktop) oder per Antippen; Schnittstellen: Linien mit laufenden Punkten zum Kern; Zusammenspiel: Pfeil und zweites Bild fahren ein; Film-Modal hält den Film beim Schliessen an. Zustände über Combo-Klassen `is-scroll`, `is-um`, `is-an`, `is-vorbei`, `is-zurueck`, `is-buehne` (Ablage `lw-ablage` in der Vorlage). Bei «Bewegung reduzieren» keine Scroll-Abläufe |
| `jahresgespraech` | Beispiel auf der Seite ROWAPA Werft (`#beispiel`, ab 1.85.0, Entscheid 545) | Knöpfe `[data-jg="wahl"]` mit `data-thema` (mehrere wählbar) zeigen die passenden Themen `[data-jg="thema"]`, heben die Seiten der gedruckten Mappe `[data-jg="seite"]` hervor und zählen sie `[data-jg="zaehler"]`; vorgewählt ist, was die Klasse `is-an` trägt |
| `prioritaeten` | Tablet im Header der ROWAPA Werft (ab 1.86.0, Entscheid 547) | Bühne 960 × 540, skaliert auf die Breite des Elternelements. Themen `[data-prio="thema"]` wandern an ihren Platz `[data-prio="platz"]` (`data-ziel` = `data-platz`), `data-tausch` nennt zwei Plätze, die zum Schluss getauscht werden, `[data-prio="fertig"]` erscheint am Ende. Der Ablauf beginnt und endet mit dem fertigen Bild, deshalb kein Sprung. Bei «Bewegung reduzieren» steht das Endbild |
| `etappen-klapp` / `etappen-wechsel` | Geschichte (`/ueber-uns`) und Vier Fragen (`/performance-dialog`), ab 1.92.0, Entscheide 582 und 586 | Am hohen Rahmen; seine Höhe in Webflow bestimmt, wie weit man je Schritt scrollt. `[data-etappe="buehne"]` bleibt stehen, `[data-etappe="kopf"]` ist die Zeile oder der Begriff, `[data-etappe="text"]` der Text gleicher Reihenfolge, `[data-etappe="mit"]` weitere Teile, die mitleuchten, `[data-etappe="linie"]` füllt sich. Öffnet beim Scrollen, per Klick und Tastatur. Handy: antippen. Im Designer sind alle Texte offen |
| `blatt` | «Ihr Ergebnis» (`/performance-dialog`), ab 1.92.0 | `[data-blatt="punkt"]` und `[data-blatt="teil"]` gleicher Reihenfolge: Das Blatt entsteht einmal Teil für Teil, danach zeigt ein Klick den passenden Teil; `[data-blatt="hand"]` erscheint zuletzt |
| `schichten` | «Qualität» (`/ueber-uns`), ab 1.92.0 | Einträge `[data-schicht]` legen sich von unten nach oben aufeinander |
| `blaettern` | «Unsere Erfolge» (`/unsere-kunden`), ab 1.92.0 | `data-pro` Einträge gleichzeitig (Standard 3), `[data-blaettern="eintrag|zurueck|weiter|stand"]`, Zähler «1 bis 3 von 8» |
| `szene` | Filmszene im Foto von «Warum» (ab 1.86.0, Entscheid 547) | auf einem stummen `<video preload="none">`, das über dem Foto liegt. Startet, sobald das Element aus `data-start` ganz im Bild ist, und bleibt auf dem letzten Bild stehen. Handy und «Bewegung reduzieren»: nur Foto |
| `verbindung` | «Zwei Dialoge» auf «Für Unternehmen» (ab 1.88.0) | Plum-Linien wachsen beim Scrollen vom Kasten zu den Wegen rechts; Teile über `data-v` = kasten, stamm, senkrecht, ast, ziel |
| `zeitlinie` | «Unsere Geschichte» auf «Über uns» (ab 1.88.0) | stehende Bühne: die Linie `[data-zeit="fortschritt"]` füllt sich, die Etappe `[data-etappe]` erhält `is-aktiv` und zeigt ihren Text; Klick fährt zur Etappe. Handy: alle Etappen untereinander |
| `kreise` | «Vier Perspektiven» auf «Performance-Dialog» (ab 1.88.0) | vier Kreise mit gemeinsamer Mitte, gezeichnet als SVG aus `data-felder`, `data-rahmen`, `data-mitte` (mit «|» getrennt); Schritte `[data-kreis="schritt"]` heben je einen Kreis hervor |
| `auswahl` | Kundenstimmen, grosse Bühne (ab 1.88.0) | Knöpfe und Tafeln `data-wahl` = knopf, tafel gleicher Reihenfolge |
| `teamfilm` | Team auf «Über uns», Kundenstimmen als Übersicht (ab 1.88.0) | Klick auf eine Karte öffnet das Fenster unter ihrer Reihe; Texte kommen aus der Karte, der Film aus `data-film` (zweite Sprache `data-film-fr`), geladen wird erst beim Klick |
| `hundert` | «Kundenbeziehungen» auf «Unsere Kunden» (ab 1.88.0) | 100 Punkte, `data-wert` davon gefüllt |
| `register` | «Zwölf Ideen» auf «Individuelle Lösungen», «Vier Welten» auf «Unsere Kunden» (ab 1.89.0) | Karten schieben sich mit CSS übereinander; Klick oder Enter auf den Titelbalken `[data-register="reiter"]` fährt zur Karte; ist eine Karte höher als der Bildschirm (kleines Handy), haftet sie erst, wenn ihr Ende sichtbar ist (ab 1.91.0) |

`data-fassung="gruppe|Name"` an mehreren Abschnitten (ab 1.88.0): Umschaltleiste «Zur Wahl» nur auf der Testadresse; auf der echten Adresse steht nur der erste. Nach dem Entscheid übrige Abschnitte löschen, Attribut entfernen.
| `zeiger` | ein beliebiges (verstecktes) Element der Seite | Mauszeiger als Punkt (Plum) mit feinem Ring (ab 1.10.1 auch auf Geräten mit Touchscreen; meldet der Browser keine Maus, schaltet er sich ab 1.11.1 bei der ersten Mausbewegung ein, ebenso Hover-Videos und Hover-Effekte; bei Berührung mit dem Finger ausgeblendet), der Ring steht immer im Kontrast zum Grund (dunkel auf hell, hell auf dunkel und auf Fotos); `data-zeiger="a"` (Standard) schlicht, `"b"` Ring wächst zusätzlich auf Links und Karten (Text aus `data-zeiger-text`, sonst «Öffnen»). Ab 1.20.0 läuft der Ring 1:1 mit der Maus (kein Nachziehen); Nachlauf wieder einschalten mit `data-zeiger-nachlauf="0.8"` (0 = direkt bis 0.95 = stark verzögert). Heute an der Navigation gesetzt. Nur mit Maus; in Formularfeldern normaler Cursor |
| `vorschau` | Megamenü | Links `[data-vorschau="x"]` zeigen beim Darüberfahren die Karte `[data-vorschau-karte="x"]` (Klasse `is-aktiv`) |
| `themen` | Themenlinien «Lösungen für Unternehmen» (`section_themen`, ab 1.7.0 Szene nach dem Vorbild Tresmares, 1.8.0 Form zerfällt in Ruhe, 1.9.0 Einrasten in Scrollrichtung) | ab 992 px: Vollbild-Bühne steht beim Scrollen, je Thema eine Fensterhöhe Scrollweg. Alles hängt am Scroll-Fortschritt: Vorhang von unten (oder diagonal 45°), das alte Thema dunkelt ab (Manganese), Figur −20 % und Text −30 % der Fensterhöhe nach oben, das neue kommt von unten nach; der alte Titel blendet im ersten Viertel aus, der neue im letzten Viertel ein; die Plum-Form (45°-Bänder, `data-form`) zeigt sich ab 1.8.0 nur im Wechsel: Sie setzt sich aus kleinen Quadraten zusammen, schrumpft zu vier kleinen Quadraten, wächst zur nächsten Form und zerfällt wieder, während der neue Titel erscheint; in Ruhe ist nur die Schrift zu sehen. Die Figur ist im Wechsel kräftig und tritt zurück (Deckkraft 40 %, Attribut `data-figur-ruhe` an der Section), sobald das Thema ganz offen ist (ab 1.9.0). Weiches Scrollen mit Lenis; Einrasten ab 1.9.0 in Scrollrichtung 150 ms nach dem letzten Mausrad-Schritt (wer ein Stück weiterscrollt, kommt zum nächsten Thema, zurück zum vorherigen; nur Bewegungen unter 4 % laufen zurück), die Fahrt (1,3 s) beginnt mit dem Tempo des Scrollens und ist gegen weitere Rad-Schritte gesperrt; Klick in der Liste 1 s. Anordnung zum Vergleichen (ab 1.10.0): `?anordnung=diagonal` in der Adresse oder `data-anordnung="diagonal"` an der Section setzt die Zusatzklasse `is-diagonal` (Kernbotschaft unten links, Satz und Link oben rechts; Stile in Webflow). Navigation und «Nach oben» sind ausgeblendet, solange die Bühne steht. Tablet und Handy: Blöcke untereinander mit stehender Leiste, Titel ausserhalb des Blicks blass (35 %), der ausscheidende Block dunkelt leicht ab, die Form liegt auf der Figur, solange der Block hereinkommt, und zerfällt, bis die Figur in der Fenstermitte steht. «Bewegung reduzieren»: Blöcke untereinander, nur die Markierung, keine Form |

Die Kacheln im Orbit stehen in gleichen Abständen entlang der Bahn (gleiche Weglänge); die letzte Kachel startet oben. Die Treppe baut sich auf, sobald sie in der Bildmitte steht. Sie kennt `data-modus`: `folge` (Standard: Stufen bauen nacheinander auf, Phasen leuchten mit), `ruhig` (baut einmal auf, wechselt nur bei Darüberfahren oder Klick) und `tabs` (Reiter `[data-phase-tab]` schalten Tafeln `[data-phase]`).

`zeiger`, `vorschau`, `reihe`, `nachoben` und `diagramm` laufen auch bei «Bewegung reduzieren» (`diagramm` setzt dann die Werte ohne Bewegung). `themen` zeigt bei «Bewegung reduzieren» die Karten untereinander und markiert nur das Thema im Bild.

**Themenlinien einstellen** (Attribute auf der Section `section_themen`): `data-uebergang` = `unten` (Standard) oder `diagonal`; zum Vergleichen ohne Änderung in Webflow die Adresse mit `?uebergang=diagonal` bzw. `?uebergang=unten` öffnen. `data-schritt` = Scrollweg je Thema als Anteil der Bildschirmhöhe (Standard `1`). Je Panel `data-form` = `band`, `doppel`, `winkel`, `trichter` oder `raster` (Plum-Form aus 45°-Bändern bzw. Quadraten). Ein Thema mehr oder weniger: Panel `themen_panel` (mit eigener ID, z. B. `thema-neu`) duplizieren bzw. löschen und in der Liste einen `themen_link` mit Link «Section» auf dieses Panel; das Skript zählt selbst.

Einrasten der Themen-Szene: seit 1.12.0 ist das Wisch-Einrasten Standard (ein Wisch oder Rad-Stoss = sofort ein Thema, Nachlauf des Trackpads wird übergangen); das frühere Einrasten 150 ms nach dem letzten Rad-Schritt zum Vergleichen mit `?einrasten=rad` (oder `data-einrasten="rad"` an `section_themen`). `?diagnose` – kleine Anzeige unten links: Skript-Fassung, Startzeit, Maus/Touch laut Browser, «Bewegung reduzieren», Zeiger, Hover-Videos, Themen-Szene. Netz im Punktemeer (seit 1.14.0): `?netz=ruhig`, `?netz=mehr`, `?netz=aus`; die Diagnose zeigt die Stufe. Plum-Form im Themenwechsel (seit 1.13.0): Standard an; ohne Form mit `?plumform=aus` in der Adresse oder dauerhaft mit `data-plumform="aus"` an `section_themen` (Figuren, Vorhang, Titel und Einrasten bleiben gleich). Alles lässt sich kombinieren (`?einrasten=rad&plumform=aus&diagnose`).

Start: nach dem Laden der Seite, spätestens 5 s nach ihrem Aufbau (ab 1.11.0), falls eine Datei hängt.

Zusätzlich: Hover-Videos der Karten (`<video data-hover-video>`), früher eigenes Skript «ROWAPAHoverVideo».

## Einstellungen ohne Code

In Webflow: Element auswählen › Zahnrad (Settings) › **Custom attributes**.

| Attribut | Wirkung | Standard |
|---|---|---|
| `data-tempo` | Geschwindigkeit (0.5 = halb so schnell, 2 = doppelt) | `1` |
| `data-dichte` | Anzahl Punkte (0.5 = halb so viele) | `1` |
| `data-hoehe` | Wellenhöhe beim Punktemeer | `1` |
| `data-kraeuseln` | `aus` schaltet das Kräuseln unter der Maus ab | an |
| `data-verzoegerung` | Sekunden bis zum Aufbau einer Figur | automatisch gestaffelt |
| `data-farbe-1`, `data-farbe-2`, `data-farbe-3` | Farben des Punktemeers als Hex (z. B. `#486EA3`) | CI-Variablen |
| `data-hintergrund` | `aus` lässt beim Header-Punktemeer den Verlauf weg | an |
| `data-netz` | Netz im Header-Punktemeer: `an` = Standard = `stark` (24 Knoten, Handy 12, kräftiges Leuchten, bis drei Impulse), `mehr` (22 Knoten, ein Impuls), `ruhig` (14 Knoten, Handy 7, wie 1.14.0), `aus`. Das Netz zeichnet höchstens mit 1,5-facher Auflösung. Darf am Punktemeer oder an einem umgebenden Element stehen (z. B. `main-wrapper` der Seite, weil der Header eine Komponente ist). Zum Vergleichen ohne Änderung in Webflow: `?netz=an`, `?netz=mehr`, `?netz=aus` in der Adresse. Der Footer bekommt das Netz nur mit eigenem Attribut | Header an (seit 1.15.0), Footer aus |
| `data-spalten` | Treppe: drei Spaltengrenzen als Anteile der Bildbreite, z. B. `0.26,0.5,0.75` (nur bei einem anderen Bild nötig) | passend zum mitgelieferten Bild |

**Figuren tauschen:** Das Standbild ist die Vorlage. Neues PNG mit transparentem Hintergrund hochladen und im Bildfeld der Karte («Grafik») auswählen; die Animation entsteht daraus von selbst: Die Figur setzt sich aus kleinen Ausschnitten genau dieses Bildes zusammen. Das Bild wird dafür weder ein zweites Mal geladen noch ausgelesen. JPG-Bilder bleiben als Standbild stehen (keine Animation).

**Treppe und Kugel tauschen:** Die Vorlagen entstehen mit `figuren/treppe.js` und `figuren/kugel.mjs` (siehe `figuren/LIESMICH.md`). Die Treppe ist ein PNG mit den Stufen im Ruhezustand; die Plum-Hervorhebung färbt das Skript selbst ein. Das Kugel-Standbild ist mit genau der Zeichnung des Skripts erzeugt, damit der Übergang nahtlos ist.

**Farben:** Das Punktemeer nimmt die Webflow-Variablen der Sammlung «Farben» (Great Serpent, White, Plum Perfect). Die Figuren nehmen die Farben aus ihrem Standbild. Der Verlauf hinter der Treppe bei Vertriebsperformance ist eine Gestaltung der Klasse `card_featured_grafik` (Style-Panel), nicht Teil des Bildes.

## Einbindung

Site settings › Custom code ist leer. Das Skript ist über die Webflow-Schnittstelle als «ROWAPAGrafik» registriert und site-weit im Footer eingebunden, geladen von jsDelivr aus diesem Repository (`ROWAPA-Konzepte/rowapa-website-grafik`, ab 1.24.0; bis 1.23.0 aus `ROWAPA-Website-2027-Automation/tools/grafik`) mit fester Commit-Kennung und SRI-Prüfsumme (`dist/sri.txt`). Jede Fassung bleibt dadurch unverändert und lässt sich zurückholen. Das Repository muss öffentlich bleiben, solange die Website das Skript lädt.

## Neue Fassung

```
npm install
npm run build          # schreibt dist/rowapa-grafik.min.js und dist/sri.txt
```

Danach committen und pushen, in Webflow die neue Commit-Kennung und Prüfsumme als neue Skript-Version registrieren und anwenden.

Prüfwerkzeuge: `pruefung/messen.js` (Ladezeit, Datenmenge), `pruefung/rechenlast.js` (Bilder pro Sekunde der Kugel).

## Leitlinien

- Jede Grafik baut sich einmal auf und ruht dann. Dauerhaft bewegt sind nur das Punktemeer (Header, Footer) und die Kugel mit den Kacheln, alle langsam und nie gleichzeitig im Bild.
- Kein Scroll-Halt und kein Farbfluss. Ausnahme Themenlinien (Entscheid ROWAPA, Runde 20): Auf Seiten mit dieser Section scrollt die Seite ab 992 px weich (Lenis) und rastet in der Section auf die Themen ein, wie die Referenz. Bei «Bewegung reduzieren» und auf Tablet und Handy bleibt das Scrollen normal. Zweite Ausnahme (Entscheid 368, ab 1.19.0): «Fünf Methoden» der Performance-Analyse steht ab 992 px für fünf kurze Schritte (je 190 px), ohne Lenis.
- Die einzige Einblendung der Startseite ist die Farbfläche im Blickpunkt (CAS); sie ist eine native Webflow-Interaction, nicht Teil dieses Skripts. Ebenso nativ: Titel-Strich und Team-Kacheln nacheinander.
- Start erst nach dem Laden der Seite; jede Grafik rechnet nur, solange sie sichtbar ist. Ab 1.27.0 warten die Grafiken zusätzlich, solange die Seite im Hintergrund vorgeladen wird oder beim Seitenwechsel noch einfährt (`html[data-rg-wechsel]`, gesetzt vom Kopf-Skript «ROWAPASeitenwechsel» ab 1.1.0, ab 1.2.0 bei jedem Seitenwechsel); bis dahin stehen die Standbilder.
- Werkzeuge zum Neuerzeugen der Standbilder (Punktfiguren, Treppe, Kugel, Symbole): Ordner [`figuren/`](figuren/LIESMICH.md).

**2.4.0 (30.12.2026):** `zeichnen`: Strichzeichnungen zeichnen sich beim Scrollen einmal auf. `auswahl`: Links wie `#angebote-2` öffnen die zweite Tafel. `vorwahl`: `&angebot=…` füllt das Feld «Anliegen», und mit `?anfrage=…` beginnt die Kontaktseite beim Formular.

**2.3.4 (30.12.2026):** `auswahl` mit `data-rollen="handy"`: Nach dem Tippen rollt die Seite auf dem Handy zur Tafel.

**2.3.3 (30.12.2026):** `vorwahl`: Anfragen zu «Fit for Leadership» und «Fit for Sales» wählen «Einzelperson» mit.

**2.3.2 (30.12.2026):** `vorwahl`: Anfragen zu «Souverän Ich» wählen «Einzelperson» mit.

**2.3.1 (30.12.2026):** `raster`: Beim Filtern bleiben Titel und Filter an ihrem Platz, die Beispielfrage steht bei fester Spaltenzahl dauernd da.

**2.3.0 (30.12.2026):** `raster` kennt `data-spalten`: feste Spaltenzahl für grössere Karten, Anzahl neben jedem Filter, nach dem Filtern steht der Abschnitt am Anfang.

**2.2.3 (30.12.2026):** Gefilterte Karten sind am Computer höher und zeigen die Beispielfrage dauernd (`raster.js`).

**2.2.1 (30.12.2026):** Ergebnisseite: Der stärkste Bereich ist dunkel, die Zeilen laufen am Computer spaltenweise (`werte.js`).

**2.2.0 (30.12.2026):** Selbstchecks mit Skala: Endet eine Frage im CMS mit `[skala 1-5]`, ist jeder Listenpunkt eine Aussage mit Skala; der Buchstabe in Klammern nennt den Bereich (`selbstcheck.js`). Einzelne Antworten werden nicht mehr übertragen. Mit `data-ergebnis="mail"` am Rahmen erscheint nach dem Absenden nur die Kurzfassung, das ganze Ergebnis kommt über den Link in der E-Mail. Neu: `werte` (Balken je Bereich auf der Ergebnisseite), `raster` (Karten, die mit jeder Anzahl aufgehen, mit Filter und Beispielfrage), `fuellen` (Balken füllen sich beim Scrollen). `auswahl.js`: Teile einer Tafel bauen sich nacheinander auf (`data-wahl="teil"`).

**2.1.1 (30.12.2026):** «Zurück» im Selbstcheck verschiebt die Seite nicht mehr (`selbstcheck.js`).

**2.1.0 (30.12.2026):** Einrasten zieht nie mehr zurück, nur noch in Scrollrichtung (`einrasten.js`, gilt für alle Seiten mit grossem Foto). Elemente erscheinen oder verschwinden an einem Datum (`fristen.js`, Attribute `data-zeig-ab` und `data-zeig-bis`). Beim Blättern ist die letzte Ansicht immer voll (`blaettern.js`). «Weiter» springt auf dem Handy zum Anfang der neuen Tafel (`auswahl.js`). Links in CMS-Texten übernehmen die Textfarbe (`textlinks.js`).

**2.0.0 (30.12.2026):** CAS-Seite: Countdown bis zum Anmeldeschluss (`countdown.js`, Datum im Attribut `data-bis`), Filme von YouTube laden erst beim Klick (`einbettung` in `film.js`), Registerknöpfe mit «Weiter» zur nächsten Tafel; verdeckte Tafeln sind nicht bedienbar und ein laufender Film stoppt beim Wechsel (`auswahl.js`).

**1.99.0 (30.12.2026):** Selbstchecks laufen direkt auf der Seite (`selbstcheck.js` neu): Fragen aus dem CMS, fester Rahmen ohne Sprünge, Auswertung in Webflow, E-Mail-Adresse als letzte Angabe über Typeform. Der Mauszeiger verschwindet über eingebetteten Fenstern, damit man nicht zwei sieht.

**1.98.2 (30.12.2026):** Kontaktformular: Alle Anfragearten, die mit «CAS-» beginnen, setzen den Bereich «Einzelperson».

**1.98.1 (30.12.2026):** Kontaktformular: Die Vorwahl «CAS-Lehrgang» setzt ebenfalls den Bereich «Einzelperson».

**1.98.0 (30.12.2026):** Neu `selbstcheck`: startet einen Typeform-Test im ROWAPA-Rahmen, ohne die Seite zu verlassen. Von Typeform wird erst beim Klick geladen; gepflegt wird nur der Link in Webflow. Lädt der Test nicht, öffnet derselbe Knopf ihn in einem neuen Fenster. Kontaktformular: Vorwahl «Persönliche Beratung» setzt den Bereich «Einzelperson».

**1.97.2 (30.12.2026):** Bremse: Die letzten zwei Etappen halten früher, damit der nächste Abschnitt bei schnellem Rad nicht mehr kurz aufblitzt (gemessen: vorher bis 299 px sichtbar, jetzt 0 px mit normalem Rad, schnellem Rad und Schwung).

**1.97.1 (30.12.2026):** Register: Karten mit eigener Kennung lassen sich direkt aus dem Menü anspringen.

**1.97.0 (30.12.2026):** Bremse für Etappen (Unsere Geschichte, Vier Fragen): Beim Weiterscrollen kommt immer nur ein Eintrag dazu und steht kurz, gleich mit welcher Maus. Klick, Menü, «nach oben», Pos1 und Ende laufen frei durch. Hundert Punkte: Der Aufbau beginnt erst, wenn das ganze Feld im Bild steht, und dauert rund zwei Sekunden.

## 1.96.1 (30.12.2026)
- `schichten`: Jede Platte hat eine feste Stelle im Scrollweg und legt sich dort in einer Bewegung ab. Nichts bleibt halb stehen, 4 px zurück lösen nichts mehr aus. Der Text ist immer voll lesbar. Auf Tablet und Handy beginnt der Aufbau erst, wenn die unterste Platte im Bild ist.
- `etappen`: Auf dem Handy öffnet beim Hochscrollen nichts mehr von selbst. Vorher sprang die Seite nach einem Sprung aus dem Menü.
- Start: Wer über einen Link auf einen Abschnitt kommt, bleibt dort, auch wenn ein Logoband darüber beim Start flacher wird. Die Navigation gleitet danach weg und verdeckt den Titel nicht.
- `treppe`: Am Computer startet die Folge 01 bis 04 erst, wenn die Karten darunter im Bild sind.
- `textlinks`: Klassen `is-auf-hell` und `is-auf-dunkel`, damit sich Plum gegen die eigene Farbe der Links durchsetzt.

## 1.96.0 (30.12.2026)
- `schichten`: Die Stufen folgen direkt dem Scrollen, ohne Wartezeit. Die erste liegt, sobald die Bühne stehen bleibt, die letzte nach 80 % des Weges. Danach steht der Stapel ruhig, bevor sich die Bühne löst. Bleibt die Seite mitten in einem Schritt stehen, legt sich die Platte in Laufrichtung ab.
- `schrittfolge` (Geschichte, vier Fragen): Wer schneller scrollt, als die Schritte laufen, sieht sie schneller. So erscheint der letzte nicht erst, wenn sich die Bühne schon löst.
- `textlinks`: Links wechseln nur noch die Farbe, kein Leuchten. Gilt auf der ganzen Seite, auch in Menü und Fusszeile. Klassen in Webflow: `textlink-hover`, auf dunklem Grund zusätzlich `is-auf-dunkel`.

## 1.95.2 (30.12.2026)

- `blatt-marken`: Die Stellen werden früher angestrichen, die letzte noch bevor das Blatt aus der Bildmitte läuft. Am Schluss bleiben alle Zahlen gefüllt und keine Stelle ist mehr hervorgehoben. Auf dem Handy zählt die Lage der einzelnen Stelle.
- `schichten`: Auf Tablet und Handy ist der Text der Stufen von Anfang an lesbar, die Platten bauen sich früher auf.
- `blaettern`: Öffnet jemand die Seite mit `#stimmen`, beginnt die Liste mit der zweiten Ansicht, damit nicht dieselben Stimmen wie auf der Startseite erscheinen.

## 1.95.1 (30.12.2026)

- `hundert`: füllt sich, sobald das Feld fast ganz im Bild ist (vorher blieb das zweite Feld auf einer Bildschirmhöhe leer).
- `menue`: Leere Links («#», zum Beispiel die Sprachwahl) zählen nicht als offene Seite.

## 1.95.0 (30.12.2026)

- `etappen` (neuer Antrieb `schrittfolge.js`): Jede Etappe bleibt mindestens rund eine halbe Sekunde sichtbar, auch bei schnellem Scrollen. Keine wird übersprungen. Es ändert sich nur noch die Deckkraft, die Höhe bleibt gleich, darum zittert und verrutscht nichts mehr.
- `schichten`: Die Stufen bauen sich von unten nach oben auf, gekoppelt an das Scrollen. Bühne mit `data-schichten="buehne"`.
- `themen`: Ein Wisch wechselt ein Thema. Kürzere Fahrt (0,8 s), weniger Scrollweg (`data-schritt` an der Section).
- `menue` (neu, läuft überall): Setzt `is-hier` auf den Menüpunkt der offenen Seite (auch für Unterseiten, zusätzlich mit `data-menue-auch`). Die Aufklappmenüs öffnen erst, wenn die Maus kurz auf dem Wort verweilt; ein Klick öffnet sofort.
- `textlinks` (neu, läuft überall): Links im Fliesstext leuchten beim Darüberfahren kurz rot auf (Klasse `textlink-hover`). Ausnahme mit `data-kein-schein`.
- `wege` (neu): Einträge bauen sich nacheinander auf: Punkt, Karte, Linie (`data-weg="eintrag|punkt|karte|linie"`, `data-dauer`).
- `blatt-marken` (neu): Das Blatt ist von Anfang an lesbar, die Stellen werden nacheinander angestrichen (`data-blatt="zahl"`).
- `hundert`: Punktfarbe Great Serpent, einstellbar mit `data-farbe`.
- `szene`: `data-tempo` (1 = Original).

## 1.94.0 (29.12.2026)

- `etappen`: Der stehende Inhalt weicht der Navigation aus, solange sie beim Hochscrollen sichtbar ist.

## 1.93.0 (29.12.2026)

- `etappen-klapp` / `etappen-wechsel`: Auf dem Handy öffnen die Einträge beim Scrollen nacheinander und bleiben offen. Beim Antippen springt nichts mehr weg.
- `blatt`: Der Schlussbalken steht von Anfang an, das Blatt beginnt erst, wenn es selbst im Bild ist.
- `schichten`: Nummer und Text stehen sofort, nur die Platten bewegen sich.
- `kopfleiste`: Stehende Titel (`is-haft`) rücken unter die Navigation, solange sie beim Hochscrollen sichtbar ist.

## 1.92.1 (29.12.2026)

- `blaettern` startet sofort statt erst nach dem Laden. Der Abschnitt hat damit von Anfang an seine endgültige Höhe, die Seite springt nicht mehr.

## 1.92.0 (29.12.2026)

- Neue Module `etappen-klapp`, `etappen-wechsel`, `blatt`, `schichten` und `blaettern` (Runde 214, Entscheide 582 bis 586).
- `teamfilm`: versetzte Karten gehören zur selben Reihe; bleibt der Titel des Abschnitts stehen (`padding-global is-haft`), öffnet das Filmfenster darunter.
- Werft: Der Kreis zeigt je Schritt ein Zeichen aus Punkten (Entscheid 587).
- `showroom`: Der Film der gewählten Tafel beginnt von vorn.

## 1.87.0 (29.12.2026)

- `jahresgespraech` (Entscheid 557): Hinweis «Hier dürfen Sie klicken» am Bildschirm der Werft-Seite. Der Punkt pulsiert, die Knöpfe geben höchstens dreimal einen kurzen Impuls, sobald sie im Bild sind. Nach dem ersten Klick hört beides auf und der Satz aus `data-danach` erscheint. Bei «Bewegung reduzieren» steht der Hinweis ohne Bewegung.

## 1.86.0 (29.12.2026)

- Kernbild der ROWAPA Werft: Kreis, der sich Schritt für Schritt schliesst; aus Papier wird ein Tablet (statt Segelschiff).
- Neu `prioritaeten` und `szene`.

## 1.85.0 (29.12.2026)

- Neu `jahresgespraech`: das Beispiel «Jahresgespräch» auf der Seite ROWAPA Werft.
- `loesungswelt`: viertes Kernbild `data-bild="werft"`, ein Schiff als Bauplan, das mit jeder Karte weiter gebaut wird.

## 1.84.0 (28.12.2026)
- **Instrumente** für Segel, Logbuch und Lotse (`data-bild` am Kernbild, `src/loesungswelt.js`): gleiches Gehäuse wie der Kompass (`gehaeuse()`), mit Gradskala, den Begriffen der Karten am Rand und einem Zeiger, der zur vordersten Karte dreht. Segel: Windmesser, das Segel steigt Bahn um Bahn. Logbuch: Gesprächsspur rundum, das Buch füllt sich. Lotse: Radar mit Seekarte, der Kurs wächst von Boje zu Boje. Die Anzahl der Karten ist frei.
- Ragt ein Begriff links über den Textrand, wird das Instrument von selbst etwas kleiner.
- Der Kompass sieht unverändert aus.

## 1.83.0 (28.12.2026)

- `showroom`: Ein `.dl-bild` darf ein Video sein. Es läuft stumm in Schleife, nur solange seine Lösung gewählt und im Bild ist; bei «Bewegung reduzieren» bleibt das Standbild.
- Neue Kernbilder für «Die Lösung»: `data-bild="logbuch"` (Buch, das sich füllt) und `data-bild="lotse"` (Kurs über Bojen zum Ziel). Die Karten von «Warum» sammeln sich darin.
- Neues Modul `treiber`: Treiberbaum auf «Lotse», rechnet vom Ziel zurück auf eine Woche.

## 1.82.2 (28.12.2026)

- `leistung` (Kompass): lange Beschriftungen stehen zweizeilig, wenn im CMS-Feld «Label» ein weiches Trennzeichen gesetzt ist («Unternehmens-/spezifisch»). Vorher ragte das Wort links aus dem Bild.

## 1.82.1 (28.12.2026)

- `vorwahl`: findet das Auswahlfeld über seinen Namen «Anfrageart», weil Webflow die ID beim Veröffentlichen selbst setzt.
- `showroom`: Zähler «1 von 3» in den Farben der Palette (#A0C4DF auf dunkel, #4A5A70 auf hell).

## 1.82.0 (28.12.2026)

- Neues Modul `vorwahl`: Knöpfe dürfen auf `/kontakt?anfrage=kompass-demo` zeigen, das Feld «Anfrageart» (`id="anfrageart"`) ist dann vorausgewählt. Gilt für jede Auswahl im Feld, Name in Kleinbuchstaben mit Bindestrichen.

## 1.81.0 (28.12.2026)

- `showroom`: Auf hellem Grund (Section mit `theme-hell` oder `theme-soft`) sind Pfeile, Punkte und Zähler dunkel.
- `showroom`: Die Reihe der Knöpfe liefert Landepunkte (`kartenPunkte`). Mit `data-grafik="karten"` und `data-ziel="[data-show=reihe]"` sammeln sich aufgelöste Karten in den Symbolen (`[data-show="symbol"]`), zuerst auf «Digitale Lösungen».
- `showroom`: auch als Figurenwahl auf «Segel» im Einsatz (Knöpfe sind Figuren, je Tafel ein Bild).

## 1.80.1 (28.12.2026)

- `reise`: Hat jeder Schritt einen eigenen Namen, stehen die Namen ab 768 px genau über ihren Balken. Auf dem Handy bleiben sie als Zeile.

## 1.80.0 (28.12.2026)
- `loesungswelt.js`, Die Lösung: zweites Kernbild. Mit `data-bild="segel"` am Element `[data-lw="rose"]` zeigt der Abschnitt ein Segelboot statt der Kompassrose. Das Grosssegel steigt mit jeder Karte um eine Bahn. Die Karten aus «Warum» sammeln sich als Punkte in diesem Bild (`kartenPunkte()`). Ohne das Attribut bleibt die Kompassrose unverändert.

## 1.79.0 (28.12.2026)
- **Kopfleiste:** meldet, ob die Navigation sichtbar ist (`data-kopfleiste` am `html`, Ereignis `rowapa:kopfleiste`), dazu `kopfHoehe()`.
- **Phasen:** Die schmale Titelzeile rückt unter die Navigation, sobald diese beim Hochscrollen zurückkommt. Vorher lag die Navigation darüber.

## 1.78.0 (28.12.2026)
- `loesungswelt.js`, Die Lösung: Der Titel steht mit der Kompassrose in derselben Spalte (`.lw-leistung_spalte`) und bleibt mit ihr stehen. Die Rose nimmt die Höhe, die übrig bleibt (220 bis 520 px), ihre Begriffe bleiben lesbar. Titel, Rose und Karten verlassen das Bild gemeinsam.
- `loesungswelt.js`, Vier Phasen: schmale Titelzeile über dem Foto, solange die Bühne steht. Übernimmt Übertitel und Titel aus dem Abschnitt davor, erscheint erst, wenn der grosse Titel aus dem Bild ist.
- `loesungswelt.js`, Aufstellungen: Die vier Felder füllen zusammen genau die Höhe der Zeichnung, Ober- und Unterkante bleiben beim Wechsel stehen.
- `film.js`: kein Versatz mehr am Filmstart. Der Film liegt als eigene Ebene über der Vorschau und blendet ein, wenn er läuft. Der Klick auf «Start» rollt die Seite nicht mehr. Gilt für Anker und Kompass.

## 1.77.0 (28.12.2026)

- Karten, die sich in Punkte auflösen (`data-grafik="karten"`), jetzt auch auf «Kompass»: Die Punkte sammeln sich zur Kompassrose. Ein Ziel ohne Punktbild liefert seine Landepunkte über `kartenPunkte()`.
- Vier Aufstellungen: Der offene Text ist bei allen gleich hoch, die Liste und der stehende Block springen beim Wechsel nicht mehr. Der doppelte Abstand oben und unten entfällt, solange der Block steht.

## 1.76.0 (28.12.2026)

- `loesungswelt`, «Was … leistet»: Steht der Abschnitt auf heller Fläche, sind die Begriffe um die Kompassrose dunkel statt weiss, der gewählte Begriff in Plum (Runde 196).

## 1.75.0 (28.12.2026)

- Kompass, Vier Phasen auf kleinen Handys: Das Foto gibt Höhe ab, damit der längste Text nie unter den Knöpfen liegt. Knöpfe schmaler, damit «Weiter» den Knopf «Nach oben» nicht berührt.

## 1.74.0 (28.12.2026)

- Kompass, Vier Phasen: «Zurück» und «Weiter» mit den Ecken aller anderen Knöpfe (4 px statt rund), Schrift 13 px statt 12 px, Zähler in Sea Cliff.

## 1.73.0 (28.12.2026)

- `profil-szene`: Von mehreren Filmen läuft jeder bis zum Schluss, dann startet der nächste. Filme beginnen und enden mit einem freundlichen Bild, deshalb steht ein wartender Film immer freundlich da.
- `ausbau`: neue Grafik «dreimal dasselbe Tablet». Die Kette am Anker wächst je Stufe nach unten, neue Glieder in Plum mit «Neu».

## 1.72.0 (28.12.2026)

- `profil-szene`: versteckt das Tablet im Header nicht mehr. Das Einfliegen macht das CSS im Kopf-Skript (ROWAPAKopf ab 1.2.0) ab dem ersten Bild, darum kommt das Tablet nur noch einmal. Das Modul spielt nur die Filme.
- `rollen`: neues Zeichen `[data-rollen="pfeil"]` je Rolle, die gewählte trägt `is-an`. Ab 1280 px mehr Platz für die Ansicht (4 statt 5 Spalten für die Fragen).
- Neu `start.js` mit `schritte` (Linie zeichnet sich, die Schritte folgen) und `ausbau` (Zeichen, Verbindung, Systeme nacheinander).

## 1.71.0 (28.12.2026)

Anker, Nutzen je Rolle (Runde 189 im Hauptprojekt).

- Neu `rollen`: ein Profil, vier Ansichten. `data-grafik="rollen"` an der Liste, je Block `[data-rollen="rolle"]` mit `kopf`, `mehr` und `bild`. Am Computer stehen links die Fragen, rechts wechselt die Ansicht. Die Liste läuft einmal durch und hält an, sobald jemand mit Maus oder Tastatur eingreift. `[data-rollen="marke"]` bezeichnet in jeder Ansicht dieselbe Person: Sie gleitet beim Wechsel von einer Ansicht zur nächsten. Auf Tablet und Handy klappt die Ansicht unter der gewählten Rolle auf. Ohne Skript stehen alle vier Ansichten untereinander. Bei «Bewegung reduzieren» gibt es keinen Durchlauf und kein Gleiten.

## 1.70.0 (27.12.2026)

Anker mit 13 Abschnitten (Runde 188 im Hauptprojekt).

- Neu `karten`: Die Karten `[data-karten="karte"]` lösen sich beim Weiterscrollen gleichzeitig in Punkte auf. Ein Teil der Punkte fliegt in den Kostenrechner (`data-ziel`, Standard `[data-rechner="bild"]`) und bildet dort das Punktbild. Zurückscrollen setzt alles wieder zusammen. Auf dem Handy löst sich jede Karte einzeln auf. Ohne Skript und bei «Bewegung reduzieren» stehen Karten und Punktbild ruhig da.
- Neu `umfang`: Punktfeld mit einem Punkt je Leistung. `data-gesamt` (alle), `data-start` (zum Start, voll), `data-gezeigt` (hervorgehoben, Nummern mit Komma), `data-spalten`. Das Bild im Behälter bleibt als Standbild, wenn das Skript fehlt.
- `rechner`: `[data-rechner="mitnahme"]` ist eine versteckte Zeile mit `{summe}`. Sie erscheint nach der ersten Eingabe im Abschluss über der Schaltfläche (`[data-rechner-ziel]`, sonst `.section_kontakt`). Es wird nichts gespeichert und nichts gesendet.
- `profil`: Am Computer führt ein Klick auf Suchen, Finden oder Binden zur Phase (echte Schaltfläche, auch mit Tastatur). Die Punkteliste `[data-profil="punkte"]` blendet aus, wenn das Fenster zu niedrig ist.
- Entfernt: `faden`, weil er auf keiner Seite mehr vorkommt. Der letzte Stand liegt in 1.69.0.

## 1.69.0 (27.12.2026)

Anker nach der neuen Landingpage-Struktur (Runde 187 im Hauptprojekt).

- Neu `faden`: Ein Faden läuft durch alle Stellen `data-faden="bild"`, reisst beim Scrollen nacheinander und löst sich dort in Punkte auf. Rückwärts schliesst er sich. Bei «Bewegung reduzieren» steht der gerissene Faden, ohne Skript je Stelle eine unterbrochene Linie.
- Neu `rechner`: Kostenrechner mit drei echten Schiebereglern (Maus, Finger, Tastatur, Screenreader). Grenzen, Schritt und Startwert stehen als Attribute in Webflow. Es wird nichts gespeichert und nichts gesendet.
- `profil`: Im Block je Phase gibt es jetzt Titelzeile `data-profil="marke"` und Text `data-profil="text"`. Am Computer steht der Text links neben dem Tablet, oben läuft der Faden als Zeitleiste durch.
- Entfernt: `profil-lose` (Blätter) und `probieren`, weil beide auf keiner Seite mehr vorkommen. Der letzte Stand liegt in 1.68.1.

## 1.68.1 (26.12.2026)

- Kurze Filme laufen in Schleife, auch wenn Webflow das Attribut `loop` beim Veröffentlichen weglässt.

## 1.68.0 (26.12.2026)

- `profil-szene`: Header zeigt kurze stumme Filme `[data-profil="film"]` im Tablet. Sie laufen reihum, immer nur einer, und nur solange sie sichtbar sind. Die vordere Karte entfällt.
- `profil-lose`: Alle Blätter lösen sich beim Weiterscrollen gleichzeitig auf; nichts bleibt stehen. Die Punkte fliessen in den nächsten Abschnitt und werden dort zum ersten Tablet. Auf dem Handy löst sich jedes Blatt beim Vorbeiscrollen.
- `profil`: Kernszene mit Zeitleiste aus drei Köpfen und einem Tablet, das drei Bildschirme zeigt. Auf Handy, ohne Skript und bei «Bewegung reduzieren» stehen Kopf und Bildschirm je Phase zusammen.
- Neu `probieren`: Lücke erkennen, Empfehlung nutzen, in den Plan übernehmen. Mit Tastatur bedienbar; ohne Skript ist alles sichtbar.

## 1.67.0 (26.12.2026)

- `profil-szene`: Header ohne Punktfiguren. Schräg stehendes Tablet, dessen Karten sich einmal zusammensetzen; zuletzt kommt die Karte `[data-profil="vorn"]` nach vorn. Die Schräglage steht im CSS der Website.
- `profil-lose`: Die Blätter lösen sich nacheinander und vollständig in Punkte auf; die Punkte bleiben als lose Wolke stehen. Am Computer (ab 992 px) bleibt der Abschnitt dafür gut eine Bildschirmhöhe stehen, auf Tablet und Handy geschieht es beim Vorbeiscrollen.

## 1.66.1 (26.12.2026)

- `film`: Der Startknopf darf auch ein Link sein (Webflow macht aus einem Button einen Link). Ein Klick startet den Film, ohne dass die Seite springt; die Leertaste startet ihn ebenfalls.

## 1.66.0 (26.12.2026)

- `film` (neu): Film läuft direkt auf der Seite, ohne fremden Player. Zuerst Standbild und stumme Vorschau, der ganze Film lädt erst beim Start.
- `profil-szene` (neu, ersetzt `profil-kopf`): kleines Tablet zwischen zwei Punktfiguren, Punkte fliessen von beiden Personen in das Profil.
- `profil-lose`: Die drei Blätter lösen sich beim Scrollen von unten her in Punkte auf und setzen sich beim Zurückscrollen wieder zusammen.
- `profil`: Kernszene auf einem Tablet, Punkte fliegen an ihren Platz und werden zu Karten.

## 1.65.1 (26.12.2026)

- `punktemeer`: Im ruhigen Meer (`data-meer="ruhig"`) bleiben auch die Wellenkämme weiss. Bisher erschienen dort einzelne rote Punkte, obwohl sie der Startseite vorbehalten sind.

## 1.65.0 (26.12.2026)

- `profil` (neu, zuerst auf «Anker»): Ein Profil baut sich aus Bausteinen auf. `data-grafik="profil-kopf"` (Header, Bausteine `data-profil="teil"`), `"profil-lose"` (lose Blätter `data-profil="blatt"`) und `"profil"` (Kernszene an der Section mit `data-profil="buehne"`, `"schritt"`, `"ebene"`, `"stapel"` (leer), `"linie"` (leer), `"schluss"`). Am Computer bleibt die Kernszene kurz stehen und öffnet sich am Schluss räumlich; auf Tablet und Handy steht nichts still. Ohne Skript und bei «Bewegung reduzieren» stehen Texte und Bausteine untereinander. Alle Texte sind normale Webflow-Elemente.
- `showroom`: Ein Anker in der Adresse (`/digitale-loesungen#lotse`) wählt die Tafel mit dieser ID, zum Beispiel aus dem Menü.

## 1.64.0 (26.12.2026)

- Reise (`data-grafik="reise"`): Farben nur noch aus der CI-Palette (Kapitel und Fortschritt in Sea Cliff statt hellem Plum), Knöpfe «Zurück» und «Weiter» eckig wie auf der ganzen Website.

## 1.63.2 (24.12.2026)

- `reise`: Links mit `data-reise-ziel` bleiben beim gewählten Schritt. Vorher zog der eigene Anker-Scroll von Webflow die Seite zum ersten Schritt zurück.

## 1.63.1 (24.12.2026)

- `reise`: Sprünge gehen sofort ans Ziel; auf dem Handy stehen «Zurück» und «Weiter» über dem Text, damit sie ohne Scrollen erreichbar sind.

## 1.63.0 (24.12.2026)

- `reise` (neu): geführte Schritte mit Bild oder Kurzfilm (Anker «So arbeitet Anker», Segel «So arbeitet Segel»). `data-grafik="reise"` an der Section; darin `data-reise="buehne"`, `data-reise="kapitel"` (leer: Kapitelzeile und Fortschritt), `data-reise="schritt"` mit `data-kapitel="Suchen"`, `data-reise="steuer"` (leer: «← Zurück», Zähler, «Weiter →»). Links mit `data-reise-ziel="4"` führen zum vierten Schritt. Am Computer wechselt auch das Scrollen die Schritte, wenn der Abschnitt in die Fensterhöhe passt. Ohne Skript stehen alle Schritte untereinander.
- `schleife` (neu): stummer Kurzfilm, der nur läuft, solange er im Bild ist. `data-grafik="schleife"` am Feld um das Video. Bei «Bewegung reduzieren» bleibt das Standbild.

## 1.62.0 (24.12.2026)

Seite «Digitale Lösungen» (Runde 180).

- `showroom` (neu): Auswahl zwischen mehreren Lösungen. `data-grafik="showroom"` an der Section; darin `data-show="wahl"` (Knöpfe), `data-show="tafel"` (Tafeln, gleiche Reihenfolge) und `data-show="steuer"` (leeres Feld für Pfeile und Punkte). Links mit `data-show-ziel="4"` wählen die vierte Lösung. Bedienbar mit Maus, Finger und Tastatur; ohne Skript stehen alle Tafeln untereinander.
- `wissenskugel` (neu): Punkte sammeln sich zu vier Lösungen und zur Wissensplattform. `data-grafik="wissenskugel"` am leeren Feld, `data-namen="Kompass,Logbuch,Anker,Lotse"`; drei Elemente mit `data-phase="0|1|2"` in derselben Section leuchten mit. Bei «Bewegung reduzieren» steht das fertige Bild.

## 1.61.0 (24.12.2026)

Nachtrag zum Handy-Durchgang (Runde 179, Punkte 285 und 286).

- `nachoben`: Auf dem Handy (bis 767 px Breite) erscheint der Knopf nur noch beim Hochscrollen. Beim Lesen nach unten verdeckt er keinen Text mehr. Am Desktop unverändert.
- `loesungswelt`: Knöpfe «Zurück» und «Weiter» sowie die Marken der Phasen sind am Desktop 12 px gross (auf schmalen Handys bleiben die Marken bei 11 px, damit vier nebeneinander Platz haben). Gradzahlen der Kompassrose 12 statt 11.

## 1.60.0 (21.12.2026)

Handy-Durchgang (Runde 178): Lesbarkeit und Tippflächen.

- `loesungswelt`, «Vier Phasen»: Die Marken der Phasen (Verstehen, Beraten …) sind 11 px statt 9 px gross und höher, damit sie lesbar und gut antippbar sind.
- `loesungswelt`, Kompassrose: Unter 340 px Breite wird die Beschriftung der Rose ausgeblendet (sie wäre unter 5 px gross). Dieselben Begriffe stehen in den Karten darunter.
- `auswertung`: «Nochmals ansehen» hat eine grössere Tippfläche (40 px hoch), das Aussehen bleibt gleich.

## 1.59.0 (16.12.2026)

- Neu `einrasten` (am Abschnitt, z. B. `section_gesicht`): Ein Abschnitt, der genau einen Bildschirm füllt, richtet sich von selbst am oberen Rand aus, wenn das Scrollen knapp daneben endet (Zone `data-zone`, Anteil der Fensterhöhe, Standard 0.12, höchstens 90 px). Kein Festhalten: Es greift nicht, wenn die Bewegung ausgerichtet begann oder sich vom Abschnitt entfernt; nur mit Maus oder Trackpad, nur bei bildschirmhohem Abschnitt, nicht auf Seiten mit der Themen-Bühne. Anlass: Auf einem 13-Zoll-Bildschirm blieb das Mausrad 37 px hinter dem Abschnittsanfang stehen, darunter war ein weisser Streifen zu sehen (Rückmeldung ROWAPA).

## 1.58.0 (16.12.2026)

Zeichnung im Header der Unterseiten (`punktfigur` mit `data-start="sofort"`): startet mit dem Titel und läuft gleichmässig.

- **Start mit dem Kopf:** Die Zeichnung startet, sobald das Skript da ist, zusammen mit dem Wellenmeer. Bisher wartete sie, bis die ganze Seite fertig geladen war (alle Bilder weiter unten, z. B. das Porträt), und kam dadurch spürbar nach dem Titel. Beim Seitenwechsel und bei «Bewegung reduzieren» bleibt der Ablauf wie bisher.
- **Rest der Seite wartet kurz:** Die übrigen Grafiken starten erst, wenn die Zeichnung im Header steht (höchstens 2,5 s). Ihr Start fiel sonst mitten in den Aufbau und war als Ruckler sichtbar.
- **Weniger Arbeit je Bild:** Angekommene Teile werden einmal fest eingezeichnet und nicht mehr einzeln bewegt. Im Header 1600 statt 2400 Teile, längere Staffel (0,8 s) und kürzerer Flug je Teil (0,45 s) bei gleicher Gesamtzeit: höchstens gut die Hälfte der Teile ist gleichzeitig unterwegs.
- Die Wartezeit auf einen ruhigen Browser vor dem Start beträgt höchstens 0,3 s (vorher 0,5 s).
- Themenkarten und alle anderen Figuren (ohne `data-start="sofort"`) sehen aus wie bisher; sie profitieren nur vom festen Einzeichnen.

## 1.57.0 (16.12.2026)

- `punktfigur`: Der Aufbau startet, sobald der Browser ruhig läuft (höchstens 0,5 s Wartezeit), und läuft dann nach der echten Zeit, gleichmässig und ohne Stocken. Am Ende steht sofort das Original unter der Zeichnung, erst dann blendet die Zeichnung aus; das kurze Aufhellen beim Überblenden entfällt (Rückmeldung ROWAPA zum Header der Unterseiten).

## 1.56.0 (15.12.2026)

- `methoden-klapp`: Auf schmalen Breiten (ohne Linien-Spalte) verbindet ein laufender Strang links alle Methoden mit dem Ergebnis-Kasten, mit Pfeil und «Fünf Quellen, ein Bild» davor (Rückmeldung ROWAPA: auf dem Handy als zusammenhängende Lösung sichtbar).
- `auswertung`: Fortschrittsbalken unter der Schrittleiste und «Nochmals ansehen». Unter 992 px nur die gewählte Frage mit «←», «Frage 1 von 5», «→» und Wischen; unter 480 px zeigt die Schrittleiste den laufenden Schritt.

## 1.55.0 (15.12.2026)

- `loesungswelt` · Vier Phasen: Knöpfe «← Zurück» und «Weiter →» mit Zähler (wie Segel), auf dem Desktop oben rechts im Textband, auf dem Handy unten links. Klick auf einen Abschnitt des Kreislaufs springt zur Phase. Scrollen funktioniert weiter.

## 1.54.0 (15.12.2026)

- `punktfigur` · gleichmässiger Aufbau (z. B. Lupe im Header der Performance-Analyse): Bild wird vor dem Start dekodiert, die Teile kommen aus einer verkleinerten Kopie in Anzeigegrösse, die Zeit je Bild ist auf 1/30 s begrenzt. Nach einem Ruckler beim Seitenstart springt die Figur nicht mehr nach vorne.

## 1.53.0 (15.12.2026)

- `loesungswelt` · Vier Phasen auf breiten Bildschirmen (z. B. 3440 px): Foto mittig statt links, Rand mit unscharfer, abgedunkelter Fassung desselben Fotos, Kanten weich ausgeblendet, Marke «Muster» am Fotorand. Der Bildschirm im Foto bleibt immer ganz sichtbar.

## 1.52.0 (15.12.2026)
- Neues Modul `loesungswelt` für die Vorlage «Lösungswelten» (Kompass als erster Eintrag, Runde 166).

## 1.51.0 (12.11.2026)
- laufband: `data-bildklasse` gibt den laufenden Logos eine eigene Webflow-Klasse (Quelle: Komponente «Logo-Leiste»).

## 1.50.0 (12.11.2026)
- staffel: `data-staffel-handy` setzt bis 767 px einen eigenen Modus (Herausforderungen: «einmal», Entscheid 440).
- fortschritt: Elemente mit `data-fortschritt-mit` im Eintrag erhalten ebenfalls `is-aktiv` / `is-vorbei` (Philosophie: Titel, Satz, Punkt als Webflow-Kombiklassen).

## 1.45.0 (11.11.2026)

- `aufloesen` (Runde 119): Das Bild bleibt scharf, während sich die Punkte lösen; die Punkte erscheinen erst ausserhalb des Bildes, das Bild blendet danach aus. Zurück folgt die Bewegung rasch (0,12 s statt 0,45 s), damit die Bilder schnell wieder scharf stehen.

## 1.44.0 (11.11.2026)

- `aufloesen` (Runde 118): Leinwand im Seitenfluss statt fest über dem Fenster, damit das Band beim Scrollen nicht nachhinkt und nicht aus dem Ziel läuft; Beginn später (Ziel-Oberkante bei 72 % statt 95 %), Bewegung folgt dem Scrollen mit sanfter Verzögerung (0,45 s), Bilder blenden langsamer aus.

## 1.43.0 (11.11.2026)

- Neues Modul `aufloesen` (Runde 117): Bilder in einem Behälter (z. B. die vier Katalog-Szenen der Herausforderungen) lösen sich beim Weiterscrollen in Punkte auf und fliessen ins Zielelement (`data-ziel`), wo sie das Diagonal-Band 45° bilden. Zurückscrollen setzt die Bilder wieder zusammen. Nur ohne «Bewegung reduzieren».

## 1.42.0 (11.11.2026)

- `punktfeld` wolke mit `data-ziel` (CSS-Auswahl, Runde 116): Beim Weiterscrollen fliessen die Punkte der Wolke in das Zielelement (z. B. das Feld im blauen Band) und bilden dort das Diagonal-Band 45°. Die Leinwand liegt dafür fest über dem Fenster. Bei «Bewegung reduzieren» ohne Wirkung.

## 1.41.0 (11.11.2026)

- `punktfigur`: `data-vorschau` (0–1) zeigt das Bild während des Aufbaus schwach, damit eine Karte nie leer wirkt; `data-ausloeser` (CSS-Auswahl eines umgebenden Elements, z. B. `.hebel_item`) startet den Aufbau, sobald dieses ins Bild kommt (Runde 115).
- `orbit` (Kugel der Wissensplattform): `data-staerke` (z. B. 1.6) zeichnet die Punkte grösser und deckender für helle Flächen, `data-plum` (z. B. 3) bestimmt, jeder wievielte Knoten Plum ist (Standard 6). `data-plum-schale` (z. B. 0.008) färbt einzelne Punkte der Hülle Plum.

## 1.40.0 (11.11.2026)

- `punktfeld` wolke mit `data-ablauf="film"` ohne Scroll-Kopplung (Runde 114): Sobald ein Viertel des Feldes sichtbar ist, öffnet sich die Wolke von selbst (1,8 s) und läuft danach als Film weiter.

## 1.39.0 (11.11.2026)

- `punktfeld` Form `wolke` mit `data-ablauf="film"` (Runde 113): Die Wolke öffnet sich mit dem Scrollen und läuft danach wie ein Film weiter (zieht sich langsam zu vier Gruppen unter den Karten zusammen und öffnet sich wieder, rund 11 s). Nur solange sichtbar; «Bewegung reduzieren» zeigt die offene Wolke.

## 1.38.1 (11.11.2026)

- `punktemeer`: ein `data-meer` direkt am Behälter geht der Adresse `?meer=` vor (so kann ein Band mitten auf der Seite ein volles Meer mit Netz zeigen, während der Header ruhig bleibt). Header und Startseite unverändert.

## 1.38.0 (11.11.2026)

- Neues Modul `punktfeld` (Runde 111): Punktfelder ohne Bild, scroll-gekoppelt (0 = Oberkante unten im Bild, 1 = bei 15 % der Fensterhöhe), leichtes Atmen nur ohne «Bewegung reduzieren». Formen wolke, band, sammeln.

## 1.37.0 (10.11.2026)

- Neues Modul `punktwandel` (Runde 109, Look-Entwurf nach den Referenzen Tresmares und Checkpoint): Katalogbilder (PNG) werden in je 2200 Punkte zerlegt und beim Scrollen durch die Schritte ineinander verwandelt (Halt an jedem Schritt, kurzer Übergang dazwischen). Bilder werden als Kopie mit `crossOrigin` gelesen (Webflow-CDN erlaubt es). «Bewegung reduzieren»: Wechsel ohne Bewegung. Ohne Skript bleibt das erste Bild stehen.

## 1.36.0 (10.11.2026)

- `punktfigur`: `data-aufbau="scroll"` koppelt den Aufbau an die Scrollposition (Wunsch ROWAPA, Runde 108: Hebel-Karten). Die Figur ist leer, wenn sie unten ins Bild kommt, und vollständig, wenn ihre Oberkante bei 35 % der Fensterhöhe steht; beim Zurückscrollen löst sie sich wieder auf. Ohne Attribut wie bisher.

## 1.35.0 (10.11.2026)

- `punktfigur`: `data-wiederholen="ja"` baut die Figur bei jedem neuen Hineinscrollen wieder aus Punkten auf (Wunsch ROWAPA, Runde 106: Hebel-Karten). Ist die Figur ganz aus dem Bild, wird sie zurückgesetzt; ist sie wieder zu 30 % sichtbar, baut sie sich neu auf. Ohne Attribut wie bisher einmal.

## 1.34.0 (10.11.2026)

- `punktemeer`: ruhiges Meer für die Unterseiten (Runde 105, Wunsch ROWAPA: Startseite bleibt, Folgeseiten ruhiger). `data-meer="ruhig"` am Element oder an einem Eltern-Element (z. B. Section oder Body) halbiert die Wellenhöhe, nimmt das Tempo auf 70 % und lässt das Netz weg. Zum Vergleichen übersteuert die Adresse `?meer=ruhig` oder `?meer=voll`. Ohne Angabe bleibt alles wie bisher. `ROWAPAGrafik.meer` zeigt den Modus.

## 1.33.1 (02.11.2026)

- `punktbild`, Form `produkt`: Kasten innen frei, damit die Beschriftung «Produkt» lesbar bleibt.

## 1.33.0 (02.11.2026)

- Neues Modul `punktbild` (Runde 99, Entwurf Vertriebsperformance): Einzelne Punkte erhalten einen Zusammenhang. Ein Punktfeld verwandelt sich in 0,75 s in eine Form und bleibt dann stehen (keine Dauerbewegung, schematische Illustration). `data-grafik="punktbild"`, `data-form` = `ordnen` (Informationen → Richtung), `verbinden` (Gesprächsmomente → Weg mit nächstem Schritt), `buendeln` (drei Kanäle → ein Kreis), `kreislauf` (Impulse → wiederkehrende Anwendung), `produkt` (Gespräch läuft auf das Produkt zu), `kunde` (vom Produkt-Ablauf zu vier Phasen rund um den Kunden). `data-start` `vorher`/`nachher`, `data-ausloesen` `klick` (Standard) oder `sichtbar`, `data-dauer`. Knopf mit `data-punktbild-ausloeser` im selben Reiter oder `data-punktbild-bereich` schaltet um (`aria-pressed`); jedes Öffnen des Reiters beginnt beim Start. Farben aus den CI-Variablen, auf dunklem Grund Sea Cliff und helles Plum. Bei «Bewegung reduzieren» ohne Bewegung. Beschriftungen bleiben Webflow-Elemente.

## 1.32.0 (02.11.2026)

- Neues Modul `auswertung` (Entscheid 406): Beispielauswertungen der Performance-Analyse bauen sich je Reiter Schritt für Schritt auf (Diagramm, Abweichung, Einordnung, Empfehlungen), mit Schrittleiste über dem Inhalt. Ersetzt die Umschaltleiste der Entwurfsseite; Raster, Fragenspalte in Manganese, «Einordnung» und «Empfehlungen» sind Webflow-Klassen und -Elemente.

## 1.31.0 (02.11.2026)

- `themen` mit `data-nachoben="mitlaufen"` an der Section: Der Knopf «Nach oben» bleibt auf der Bühne der Themenlinien unten rechts stehen (bisher ausgeblendet, solange die Bühne steht), damit man ohne Durchscrollen an den Seitenanfang und zur Navigation kommt (Entscheid 405).

## 1.30.0 (01.11.2026)

- **Kopf gemeinsam einblenden** (Entscheid 404, zuerst nur auf den Entwurfsseiten): Steht am `html`-Element `data-rg-kopf` mit der Einblendzeit in Sekunden (z. B. `0.8`), startet das Wellenmeer im ersten Bildschirm sofort, nicht erst nach dem Laden und auch während eines Seitenwechsels, und blendet in genau dieser Zeit ein. Mit seinem ersten Bild setzt das Skript `html.rg-kopf-an`; daran hängt das CSS, das den übrigen Inhalt des Headers gleich lang einblendet (Kopf-Skript «ROWAPAEntwurfKopf» der Entwurfsseiten). Ohne WebGL, ohne Wellenmeer oder bei «Bewegung reduzieren» kommen `rg-kopf-an` und `rg-kopf-standbild` sofort.
- `punktemeer(box, art, opt)`: neue Optionen `opt.dauer` (Einblendzeit, Standard 1,4 s) und `opt.bereit(live)`.

## 1.29.1 (01.11.2026)

- Eigener Zeiger: Klick-Zustand auch über Elementen mit `data-zeiger-klick` (ganzes Feld einer zugeklappten Methode).

## 1.29.0 (01.11.2026)

- `methoden-klapp` mit `data-start="zu"`: alle Methoden beginnen zugeklappt (Entscheid 403); ein Klick irgendwo in das Feld öffnet.

## 1.28.0 (01.11.2026)

- `punktfigur` mit `data-start="sofort"` (Lupe im Header der Unterseiten): Kommt die Seite über den Seitenwechsel (`html[data-rg-angekommen]`, Kopf-Skript ab 1.2.0), bleibt die Figur als Standbild stehen und baut sich nicht erneut auf. Beim direkten Aufruf der Seite baut sie sich wie bisher auf. Entscheid 398: Seitenwechsel in alle Richtungen gleich.

## 1.27.0 (01.11.2026)

- Start wartet auf das Ende des Seitenwechsels (`data-rg-wechsel` und Ereignis `rg-wechsel-fertig`, längstens 2,5 s) und bei vorgeladenen Seiten auf das Anzeigen (`document.prerendering`). Ohne das Attribut startet alles wie bisher. Entscheid 397: Seitenwechsel ohne Ruckeln.
- Ordner `figuren/` aus dem Website-Repository übernommen (vorher `tools/grafik/figuren`).

## 1.26.0 (01.11.2026)

- `methoden-klapp`: `data-linien="laufen"` (laufende Punktlinien zum Ergebnis-Kasten, Entscheid 396). Pfade werden nur noch einmal angelegt und danach verschoben.

## 1.25.0 (01.11.2026)

- `methoden-klapp`: `data-ergebnis="marke"` lässt alle Punkte im Ergebnis-Kasten sichtbar und färbt nur die Marke der offenen Methode Plum (Entscheid 395).

## 1.24.0 (01.11.2026)

- Umzug in das eigene Repository `ROWAPA-Konzepte/rowapa-website-grafik` (Entscheid 391). Lädt dadurch klein und zuverlässig über jsDelivr.
- `diagramm`: Hinweis auf die auffälligste Stelle mit `data-hinweis="ja"` (Entscheid 394).
- `methoden-klapp`: Öffnen beim Darüberfahren mit `data-oeffnen="hover"` (Entwurf, Entscheid 394).

## 1.23.0 (01.11.2026)

- `kopfleiste` bewegt die Navigation über die Eigenschaft `translate` (Web Animations) statt `transform`; so kommt es auf der Startseite nicht mit der Themen-Bühne in Konflikt. Der Fokus hält die Navigation nur noch bei Tastaturbedienung sichtbar.
- `methoden` mit `data-grafik="methoden-klapp"`: aufklappbare Methoden statt Stehenbleiben beim Scrollen (Entwurf Runde 76).

## 1.22.0 (01.11.2026)

- Neues Modul `kopfleiste` (Entwurf Runde 75): Navigation blendet beim Runterscrollen aus und beim Hochscrollen ein. Vorerst nur in der Entwurfs-Navigation «Navbar · Bühne (Entwurf Bewegung)» eingeschaltet; ohne das Attribut ändert sich nichts.

## 1.21.0 (01.11.2026)

- Neues Modul `diagramm` (Entscheid 384): Die Reiter-Grafiken der Performance-Analyse sind keine Bilder mehr, sondern Webflow-Elemente mit Werten in Attributen; sie bauen sich farbig auf (Balken, Marken, Abstände in Plum, Wärmetabelle, Zähler, Musterbericht Schritt für Schritt).

## 1.20.0 (31.10.2026)

- Mauszeiger: Der Ring läuft 1:1 mit der Maus und zieht nicht mehr nach (Entscheid 383, gilt auf allen Seiten). Einstellbar mit `data-zeiger-nachlauf` am Element mit `data-grafik="zeiger"`.

## 1.19.0 (31.10.2026)

- Neue Module `methoden` und `aufbau` (Seite Performance-Analyse, Runde 64).
- `punktfigur` mit `data-start="sofort"`: baut sich auch im ersten Bildschirm auf (Lupe im Header der Unterseiten). Gegen ein kurzes Aufblitzen blendet das Inline-Skript «ROWAPAGrafikVorbereitung» im Seitenkopf das Bild vorher aus (und nach spätestens 4 s wieder ein).
- Einblendungen beim Scrollen sind nicht Teil des Skripts, sondern native Interactions über das Attribut `data-einblenden` (0–3).

## 1.18.0 (28.10.2026)

- Treppe «Unser Vorgehen»: Wischt man auf dem Handy durch die Phasen-Karten, wird die vorne stehende Karte aktiv (Plum-Nummer und Stufe laufen mit). Am Desktop unverändert.

## 1.17.0 (28.10.2026)

- Themen auf dem Handy: Jeder Block steht (CSS `position: sticky` in Webflow) und wird vom nächsten von unten zugedeckt; das Skript setzt je Block die stehende Lage so, dass auch ein Block, der höher ist als der freie Platz, zuerst ganz sichtbar wird. Kein Einrasten.
- Sprung über die Leiste rechnet mit stehenden Blöcken.
- Variantenumschalter (`varianten`) entfernt, die Vergleichsseiten gibt es nicht mehr.
- Reihe (`data-grafik="reihe"`) jetzt auch für «Unser Vorgehen» auf dem Handy (Linie zeigt, wo man steht).
