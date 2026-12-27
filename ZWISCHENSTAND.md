# Übergabe · Matti & Piet, Zweig `korsika`

Der Zweig `korsika` enthält den großen Umbau vom 27.12. Live ist weiterhin `main`. Zusammengeführt wird erst nach Freigabe durch den Besitzer.

## Start und Prüfung

Im Projektordner `python3 -m http.server 8123` starten und http://localhost:8123/ öffnen. In der Konsole lädt `UI.load('kor')` ein Level, `UI.load('kor',1)` das Bonuslevel dazu (ost, dus, atl, kor, lan, tha, boss). Nach jeder Änderung die Kennung hinter `?v=` in index.html überall erhöhen und zuletzt `python3 offline.py` ausführen. `python3 -B tests/korsika.py` prüft Freischaltung, Levelstarts, Eingaben, Luft, Haupt- und Tauchstrecke.

## Stand

- **Alle Level** sind länger und haben eine hohe Stelle mit Aufzug, Schwingseil, Schaukel oder Klippe (`weg.js`). `b.neu(...)` in `levels.js` fügt Abschnitte ein und verschiebt die festen Fahnen mit.
- **Kristall** steht auf einer bewachten Empore. Turbo-Sprint und Croc-Wurf laden drei Sekunden (`KRAFTZEIT`). Für 2800 Sterne gibt es einen zweiten Platz für Extras (`Save.d.slot2`, `spez2`). Bonuslevel starten nur noch über ihr Versteck im Level.
- **Atlantik**: Düne mit Holzsteg, Rettungswache, Strand mit Chichi-Verkäufer, zweiter Wasserteil mit Jetski (`jet: 1` an der Zone). Es gibt keine rollenden Wellen: Die Dünung des Wassers (`sea(Länge, Höhe)`) ist selbst die Welle, mit Schaumkronen ab Höhe 55.
- **Korsika** ist gemalt. Panoramen `bg/kor1` bis `kor4`, Kulissenwald `kor2_1`, Bodentexturen `t_granit`, `t_grau`, `t_kalk`, `t_ksand`, `t_kfels`, Bögen `fig/p_kor*.webp`. `korsika.js` malt jedes Bodenstück einmal und behält es als Bild (`malen`). Die Bepflanzung entsteht aus den Listen `GRUEN` je Landschaft. Kollision und Strecke kommen unverändert aus `bauen`.
- Einzelne Felsen und die Brücke sind gemalte Bilder: `felsbild` verschiebt sie spaltenweise, bis die Oberkante auf der Lauflinie liegt. `PROFIL` enthält die gemessenen Oberkanten und muss nach jedem Neupacken der Bögen neu gemessen werden. Das Meer liegt überall auf Höhe `NN`.
- Jeder Ort hat seine Felsform (`form`): Palombaggia flache Kuppeln, Aufstieg rotbraunes Massiv, Bavella Türme, Solenzara runde Flusssteine, Porto-Vecchio Schiefer, Bonifacio Kalk, Santa Giulia Riesenblöcke. Große Wahrzeichen stehen in `pflanzen` (`nah`). Panoramen `kor5` (Bucht) und `kor6` (Bonifacio). Das Bonusportal `E.spalte` öffnet sich mit ↓ im Becken von Santa Giulia. In der Tauchgrotte malt `decke` den Fels rund um die Luftkammer.
- **Tauchen**: 20 Bilder je Bruder (`tm0`–`tm19`, `tp0`–`tp19`), Zuordnung über `haltung`, Bezugspunkt ist die Kopfmitte. Acht Sekunden Luft, 2,5 Sekunden zum Füllen. Muränen (`art: 'mur'`) schnappen im festen Takt.

## Stil

Gemalte Comicbilder mit dicker dunkelblauer Kontur (#191e3f), weicher Zellschattierung und Licht von links oben. Keine Fotos, kein 3D, keine Pixelgrafik. Neue Dinge kommen als Bild in den Bogen ihres Levels (`props.js`, `useSets`), nicht als gezeichneter Code. Echte Fotos gehören weder ins Repository noch zu einer Bild-KI.
