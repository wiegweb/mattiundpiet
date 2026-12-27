# Matti & Piet gegen Captain Grummel

Jump-and-Run im Browser, allein oder zu zweit. Ohne Installation und ohne Build-Schritt: `index.html` über einen Webserver öffnen (z. B. GitHub Pages oder `python3 -m http.server`).

## Als App auf iPad und iPhone, auch offline

In Safari öffnen, Teilen, „Zum Home-Bildschirm“. Danach einmal mit Internet starten und offen lassen, bis in den Einstellungen „Offline spielbar“ steht (etwa 31 MB). Die App hat einen eigenen Spielstand, getrennt von Safari.

`sw.js` legt alle Dateien auf dem Gerät ab, `offline.js` meldet ihn an. **Vor jeder Veröffentlichung `python3 offline.py` ausführen**, das schreibt die Dateiliste mit Prüfsummen in `sw.js`. Ohne diesen Schritt bekommen Geräte mit Offline-Speicher keine neue Fassung.

## Steuerung

| | Allein | Zu zweit: Spieler 1 | Zu zweit: Spieler 2 | Gamepad |
|---|---|---|---|---|
| Laufen | ← → oder A D | A D | ← → | Stick / Steuerkreuz |
| Springen (2× = Salto) | Leertaste, ↑ oder W | W oder Leertaste | ↑ | A |
| Ducken, Rutschen | ↓ oder S | S | ↓ | ↓ |
| Spezialkraft | X, E, Umschalt oder Enter | E, F oder Umschalt links | Enter oder Umschalt rechts | B, X oder RB |
| Pause | Esc oder P | Esc oder P | Esc oder P | Start |

Menüs: Pfeiltasten und Enter, Esc = zurück. Auf Touch-Geräten erscheinen Tasten auf dem Bildschirm.

## Spielmodi

- **Allein:** Der Bruder läuft mit und sammelt Sterne.
- **Gleichzeitig:** Beide spielen zu zweit an einem Gerät.
- **Abwechselnd:** Einer spielt. Sind die Herzen leer, ist der andere dran. Jeder hat sein eigenes Level und macht genau da weiter, wo er zuletzt war, auch mit den Treffern bei Captain Grummel. Wer zuerst im Ziel ist, schafft das Level für beide. Die Hälfte der Sterne des anderen wird mit gutgeschrieben (`wechseln` in `game.js`).

## Kräfte

Zur eigenen Kraft (Matti Turbo-Sprint, Piet Croc-Wurf) kommen höchstens zwei Extras: ein gekauftes, das man unter „Extras“ zum Mitnehmen auswählt, und eins aus den Kisten, das bis zum Ende des Levels bleibt. Beide Plätze stehen im Spiel neben den Herzen: gelb = mitgenommen, blau = gefunden. Die kurze Unverwundbarkeit zählt nicht dazu.

Außerdem gibt es je Person ein Extra für immer, das keinen Platz braucht: „Langer Sprint“ für Matti und „Weitwurf“ für Piet (`WEIT` in `art.js`).

Kostümkräfte (`kraft` in `art.js`):

| Kostüm | Kraft |
|---|---|
| Pirat | Säbeltornado: Spezialkraft zweimal schnell hintereinander (`saebel`), doppelter Schaden bei zähen Gegnern |
| Ritter | ein Herz mehr |
| Superheld | 15 % schneller, springt 15 % höher; Heldenflug: dreimal springen, fliegt im 45-Grad-Winkel bis zur Oberkante des Bildschirms (`heldenflug`) |
| Ninja | 15 % schneller, springt 50 % höher; Gegner und Geschosse sind 15 % langsamer (`ZAEH`, eigene Uhr `G.ft`) |
| Batman | ein Herz mehr, springt 20 % höher; segelt mit dem Umhang, solange Springen gehalten wird |

Kostümkräfte, Gleitschirm, Dreifachsprung und Donnerstampfer gelten nur zu Fuß. Auf Skateboard, Surfbrett, Kamel, Elefant und Drachen sind sie aus (`zuFuss` in `game.js`); Sprint, Croc, Herzen, Schutzblase und Magnet bleiben.

Allein gespielt läuft der Bruder mit und kann nur, was sein eigenes Kostüm kann. Segelt Batman oder fliegt der Superheld, hält er sich an dessen Füßen fest (Bild `haengt`, `bruderHaelt` in `game.js`).

Tempo, Sprunghöhe und Zeitlupe gelten nicht in den Bonuslevels.

