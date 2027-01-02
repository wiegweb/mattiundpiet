# Übergabe · Matti & Piet

GitHub Pages veröffentlicht [das Spiel](https://wiegweb.github.io/mattiundpiet/) aus `main`.

Der [Abnahmebericht](ABNAHME.md) fasst die Änderungen an Spielphysik, Weltgestaltung und Bedienung zusammen. Das Spiel ist für iPad-Querformat ausgelegt. Hochkant liegt in jedem Zustand `#dreh` mit `bg/dreh.webp` über dem Spiel, eine laufende Runde pausiert. `bg/titel.webp` (4:3) füllt jeden Querformat-Bildschirm. `titleLage` in `ui.js` legt Ausschnitt und Knöpfe fest, `bg/titel_glut.webp` lässt die Lava glühen.

## Start und Prüfung

Im Projektordner `python3 -m http.server 8123` starten und http://localhost:8123/ öffnen. Die Konsole lädt mit `UI.load('kor')` die Hauptstrecke und mit `UI.load('kor',1)` den Bonus. Die Level heißen `ost`, `dus`, `atl`, `kor`, `tur`, `lan`, `tha` und `boss`.

- `python3 -B tests/requisiten.py` lädt jeden Ort und jedes Bonuslevel echt und meldet fehlende Bilder. Vor jeder Veröffentlichung laufen lassen.
- `python3 -B tests/bilder.py` prüft in Sekunden alle Bildbögen auf fehlende, leere oder überlappende Figuren und doppelte Namen. Nach jedem Umpacken laufen lassen; Figuren aus `GRA` können in `p_`-Bögen liegen (Zapfi in `p_atl_8`).
- `python3 -B tests/vorrat.py` prüft den Offline-Speicher: erster Besuch, Start ohne Netz, neue Fassung, Spielstand. `offline.py` trägt dafür neben den Prüfsummen auch die Versionsnummer in `sw.js` ein.
- `python3 -B tests/abnahme.py` prüft den Start, gespeicherte Spielstände, Shop, 32 Levelvarianten, Sterne, Fundkisten, Aufhängungen, Zapfis Ziel, Koop und die Tauchroute.
- `python3 -B tests/atlantik.py` prüft unter anderem die Extras, die Sichtbarkeit der Stege, Zapfi, den Sprung vom Pickup zur Wache, beide Bunkerwege, die Stranddächer und die Jetski-Fahrt.
- `python3 -B tests/korsika.py` prüft Freischaltung, Eingaben, Rutschen, Wasserlinie, Kiesel, Hauptstrecke, Luftvorrat, Treffer und Rückkehr aus dem Tauchbonus. Alle Tests verwenden Python mit Playwright und Chromium.
- `python3 -B tests/wege.py` prüft die Monsterkarten im Koop, die gezeichneten Plattformen, die beiden Lichträtsel, Tiere, Fähren, Skatepark und sechs Spielweisen auf drei Bonusstrecken. Geprüft werden auch die gemeinsame Ringserie und die Rückkehr aus dem Bonus.
- `python3 -B tests/drachen.py` vergleicht den sicheren Überflug mit den Wegen zu den Ringen und zur Teetasse. Ab Schwer folgt ein Sinkflug unter der hohen Wolke.
- `python3 -B tests/kletterwege.py` prüft die drei zusätzlichen Wege auf Korsika mit beiden Kindern auf allen vier Stufen.
- `python3 -B tests/ringe.py` prüft die Windringe: zwölf je Level auf jeder Stufe, Schub, Windrausch, Sammeln über mehrere Läufe und den Magneten für alle 84.
- `python3 -B tests/tuerkei.py` fährt jede Rutsche und das Seil mit einem und zwei Kindern auch gegen die Richtung, steigt Tritt für Tritt auf den Turm und prüft Geländer, Schirme, Hamam, Räume und Teppichflug.
- `python3 -B tests/tricks.py` zeichnet jeden Trick und Grind in jedem Kostüm und fährt den Skatepark mit beiden Kindern.
- `python3 -B tests/physik.py` prüft stehende und bewegte Plattformen, späte Sprünge und das Durchfallen bei fünf Schrittweiten.
- `python3 -B tests/grummel.py` prüft beide Kämpfe, den Phasenwechsel, Spielwechsel, Koop und die vier Schwierigkeitsstufen.
- Vor der Veröffentlichung die Kennung hinter `?v=` in `index.html` überall erhöhen (aktuell `studio76`) und danach mit `python3 offline.py` die Dateiliste in `sw.js` erneuern.

## Gemeinsame Spielwelt

- `ufer.js` zeichnet die Übergänge zwischen Bodenarten, die Felswände an Schluchten und die auslaufenden Ufer. Die Sprungkante bleibt an der Kollisionsgrenze. `world.js` mischt überlappende Texturen beim Vorberechnen der Bodenstücke. `game.js` zeichnet die Ränder an den Lücken. Die gemalten Granitstücke auf Korsika haben zusätzliche Übergänge in `korsika.js`.
- Hohe Wege und Schaukeln stehen in `weg.js`. Die Methode `b.neu(...)` in `levels.js` fügt Abschnitte ein und verschiebt die festen Fahnen mit. Die Sichtprüfung des Wolkenschreins (Bild `empore`, Laufstufen `EMPORE`) berücksichtigt ihre volle Breite. `tragwerk` zeichnet die Aufhängungen für Schaukeln und Aufzüge. Zweige, Seilwicklungen und Knoten müssen in jeder Pendelphase übereinstimmen.
- Korsikas Gestein liegt einheitlich bei Lab 71/13/14 (Ton von `bg/t_kwand`). Neue Felsbilder für Korsika darauf abstimmen. Hohe Muränen stehen in `tauchen.js` als Liste `[x, y, Seite, Neigung, Bild]` mit den Bildern `tloch0–3`.
- Der Sturz vom Skateboard (`p.wurf`) steht in `mehr.js` bei der `sperre`: `abgeworfen`, `wurfSchritt`, `wurfPose`, `wurfBrett`. Die Zeiten stehen in `WURF`. Etwa 700 Einheiten vor so einem Haus darf kein Graben liegen.
- Turbo-Sprint und Croc-Wurf laden drei Sekunden (`KRAFTZEIT`, `p.dcd`), die lila Power-Taste getrennt davon ebenso lange (`p.kcd`). Kostümkräfte hängen nur an dieser Taste (`Kraft` in `kostueme.js`), nie mehr an Doppeltipp oder gehaltenem Springen. „Zweites Extra“ steht für 1.200 Sterne am Ende der Extras (`Save.d.slot2`, `spez2`). Bonuslevel erreicht man im Spiel über ihr Versteck.

## Verfolgung, Hochwege und Verstecke

- In `bonus.js` setzt `sprungsterne` nach der Probefahrt drei feste Flugbahnen mit eigenen Ringen. Nur diese zählen zur Serie. Der letzte Treffer gibt dem Team zehn zusätzliche Sterne. Die normale Ringwertung bleibt erhalten. Bei neuen Bonusfahrten die Markierungen mit beiden Geschwindigkeiten prüfen.
- Bonus und Hauptstrecke haben getrennte Uhren, Ausrüstung und Wartezeiten. Beim Ergänzen von Fähigkeiten auch `bonusRein`, `bonusNeu` und `bonusRaus` prüfen.
- In `game.js` erlaubt `dachteil` den nahtlosen Wechsel zwischen zusammenhängenden Dachteilen. Springt Matti beim automatischen Abbremsen, nimmt er den Schwung mit und behält seinen Salto.

- Die erste Arena in `levels.js` gibt nach der Flucht den Weg frei. `feinde.js` hält die verbleibenden Herzen je Arena fest. Die zweite beginnt mit vollen Herzen. Bei Änderungen auch Wechselspiel, Fahnen und den gleichzeitigen Sprung beider Kinder auf einen Stern prüfen.
- In `korsika.js` tragen die mit `granit` markierten Plattformen den oberen Weg. `sims` zeichnet Stege oder Granit an der realen Schräge. Die untere Route bleibt durchgängig. Die Kamera zeigt die Berge ohne mitgezogene Wolken.
- In `versteck.js` aktivieren beide Kinder gemeinsam die Lichter im Leuchtturm und in der Grotte. `bonus.js` prüft, wer tatsächlich im Versteck steht. Die Aufgaben sind auch allein lösbar.
- Die Geschwindigkeit des Skateboards steht in `stepRide`. Der Hafen nutzt gezielte Absprünge, der Bonus zusätzlich die automatische Probefahrt für die Sternspuren. `bildbreite` in `world.js` dient der Bildauswahl beim Laden und Zeichnen.

## Atlantik

- Auf dem Campingplatz gibt es zwei Zapfis mit getrennten Baumgruppen (`e.gebiet` in `pinien.js`). Jeder braucht zwei Treffer. Nach der Landung bleiben 1,85 Sekunden für den Gegensprung. Die vorderen Pinien bleiben blickdicht. Zwischen den Gruppen führen drei Schaukeln und zwei bewegliche Holzplattformen durch die Bäume. Die erste Fahne steht hinter dem Van von Anne und Martin.
- Der obere Bunkergang führt geradeaus weiter. Zuerst die Dose vor dem Bunker holen. Am Bodenpfeil mit ↓ ins Untergeschoss steigen und unter „Psssst!“ wieder ↓ drücken. Ohne Farbe zeigt die Luke zusätzlich das Spraydosensymbol. `versteck.js` verwaltet den Schacht und die Geheimklappe getrennt.
- Vom Pickup führt ein Sprung nach links zu den Sternen auf der Rettungswache. Am Strand beim Stern vor dem ersten Windzelt springen und rechts halten. Die Sprungflächen der sieben Schirme und fünf Windzelte stehen in `STRANDDACH` in `weg.js`. Das Jetski startet am Ufer mit einer Speicherboje in der ruhigen Bucht. Die Geschwindigkeit steht in `stepRide` in `game.js`. Der Grundwert fürs Surfbrett an der Atlantikküste liegt bei 550, der fürs Jetski bei 835.

## Türkei

- Treppentürme: `rutschenturm` baut, `treppenhaus` steuert (`p.kehr` dreht die gehaltene Richtung um, `treppe.wahl` schickt erst nach der ersten Rutsche nach oben). Wasserspiele: `tduese`, `tpilz`, `teimer`, `triesenente`, `tblume`, verteilt in `spiel`. `sperre(dx, v)` wählt Bild `wand_tur<v>` und Maße `WAND.tur<v>`.
- Alles steht in `tuerkei.js`, das Skript lädt vor `bonus.js`. `bahn({art, P, …})` baut Rutsche, Röhre oder Seil aus Stützpunkten `[x, Höhe]`, `fahren` bewegt die Kinder darauf. `p.bahn` hält die Fahrt, `p.schwebt` und `p.wellenflug` den Flug nach der grünen Welle, `p.nachrutsch` das Ausgleiten im Becken.
- `raum(dx, bild, n)` stellt ein Zimmer im Querschnitt auf (`bg/tur_halle`, `tur_hamam`, `tur_sauna`), `tuer` den Rahmen davor. `Tuerkei.raeume` malt die Rückwände vor allen Gegenständen.
- Rutschentürme: Decks in `TSTG.decks`. `L.tur.gitter` hält die Geländer, damit niemand vor der ersten Rutsche ins Becken läuft. Die gelben Pfeile zeigen den Weg.
- Am großen Turm führt auf Leicht und Mittel unten ein Weg über Badespielzeug vorbei, ab Schwer nur der Aufstieg mit dem Seil.
- `tuerspiel.js` hält die bewegten Hindernisse (`RUTSCHUNTER`, Federn), den Kippeimer und den Stempelpass `Pass`.
- Wal: `b.wal(dx, tx, ty)` setzt das Tier und eine Bahn `art: 'wal'` zurück aufs obere Deck. Er pustet nur, wenn die erste Rutsche des Turms geschafft ist und die zweite fehlt, sonst ist er Hüpftier.
- Entenrennen: Gegner fahren mit derselben Physik, Stärke je Stufe in `RENNEN`.
- Nach der Seilrutsche steht `p.safe` schon am anderen Ufer.
- Bildsätze `tur_b` (Turm, Wal, Eisverkäufer, Krebs) und `tur_c` (Nachtbilder für den Bonus), Hintergrund `tur7` ist die Lagune.
- Plattformen mit `bild` zeichnet `TPLATT`. Im Spiel, in Dateinamen und Bildaufträgen steht kein Hotelname.

## Korsika

- `bauen` in `korsika.js` erzeugt Strecke und Kollisionen. `tritt` zeichnet die hellen begehbaren Kanten. Die Brücke liegt früh im Aufstieg. `k.loch` ist der Mittelpunkt des Kanonenlochs. Der Sprung durch das Felsenfenster löst den Lichtkranz aus.
- `E.rotte` und `E.echse` flüchten bei Annäherung. `E.kiesel` fixiert beim Ausholen sein Ziel, wirft einen Stein (`E.wurfstein`) und geht hinter dem Granit in Deckung.
- `Korsika.rutschen` hält die eine große Rutsche hinter den Flusssteinen. Sie endet als freier Sprung in die Gumpe am Strand.
- Die runden Fluss- und Küstensteine in `rundstein` folgen der begehbaren Kontur. Bei den übrigen gemalten Felsen und der Brücke legt `felsbild` die Oberkante auf die Lauflinie. Nach dem Neupacken der Bildbögen die gemessenen Konturen in `PROFIL` prüfen.
- Der Zugang zum Tauchgang (`E.spalte`) liegt in der ersten Bucht von Santa Giulia, durch die der Weg ohnehin führt. Felsloch im Weg (`k.blau`, Bilder `kzeug0` und `kschacht0` in `p_kor_blau.webp`): Kopfsprung in `hinab` (Bilder `tkm`/`tkp`: 0 bis 3 Sprung, 4 bis 7 Tauchen, Nummer in `p.kopf`), nach dem Tauchgang trägt ein Sprudel hinaus. `tauchen.js` steuert den Flossenschlag, das Gleiten und die Trefferbereiche. Acht Sekunden Luft, 2,5 Sekunden zum Füllen. Muränen schnellen bei Annäherung aus Felslöchern. Ein ungeschützter Treffer kostet ein halbes Herz und bis zu drei Sterne aus dem laufenden Tauchgang.

## Grafik

Gemalte Comicbilder mit dunkelblauer Kontur (#191e3f), weicher Zellschattierung und Licht von links oben. Die Bildbögen sind in `props.js` und `useSets` zugeordnet. Übergänge, Äste und fließendes Wasser werden am tatsächlichen Verlauf der Spielwelt im Canvas gezeichnet. Echte Fotos gehören weder ins Repository noch zu einer Bild-KI.

## Weltkarte, Spielgefühl und Lanzarote

- `reise.js` zeigt die Levelauswahl als Weltkarte (`bg/reise.webp`, Küsten nach Natural Earth). `REISE` enthält Fußpunkt und Breite jedes Ortes, `WEGE` die Reisewege. Ein Tipp fliegt hin, der zweite startet das Level.
- `ruhe()` in `game.js` hält das Bild zu Fuß innerhalb von 36 Punkten still und schaut an tiefen Kanten nach unten. `schwungAb` belohnt den richtigen Absprung von der Schaukel.
- Nachtspinne (`nacht.js`, `tests/nacht.py`): eigene Figur mit Fadenschwung (`p.fs`), Fadenschuss (`p.fd`) und Spürsinn (`G.sinn`, senkt `G.zl`). Matti leuchtet türkis, Piet gelbgrün; Piets Bilder sind umgefärbte Kopien von Mattis. Arme und Beine sind beidseitig violett, sonst flackert der Lauf.
- Dino und Feuerwehrmann (`kostueme.js`, `tests/kostueme.py`): Dino mit `p.bru` (Brüller), `p.swz` (Schwanzschlag), `p.hautweg` (Dickhaut verbraucht). Feuerwehrmann mit `p.wsr` (Strahl), `p.dus`/`p.tank` (Düse); erkaltete Lava sind Plattformen mit `kalt` (Restsekunden). Matti grün/rot, Piet orange/gelb, beide aus denselben Bildern umgefärbt.
- Stampfen ohne Bodenkontakt gibt +2, +4, +6, +8 Sterne (`p.kette`). Der Heldenflug lädt drei Sekunden (`p.fcd`). Ab Schwer gibt es am Ziel 15 oder 30 Prozent Sterne extra (`G.zuschlag`).
- Ab der zweiten Bonusfahrt zählen Bodensterne halb (`G.boden`), Flugbahnen, Ringe und Tricks voll.
- Grummels Finale: Doppelwelle ab Schwer sofort, später von beiden Seiten, vor dem letzten Treffer drei Blitze (nicht auf Leicht).
- `lanzarote.js` enthält Passatwind, Kraterdeckel, Basaltbrücken, den Aufstieg durch die Famara und den Gleitschirmflug als Finale.

### Steilwand und Kanonenloch (studio6)

- `k.steilwand`: Kletterwand vor dem Trou de la Bombe. Vorsprünge sind Plattformen der Art `vorsprung`, das Mufflon (`E.mufflon`) stößt ein Stockwerk hinauf, `E.federast` ist die federnde Pinie, `E.steinschlag` warnt eine Sekunde vor jedem Brocken (nicht auf Leicht). Fallen kostet nur Höhe.
- `k.loch.kante` ist die Absprungkante. Am Boden endet dort der Weg, nur ein Sprung führt hinaus. `vorbau` malt den Felsvorsprung, `gipfel` den Berg samt Fels unter dem Loch. Der Boden rechts der Kante bleibt unsichtbar bestehen. `p.unten` verhindert, dass Hüpfer im Becken als neuer Sturz zählen.
- `Korsika.durchflug` trägt alle Kinder im Bogen durchs Loch, `drueben` setzt sie nach der Blende auf der anderen Seite ab, `stuerzen` steuert den Fall (`k.sturz`). Adler und Pinien federn, der Ring im Becken bringt 10 Sterne.
- Die Tafeln mit den Namen der Regionen sind weg.

## Grummels Angriffe

`feinde.js` steuert den Kampf, `grummel.js` enthält die Angriffe zum Ausweichen: Donnerkugeln (springen oder ducken), Puster (dagegenlaufen oder ducken), Gewitterfeld (ins Licht), Hüpfer (unten durch), drei Wirbel (den Echten treffen, er schwitzt und wirft einen Schatten). Der Wirbelsturm dreht sich mit acht gemalten Ansichten (`gwirb`). Pfeile zeigen auf Leicht und Mittel immer die richtige Antwort, sonst nur beim ersten Mal. `tests/grummel.py` weicht allen Angriffen mit echten Eingaben aus.

## Höhepunkte je Ort
- Kleine Wolken: `WART` in `feinde.js` nennt die Sorten je Level, `wolkenSorten` in `levels.js` wechselt sie ab. Neue Sorte = fünf Bilder (0, 1, 2, 3, z) in `bande.webp` und `GRA`.
- Windringe: `ringeOrdnen` (`levels.js`) nummeriert die zwölf Ringe eines Levels nach x, je drei bilden eine Gruppe. `rueckenwind` (`game.js`) gibt Schub und lädt die Kraft, der dritte Ring einer Gruppe löst den Windrausch aus (`p.rausch`, `p.stark`). `Save.d.ringe[id]` merkt sich je Level zwölf Bits, noch nie geholte Ringe tragen Sterne. Alle 72: `magnetSchenken`. Ringe nie nur für eine Stufe bauen, sonst verschieben sich die Nummern.
- `atlantik.js`: Louis' Trecker mit Wohnwagen (`trecker`, Bilder in `p_atl_trecker.webp`; Bild 1 = springen, 2 = ducken, 3 = Ziel, 4 = Flug, 5 = Unterhose; Hindernisse `quer`, Flugbahn `rampenBahn`), Rettungsstation mit gelber Fahne, Pickup-Fahrt die Düne hinunter, Rettungseinsatz mit dem Jetski, Leuchtturm, Dünenrutsche.
- `himmel.js`: Thailand endet nachts. Die große Laterne am Ufer trägt hinauf, dann geht es von Laterne zu Laterne über die Bucht (`bg/tha4_0.webp`, `fig/p_tha_nacht.webp`).
- `gewitter.js`: Erinnerungssturm auf der Verfolgung in der Gewitterburg. `STURMBILDER` nennt die zusätzlich geladenen Bildbögen anderer Orte. Grummel greift ab dem zweiten Treffer in gemischter Folge an, ab Schwer kommt beim Magnet ein Blitz dazu.

- `ostfriesland.js`: Schafherde, auf der man über die Gräben reitet, Klappbrücke mit Poller, Schleuse mit Floß.
- `duesseldorf.js`: Wäscheleinen in der Altstadt (auf Leicht und Mittel bremst der Flug über der nächsten Leine), Hüpfbälle, Riesenrad der Rheinkirmes, Halfpipes und Schienen-Superlinien.
- `thai.js`: Auf dem Elefanten spritzt ↓ Wasser. Es vertreibt Gegner und öffnet Lotusblüten. Flaches Wasser trägt den Elefanten, gefährlich sind nur trockene Schluchten.
- `gewitter.js`, `andenken`: Im Finale holt jeder Treffer einen Urlaubsort aus dem Dunst zurück. Auf der Flucht geht Grummel alle paar Sekunden die Puste aus, ein Sprung auf ihn gibt 5 Sterne.
- Gleitschirm auf Lanzarote: Dauerndes Halten führt in Wolken, Nichtstun in die Felsnadeln.

## Weiterarbeit mit Claude

Stand `fahrt4`. Der [Spieltest](ABNAHME.md) enthält Messwerte für die Tempomessung, den Feuerstern und die Lotusblüten. In `bonus.js` setzt der Streckenbau die drei Arten von `fahrziel`. Jede Aufgabe lässt sich einmal pro Fahrt gemeinsam erfüllen. Beim Ändern der Strecke die Höhe des Feuersterns von der tatsächlichen Basis des zweiten Geysirs aus messen. Auf einem echten iPad im Querformat prüfen, ob Kinder die Pfeile, den Salto und den Sinkflug ohne Erklärung verstehen. Die bisherigen Versuche liefen in Chromium mit simulierten Eingaben.

### Rollen und Prüfziele

Die Namen bezeichnen frühere Prüfaufträge. Claude kann die Rollen je nach Aufgabe bündeln. Zuerst die betroffenen Spielabschnitte prüfen, dann die Änderung einbauen und unabhängig gegenprüfen.

| Rolle | Auftrag |
|---|---|
| Spielleitung | Prioritäten setzen, widersprüchliche Befunde klären und den Stand vor der Veröffentlichung prüfen. |
| Leveldesign (`astra_leveldesign`, `leveltest`) | Für jede Reise und die Gewitterburg einen eigenen Höhepunkt, einen verständlichen Hauptweg und lohnende Nebenwege prüfen. Bonuszugänge auch ohne Extras testen. |
| Spielmechanik (`astra_mechanik`, `spieltest`) | Fähigkeiten, Gegner, Grummel, Koop und faire Belohnungen prüfen. Erreichbare Sterne mit den Shoppreisen vergleichen. |
| Physik (`physiktest`, `kritik_plattform`) | Sprungweiten, Trägheit, Landungen, Kollisionen und bewegte Plattformen mit beiden Figuren bei mehreren Bildraten prüfen. |
| Spielgefühl (`astra_fluss`, `rhythmus`) | Leerlauf, Wiederholungen, Kameraführung und Wirkung von Tempo, Treffern und Belohnungen beurteilen. |
| Entdecken (`entdecker`, `kritik_bonus`) | Verstecke, Überraschungen und Wiederspielwert prüfen. Beim Rückweg Ausrüstung, Herzen und Sterne vergleichen. |
| Einstieg (`erstspieler`) | Nur den sichtbaren Hinweisen folgen und protokollieren, wo Kinder raten müssen. Auch langsames Spielen und Dauertippen ausprobieren. |
| Grafikleitung (`art_director`, `artneu`) | Konturen, Licht, Perspektive und Größenverhältnisse vergleichen. Aufträge für Landschaft, 2D-Grafik, Animation und Bedienoberfläche ableiten. |
| Umgebung und Animation | Standflächen, Übergänge, Tiefenwirkung und Bewegungsabläufe im Spiel prüfen. Störende Überdeckungen und unpassende Grafiken korrigieren. |
| Abnahme (`abnahme_physik`, `abnahme_grafik`, `abnahme_bedienung`) | Geänderte Stellen unabhängig nachspielen. Touch, Koop, Spielstände, Offline-Update und Geräteleistung prüfen. |

Für jeden Befund Welt, Ort, Figur, Schwierigkeit, Eingabe, sichtbare Folge und Gegenprobe festhalten. Spielspaß, Abwechslung, Überraschung, faire Herausforderung, Logik und Kreativität getrennt beurteilen. Automatisierte Tests können die Machbarkeit belegen. Für Aussagen über den erlebten Spielspaß braucht es zusätzlich Rückmeldungen von Spielern.
