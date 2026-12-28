# Übergabe · Matti & Piet

GitHub Pages veröffentlicht [das Spiel](https://wiegweb.github.io/mattiundpiet/) aus `main`.

## Start und Prüfung

Im Projektordner `python3 -m http.server 8123` starten und http://localhost:8123/ öffnen. Die Konsole lädt mit `UI.load('kor')` die Hauptstrecke und mit `UI.load('kor',1)` den Bonus. Die Level heißen `ost`, `dus`, `atl`, `kor`, `lan`, `tha` und `boss`.

- `python3 -B tests/atlantik.py` prüft unter anderem die Extras, die Sichtbarkeit der Stege, Zapfi, den Sprung vom Pickup zur Wache, beide Bunkerwege, die Stranddächer und die Jetski-Fahrt.
- `python3 -B tests/korsika.py` prüft Freischaltung, Eingaben, Rutschen, Wasserlinie, Kiesel, Hauptstrecke, Luftvorrat, Treffer und Rückkehr aus dem Tauchbonus. Beide Tests verwenden Python mit Playwright und Chromium.
- Vor der Veröffentlichung die Kennung hinter `?v=` in `index.html` überall erhöhen (aktuell `ufer1`) und danach mit `python3 offline.py` die Dateiliste in `sw.js` erneuern.

## Gemeinsame Spielwelt

- `ufer.js` zeichnet die Übergänge zwischen Bodenarten, die Felswände an Schluchten und die auslaufenden Ufer. Die Sprungkante bleibt an der Kollisionsgrenze. `world.js` mischt überlappende Texturen beim Vorberechnen der Bodenstücke. `game.js` zeichnet die Ränder an den Lücken. Die gemalten Granitstücke auf Korsika haben zusätzliche Übergänge in `korsika.js`.
- Hohe Wege und Schaukeln stehen in `weg.js`. Die Methode `b.neu(...)` in `levels.js` fügt Abschnitte ein und verschiebt die festen Fahnen mit. Die Sichtprüfung der Kristallempore berücksichtigt ihre volle Breite.
- Turbo-Sprint und Croc-Wurf laden drei Sekunden (`KRAFTZEIT`). „Zweites Extra“ steht für 2.500 Sterne am Ende der Extras (`Save.d.slot2`, `spez2`). Bonuslevel erreicht man im Spiel über ihr Versteck.

## Atlantik

- Auf dem Campingplatz gibt es zwei Zapfis mit getrennten Baumgruppen (`e.gebiet` in `pinien.js`). Jeder braucht zwei Treffer. Nach der Landung bleiben 1,85 Sekunden für den Gegensprung. Die vorderen Pinien bleiben blickdicht. Zwischen den Gruppen führen drei Schaukeln und zwei bewegliche Holzplattformen durch die Bäume. Die erste Fahne steht hinter dem Van von Anne und Martin.
- Der obere Bunkergang führt geradeaus weiter. Am Bodenpfeil mit ↓ ins Untergeschoss steigen, links die Spraydose holen und unter „Psssst!“ wieder ↓ drücken. `versteck.js` verwaltet den Schacht und die Geheimklappe getrennt.
- Vom Pickup führt ein Sprung nach links zu den Sternen auf der Rettungswache. Am Strand beim Stern vor dem ersten Windzelt springen und rechts halten. Die Sprungflächen der sieben Schirme und fünf Windzelte stehen in `STRANDDACH` in `weg.js`. Das Jetski startet am Ufer mit einer Speicherboje in der ruhigen Bucht. Die Geschwindigkeit steht in `stepRide` in `game.js`.

## Korsika

- `bauen` in `korsika.js` erzeugt Strecke und Kollisionen. `tritt` zeichnet die hellen begehbaren Kanten. Die Brücke liegt früh im Aufstieg. `k.loch` ist der Mittelpunkt des Kanonenlochs. Der Sprung durch das Felsenfenster löst den Lichtkranz aus.
- `E.rotte` und `E.echse` flüchten bei Annäherung. `E.kiesel` fixiert beim Ausholen sein Ziel, wirft einen Stein (`E.wurfstein`) und geht hinter dem Granit in Deckung.
- `Korsika.rutschen` verbindet zwölf Abfahrten in neun Abschnitten über die Beckenkanten hinweg. Drei Wasserfälle bleiben freie Sprünge ins tiefe Becken. An vier Rinnenenden trägt der Schwung bis zum ersten Flussstein. Die Wasserhöhe für Stürze steht in `g.see`. `imWasser` unterdrückt Sand und Schatten im Wasser.
- Die runden Fluss- und Küstensteine in `rundstein` folgen der begehbaren Kontur. Bei den übrigen gemalten Felsen und der Brücke legt `felsbild` die Oberkante auf die Lauflinie. Nach dem Neupacken der Bildbögen die gemessenen Konturen in `PROFIL` prüfen.
- Der Zugang zur Tauchgrotte öffnet sich mit ↓ im Becken von Santa Giulia. `tauchen.js` steuert den Flossenschlag, das Gleiten und die Trefferbereiche. Acht Sekunden Luft, 2,5 Sekunden zum Füllen. Muränen schnellen bei Annäherung aus Felslöchern. Ein ungeschützter Treffer kostet ein halbes Herz und bis zu drei Sterne aus dem laufenden Tauchgang.

## Grafik

Gemalte Comicbilder mit dunkelblauer Kontur (#191e3f), weicher Zellschattierung und Licht von links oben. Die Bildbögen sind in `props.js` und `useSets` zugeordnet. Übergänge, Äste und fließendes Wasser werden am tatsächlichen Verlauf der Spielwelt im Canvas gezeichnet. Echte Fotos gehören weder ins Repository noch zu einer Bild-KI.