Sprint und Tornado enden immer mit einer Vollbremsung vor Wasser und Abgrund (`bremsen` in `game.js`). Wer weiter in die Richtung drückt, bleibt sicher an der Kante stehen; Springen geht jederzeit.

## Schwierigkeit

Einstellbar in den Einstellungen und bei der Figurenwahl. Die Werte stehen in `core.js` unter `GRADE`, die Plätze der Fahnen in `levels.js` unter `FAHNEN`.

| | Leicht | Mittel | Schwer | Superschwer |
|---|---|---|---|---|
| Herzen | 5 | 4 | 3 | 2 |
| Speicherfahnen je Level | 3 | 2 | 2 | 1 |
| Extras in den Kisten | viele | normal | wenige | kaum |
| Superkraft „Unverwundbar“ | 10 s, häufiger | 8 s | 6 s, selten | 5 s, sehr selten |
| Gegner | etwa halb so viele | etwas weniger | etwas mehr | viele |
| Captain Grummel: nötige Treffer | 5 | 5 | 5 | 6 |
| Captain Grummel: Wolken | 2 feste | 2 bewegte | 1 bewegte | 1 bewegte |
| Captain Grummel: Kisten | 3 | 2 | 2 | 1 |
| Punkte | × 1 | × 1,5 | × 2 | × 3 |

Jedes zum ersten Mal geschaffte Level gibt beiden dauerhaft ein halbes Herz dazu (`HPM` in `game.js`). Gegner, Bodenwellen, Blitze, die Lavawalze und Captain Grummel kosten ein ganzes Herz. Hindernisse, Kugeln, Lavabrocken, Kokosnüsse und ein Sturz in ein Loch kosten ein halbes.

Matti und Piet haben je eine eigene Stufe. Spielen beide gleichzeitig, gilt für das gemeinsame Level die leichtere der beiden, Herzen und Kisteninhalt richten sich nach der Person.

Nach dem Ziel läuft das Siegerbild (`sieg.js`) fast ohne Text ab: Kristall, Sterne, Schätze, Zeit, Medaille, halbes Herz. Antippen springt ans Ende.

Punkte: 10 je Stern, 100 je Schatz und 2 je Sekunde unter fünf Minuten. Der Highscore zeigt je Level die besten drei Läufe auf diesem Gerät.

## Kisten, Bunker, Tricks

- Was in einer Kiste steckt, fliegt heraus und muss eingesammelt werden.
- Bunker sind grau, bis jemand ihre Spraydose einsammelt. Zwei große Bunker haben innen zwei Etagen (`GROSS` in `levels.js`).
- Beim Skaten wird jeder zweite Sprung über eine Rampe oder von einer Stange zum Trick, abwechselnd Kickflip und 360. Die Bilderfolgen liegen je Figur und Kostüm in `fig/tricks_*.webp`, ihre Lage steht in `TRICK` in `atlas.js`.
- Preise: `OUTFITS` und `SPEZ` in `art.js`. Wie oft Herzen in Kisten stecken: `kiste` in `core.js` (fehlt ein Herz, etwa 30, 25, 20 und 15 % von leicht bis superschwer). Batman gibt es nur als einen Bildersatz (`fig/matti_batman.webp`) für beide. Piet wird wie immer etwas kleiner gezeichnet.

## Geheime Bonuslevel

In den bisherigen Welten gibt es ein verstecktes Tor (`versteck.js`). Zwei bis vier gewöhnliche Sterne am Eingang (`wink`) sind der einzige Hinweis. Dahinter gibt es keine Gegner und keinen Herzverlust. Die gesammelten Sterne werden direkt gutgeschrieben und zählen nicht für Medaille oder Highscore. Danach geht es am Tor weiter. Ein gefundenes Bonuslevel lässt sich auch von der Levelauswahl starten.

| Welt | Bonuslevel | Das Tor steht |
|---|---|---|
| Ostfriesland | Inselflug: mit dem Drachen von Borkum bis Wangerooge | oben im Leuchtturm |
| Düsseldorf | Skatepark am Rhein: Halfpipes, Loopings, Downhill | auf den Wolken über den Balkonen |
| Atlantikküste | Dune du Pilat: Sandboarden | im Keller des Bunkers |
| Korsika | Tauchen | in der gefluteten Spalte bei den Luftblasen, ↓ drücken |
| Lanzarote | Lavasurfen den Vulkan hinunter | unten im Krater |
| Thailand | Dschungelrutsche: vom Wasserfall bis ans Meer | in der Höhle hinter dem Wasserfall |
| Gewitterburg | Regenbogenbahn | in der Riesenwolke |

Auf Korsika weisen Blasen auf den Einstieg hin. Mit ↑ oder der Sprungtaste holst du oben Luft, mit ↓ tauchst du ab. Links und rechts lassen sich mit beiden Richtungen kombinieren. Die Luft hält acht Sekunden und ist nach 2,5 Sekunden an der Oberfläche wieder voll. Bei leerer Anzeige kostet jede weitere Sekunde ein halbes Herz. Im großen Tunnel gibt es eine helle Luftkammer. Beim Tauchen gelten eigene Herzen. Die Sterne gibt es bei Erfolg. Nach dem Tauchgang geht es mit den bisherigen Herzen rechts der Spalte weiter. Wer direkt von der Karte startet, landet wieder auf der Karte.

Die Strecken stehen in `bonus.js` unter `BONUS`, die Verstecke in `versteck.js`, die Wolken in Düsseldorf in `levels.js` (`himmel`).

## Regeln fürs Bauen von Leveln

- **Springen und Reiten:** `weiter(g)` in `levels.js` setzt nach einer Lücke genug Boden, damit man wieder Anlauf hat. Sternbögen beim Reiten und im Bonuslevel folgen der echten Flugbahn (`sterneOrdnen`, `flugsterne`), nicht der gezeichneten Kurve.
- **Fahnen:** Rund 360 Einheiten um eine Fahne stehen keine Gegner. Auf dem Meer steht die Fahne auf einer Boje.
- **Infokarten:** `tipp(dx, 'name')` zeigt eine Karte kurz vor der ersten passenden Stelle, nie gleich am Start. `'kraft'` zeigt die eigene Kraft des Bruders, der gerade spielt.
- **Häuser am Hang:** `gasse: 1` setzt ein Haus auf einen Sockel, damit es nicht in der Straße versinkt.
- **Spielstand löschen** und **alle Level öffnen** gehen nur mit der Rechenaufgabe für Eltern (`UI.code`).

## Veröffentlichen

Nach jeder Änderung die Versionsnummer hinter `?v=` in `index.html` überall gleich erhöhen. Sonst mischen Browser bis zu zehn Minuten lang alte und neue Dateien.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Bildschirme und Aussehen |
| `core.js` | Schwierigkeit, Spielstand (nur auf dem Gerät), Eingabe, Klang |
| `levels.js` | Gemeinsamer Levelbau und Reihenfolge |
| `world.js`, `art.js` | Hintergründe, Boden, Figuren zeichnen |
| `game.js` | Physik, Kamera, Ablauf |
| `wesen.js` | Die zähen Wolkenwesen Rumpel, Hopsi und Kuller (Ruhezeit, Treffer und Anzahl in `GRADE`) |
| `feinde.js`, `mehr.js`, `strand.js` | Gegner, Endgegner, Hindernisse, Strand |
| `thai.js` | Thailand: Elefanten mit Bambustreppe, Äffchen, Palmen, Kokosnüsse, Schaukeln |
| `weg.js` | Aufzüge, Schwingseile, Klippen, Doppelschaukel, Holzsteg, Jetski, Chichi-Verkäufer |
| `korsika.js` | Korsika, Gebirge, Fluss und Küste |
| `tauchen.js` | Tauchbonus, Steuerung, Luft und Grafik |
| `bonus.js` | Bonuslevel: Strecken, Tor, Loopings, Turbo |
| `ui.js` | Menüs, Anzeigen, Touch-Tasten |
| `karten.js` | Infokarten mit Bild aus `karten/` |
| `sieg.js`, `rekord.js` | Ergebnis nach dem Level, Highscores |
| `offline.js`, `offline.py`, `sw.js` | Offline-Vorrat; `offline.py` vor jedem Veröffentlichen laufen lassen |
| `atlas.js`, `props.js` | Lage der Figuren und Dinge in den Bildern aus `fig/` |

Die Bögen `fig/p_*.webp` sind nach Ort sortiert, damit immer nur das Nötige im Speicher liegt: `a` immer, `m` nur Menüs, `s` alle Level, dazu je Level ein eigener (`ost`, `ost_2`, `kor` …). `useSets` in `ui.js` lädt sie. Neue Bilder gehören in den Bogen des Levels, in dem sie vorkommen.
