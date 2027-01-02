# Matti & Piet gegen Captain Grummel

Jump-and-Run im Browser, allein oder zu zweit. Ohne Installation und ohne Build-Schritt: `index.html` über einen Webserver öffnen (z. B. GitHub Pages oder `python3 -m http.server`).

Das Spiel ist fürs iPad im Querformat ausgelegt. Der Drehhinweis lässt sich oben rechts mit × schließen und verschwindet nach fünf Sekunden von selbst. [Die Abnahme](ABNAHME.md) hält die getesteten Spielwege und die Verteilung der Sterne fest.

## Als App auf iPad und iPhone, auch offline

In Safari öffnen, Teilen, „Zum Home-Bildschirm“. Danach einmal mit Internet starten und offen lassen, bis in den Einstellungen „Offline spielbar“ steht (rund 43 MB). Die App hat einen eigenen Spielstand, getrennt von Safari.

`sw.js` legt alle Dateien auf dem Gerät ab, `offline.js` meldet ihn an. **Vor jeder Veröffentlichung `python3 offline.py` ausführen**, das schreibt die Dateiliste mit Prüfsummen in `sw.js`. Ohne diesen Schritt bekommen Geräte mit Offline-Speicher keine neue Fassung.

## Steuerung

| | Allein | Zu zweit: Spieler 1 | Zu zweit: Spieler 2 | Gamepad |
|---|---|---|---|---|
| Laufen | ← → oder A D | A D | ← → | Stick / Steuerkreuz |
| Springen (2× = Salto) | Leertaste, ↑ oder W | W oder Leertaste | ↑ | A |
| Ducken, Rutschen | ↓ oder S | S | ↓ | ↓ |
| Sprint oder Croc (blaue Taste) | X, E, Umschalt oder Enter | E, F oder Umschalt links | Enter oder Umschalt rechts | B, X oder RB |
| Power-Taste (lila): Kostümkraft | C, Q, V oder R | Q oder R | #, + oder Ä | Y oder LB |
| Pause | Esc oder P | Esc oder P | Esc oder P | Start |

Menüs: Pfeiltasten und Enter, Esc = zurück. Auf Touch-Geräten erscheinen Tasten auf dem Bildschirm.

## Spielmodi

- **Allein:** Der Bruder läuft mit und sammelt Sterne.
- **Gleichzeitig:** Beide spielen zu zweit an einem Gerät.
- **Abwechselnd:** Einer spielt. Sind die Herzen leer, ist der andere dran. Jeder hat sein eigenes Level und macht genau da weiter, wo er zuletzt war, auch mit den Treffern bei Captain Grummel. Wer zuerst im Ziel ist, schafft das Level für beide. Die Hälfte der Sterne des anderen wird mit gutgeschrieben (`wechseln` in `game.js`).

## Kräfte

Matti hat seinen Turbo-Sprint, Piet seinen Croc-Wurf. Beide können ein gekauftes Extra mitnehmen. „Zweites Extra“ am Ende der Liste schaltet für 1.200 Sterne einen weiteren Platz frei. Ein Fund aus einer Kiste bleibt zusätzlich bis zum Levelende dabei. Gelbe Plätze neben den Herzen zeigen die mitgebrachten Extras, der blaue Platz zeigt den Fund. Kurze Unverwundbarkeit braucht keinen Platz.

Der Gleitschirm kostet 150 Sterne, der Dreifachsprung 200, der Donnerstampfer 250, der Magnet 300 und die Schutzblase 400. Ein Ring ist drei Sterne wert. Im Inselflug bringen die vielen dicht aufeinanderfolgenden Ringe jeweils zwei. Tauchsterne zählen doppelt.

Außerdem gibt es je Person ein Extra für immer, das keinen Platz braucht: „Langer Sprint“ für Matti und „Weitwurf“ für Piet (`WEIT` in `art.js`).

Alle Kostümkräfte, die man auslöst, liegen auf der lila **Power-Taste**. Die Touch-Tasten rechts bilden eine Raute (`raute` in `UI.keys`): oben groß Springen, unten klein Ducken, rechts Sprint oder Croc, links die Power-Taste. Sie hat eine eigene Ladung (`p.kcd`, drei Sekunden) und stört weder Sprint und Croc noch das Springen. Ein Druck löst aus, was gerade passt: am Boden den Angriff, in der Luft die Luftkraft. Hat das Kostüm in der Luft nichts zu bieten, hilft sie dem mitgebrachten Donnerstampfer oder Gleitschirm; deren gewohnte Auslöser (▼ im Sprung, Springen halten) bleiben. Die Taste zeigt das Bild der Kraft und einen Ladekreis. Sie ist grau ohne Kraft, auf Brett und Tier, in der Blase und im Bonus. Sie pulsiert, wenn die Kraft gerade richtig hilft, bis man sie im Level dreimal benutzt hat (`Kraft` in `kostueme.js`, `UI.kraftZeigen`). Ohne Touch steht ihr Zeichen neben den Herzen.

Kostümkräfte (`kraft` in `art.js`):

| Kostüm | Kraft |
|---|---|
| Pirat | Säbeltornado: Power-Taste (`saebel`), doppelter Schaden bei zähen Gegnern |
| Ritter | ein Herz mehr |
| Superheld | 15 % schneller, springt 15 % höher; Heldenflug: Power-Taste am Boden oder in der Luft, fliegt im 45-Grad-Winkel bis zur Oberkante des Bildschirms (`heldenflug`) |
| Ninja | 15 % schneller, springt 50 % höher; Gegner und Geschosse sind 15 % langsamer (`ZAEH`, eigene Uhr `G.ft`) |
| Batman | ein Herz mehr, springt 20 % höher; segelt mit dem Umhang, solange die Power-Taste gehalten wird; am Boden springt er dafür ab |
| Feuerwehrmann | 400 Sterne (`kostueme.js`). Wasserstrahl: Power-Taste am Boden, spült Gegner weg, löscht Feuer und lässt Lava für sechs Sekunden zu Stein werden. Wasserdüse: Power-Taste in der Luft halten, trägt je Sprung gut eine Sekunde |
| Dino | 800 Sterne (`kostueme.js`). Brüller: Power-Taste, trifft alles im Umkreis von 430 Einheiten. Schwanzschlag: ▼ am Boden, trifft beide Seiten. Dickhaut: Der erste Treffer prallt ab, an jeder Fahne wieder voll |
| Nachtspinne | eigene Heldenfigur, 1.200 Sterne (`nacht.js`). Fadenschwung: Power-Taste im Sprung (Tipp: bis zur Mitte, halten: bis ganz nach vorn), höchstens zweimal je Sprung. Der Faden hängt oberhalb des Bildrands. Aus großer Höhe folgt eine Heldenlandung. Fadenschuss: Power-Taste am Boden, trifft den nächsten Gegner bis 620 Einheiten, sonst holt der Faden bis zu fünf Sterne. Spürsinn: warnt vor nahen Gegnern und bremst sie gut eine Sekunde, lädt fünf Sekunden |

Jedes Kostüm hat zwei Farbfassungen: Matti trägt beim Piraten, Ritter und Ninja Rot, Piet Grün, Blau und Hellblau; beim Superhelden sind Hemd und Hose getauscht. Batman teilt sich einen Bildbogen, das Spiel legt M oder P auf die Brust (`BRUST` in `art.js`, je Bild Mitte, halbe Breite und Neigung).

Im ersten Level mit einem neuen Kostüm erklärt eine Infokarte jede auslösbare Kraft (`kraftBild` und `UI.kraftKarte` in `karten.js`), danach steht alles im Pausenmenü. Neue Kräfte in `KRAFT` und `AUSLOESER` (`ui.js`), `Kraft.ANGRIFF` oder `Kraft.LUFT` und `KARTEN` eintragen.

Kostümkräfte, Gleitschirm, Dreifachsprung und Donnerstampfer gelten nur zu Fuß. Auf Skateboard, Surfbrett, Kamel, Elefant und Drachen sind sie aus (`zuFuss` in `game.js`); Sprint, Croc, Herzen, Schutzblase und Magnet bleiben.

Allein gespielt läuft der Bruder mit und kann nur, was sein eigenes Kostüm kann. Segelt Batman oder fliegt der Superheld, hält er sich an dessen Füßen fest (Bild `haengt`, `bruderHaelt` in `game.js`).

Tempo, Sprunghöhe und Zeitlupe gelten nicht in den Bonuslevels.

Sprint und Tornado enden immer mit einer Vollbremsung vor Wasser und Abgrund (`bremsen` in `game.js`). Wer weiter in die Richtung drückt, bleibt sicher an der Kante stehen; Springen geht jederzeit.

## Schwierigkeit

Einstellbar in den Einstellungen und bei der Figurenwahl. Die Werte stehen in `core.js` unter `GRADE`, die Speicherpunkte in `levels.js` und für Korsika in `korsika.js`.

| | Leicht | Mittel | Schwer | Superschwer |
|---|---|---|---|---|
| Herzen | 5 | 4 | 3 | 2 |
| Speicherfahnen in Ostfriesland, Düsseldorf und auf Lanzarote | 3 | 2 | 2 | 1 |
| Speicherfahnen in Thailand | 4 | 4 | 4 | 1 |
| Speicherfahnen in der Gewitterburg | 4 | 3 | 3 | 1 |
| Speicherfahnen an der Atlantikküste | 6 | 5 | 4 | 3 |
| Speicherfahnen auf Korsika | 5 | 5 | 4 | 3 |
| Speicherfahnen in der Türkei | 11 | 11 | 11 | 5 |
| Extras in den Kisten | viele | normal | wenige | kaum |
| Superkraft „Unverwundbar“ | 10 s, häufiger | 8 s | 6 s, selten | 5 s, sehr selten |
| Gegner | etwa halb so viele | etwas weniger | etwas mehr | viele |
| Grummel im ersten Kampf, Treffer bis zur Flucht | 4 | 4 | 4 | 5 |
| Grummel im Finale, nötige Sternkonter | 5 | 5 | 5 | 6 |
| Wolken im ersten Kampf | 2 feste | 2 bewegte | 1 bewegte | 1 bewegte |
| Kisten bis zur Flucht | 2 | 1 | 1 | 1 |
| Punkte | × 1 | × 1,5 | × 2 | × 3 |

Die Zahlen enthalten die festen Speicherpunkte hinter dem Van von Anne und Martin und an der Boje während der Jetski-Fahrt.

Jedes zum ersten Mal geschaffte Level gibt beiden dauerhaft ein halbes Herz dazu (`HPM` in `game.js`). Gegner, Bodenwellen, Blitze, die Lavawalze und Captain Grummel kosten ein ganzes Herz. Hindernisse, Kugeln, Lavabrocken, Kokosnüsse und ein Sturz in ein Loch kosten ein halbes.

Matti und Piet haben je eine eigene Stufe. Spielen beide gleichzeitig, gilt für das gemeinsame Level die leichtere der beiden, Herzen und Kisteninhalt richten sich nach der Person.

Grummel flieht mit seinem letzten Herz. Folgt ihm über die Wolken bis in die zweite Arena. Dort hat er wieder alle Herzen. Springt über die Bodenwellen und landet auf dem großen goldenen Stern, um ihn zurückzuschicken. Wenn ihr eine Fahne neu ansteuert, behält Grummel die verbleibenden Herzen des laufenden Kampfs.

Jede der sieben Reisen hat einen eigenen Sonnenkristall. Beim Sieg in der Gewitterburg leuchten alle sieben um den Pokal.

Nach dem Ziel läuft das Siegerbild (`sieg.js`) fast ohne Text ab: Kristall, Sterne, Schätze, Zeit, Medaille, halbes Herz. Antippen springt ans Ende.

Ein Stern gibt 10 Punkte, ein Schatz 100 und jede gesparte Sekunde unter fünf Minuten 2. Der Schwierigkeitsgrad bestimmt den Multiplikator. Der Highscore zeigt je Level die besten drei Läufe auf diesem Gerät.

## Kisten, Bunker, Tricks

- Was in einer Kiste steckt, fliegt heraus und muss eingesammelt werden.
- Vor jedem Bunker steht draußen eine Spraydose. Sie färbt das Graffiti und gibt beim Geheimbunker die Luke frei. Zwei große Bunker haben innen zwei Etagen (`GROSS` in `levels.js`).
- Beim Skaten wird jeder zweite Sprung über eine Rampe oder von einer Stange zum Trick, im Skatepark jeder. Acht wechseln sich ab: Kickflip, Heelflip, 360, Nosegrab, Method, Airwalk, Christ Air und Backflip. Auf Stangen gibt es fünf Grinds, nach der Landung rollt die Figur kurz im Manual. Wer in einem Level alle Tricks landet, bekommt 10 Sterne extra. Die Bilder liegen je Figur und Kostüm in `fig/tricks_*.webp`, `fig/grind_*.webp` und `fig/luft_*.webp`, ihre Lage steht in `TRICK`, `GRIND` und `LUFT` in `atlas.js`.
- Alle Requisiten haben eine Kontur von etwa 2 bis 3 Einheiten. Formen, die in vielen Größen vorkommen (`NACKT` in `art.js`), sind ohne Kontur gespeichert und bekommen sie erst in ihrer Zielgröße.
- Preise: `OUTFITS` und `SPEZ` in `art.js`. Wie oft Herzen in Kisten stecken: `kiste` in `core.js` (fehlt ein Herz, etwa 30, 25, 20 und 15 % von leicht bis superschwer). Batman gibt es nur als einen Bildersatz (`fig/matti_batman.webp`) für beide. Piet wird wie immer etwas kleiner gezeichnet.

## Wege zum Ausprobieren

- Beim Drachenflug zum Steigen halten und zum Sinken loslassen. Über dem Watt zeigt der erste Sternbogen den Weg zu drei Ringen. Wer weiter oben bleibt, kann zur Teetasse abbiegen.
- Auf Korsika liegt über den großen Granitblöcken am Ende ein zweiter Weg mit einem Ring.
- Bei der Dune du Pilat, beim Lavasurfen und auf der Dschungelrutsche am Pfeil springen. Beim Doppelpfeil in der Luft ein zweites Mal drücken. Wer alle drei markierten Ringe schafft, bekommt zehn zusätzliche Sterne. Zu zweit zählt die gemeinsame Serie.

### Drei freiwillige Aufgaben

- **Atlantik** · Auf der steilen Düne ↓ halten und mit mindestens 210 km/h am Messschild vorbeifahren. Das bringt sechs Sterne.
- **Lanzarote** · Bei den drei Geysiren auf den zweiten warten. Sobald er euch hochschleudert, in der Luft noch einmal springen. Der Feuerstern bringt zwölf Sterne.
- **Thailand** · Auf dem Wasser neben den rosa Lotusblüten ↓ halten. Jede geöffnete Blüte bringt zwei Sterne.

## Geheime Bonuslevel

Jede der acht Welten hat einen verborgenen Abzweig. Kleine Sternspuren, Graffiti oder Luftblasen geben Hinweise. Die Bonussterne gehen direkt aufs Konto, getrennt von Medaille und Highscore der Hauptstrecke. Nach dem Ausflug geht es am Zugang weiter.

| Welt | Bonuslevel | Das Tor steht |
|---|---|---|
| Ostfriesland | Inselflug: mit dem Drachen von Borkum bis Wangerooge | oben im Leuchtturm, nachdem ihr auf die fünf nummerierten Laternen der Reihe nach gesprungen seid |
| Düsseldorf | Skatepark am Rhein: Halfpipes, Loopings, Downhill | hinter dem Rücksprung von der fahrenden Wolke über den Balkonen |
| Atlantikküste | Dune du Pilat: Sandboarden | draußen die Dose einsammeln, im Bunker mit ↓ ins Untergeschoss und unter „Psssst!“ wieder ↓ drücken |
| Korsika | Tauchen | am Strand von Santa Giulia liegt im flachen Wasser ein Felsloch, davor am Strand das Tauchzeug: drüberspringen oder hineinhüpfen |
| Türkei | Fliegender Teppich | vom Turmdach nach links über drei Wolken, auf der letzten liegt der Teppich |
| Lanzarote | Lavasurfen den Vulkan hinunter | am linken Sims der Magmakammer |
| Thailand | Dschungelrutsche: vom Wasserfall bis ans Meer | in der Höhle hinter dem Wasserfall, sobald ihr beide Glühwürmchen berührt habt |
| Gewitterburg | Regenbogenbahn | in der Riesenwolke |

Mit ↑ oder der Sprungtaste holst du oben Luft, mit ↓ tauchst du ab. Links und rechts lassen sich mit beiden Richtungen kombinieren. Die Luft hält zwölf Sekunden und ist nach 2,5 Sekunden an der Oberfläche wieder voll. Bei leerer Anzeige kostet jede weitere Sekunde ein halbes Herz. Im großen Tunnel gibt es eine helle Luftkammer. Beim Tauchen gelten eigene Herzen. Die Sterne gibt es bei Erfolg. Nach dem Tauchgang geht es mit den bisherigen Herzen an derselben Stelle weiter. Ein Treffer kostet bis zu drei Tauchsterne. Beim Loslassen gleitet die Figur aus, durch Gegensteuern bremst sie schneller.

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
| `tuerkei.js` | Türkei: Turm, Buffet, Hamam, Sauna, Rutschenpark, Lagune und Lichterfest |
| `tuerspiel.js` | Türkei: bewegte Hindernisse (Federn, Stoff, Konzertflügel), Kippeimer und Stempelpass der Rutschen |
| `tauchen.js` | Tauchbonus, Steuerung, Luft und Grafik |
| `bonus.js` | Bonuslevel: Strecken, Tor, Loopings, Turbo |
| `ui.js` | Menüs, Anzeigen, Touch-Tasten |
| `karten.js` | Infokarten mit Bild aus `karten/` |
| `sieg.js`, `rekord.js` | Ergebnis nach dem Level, Highscores |
| `offline.js`, `offline.py`, `sw.js` | Offline-Vorrat; `offline.py` vor jedem Veröffentlichen laufen lassen |
| `atlas.js`, `props.js` | Lage der Figuren und Dinge in den Bildern aus `fig/` |

Die Bögen `fig/p_*.webp` sind nach Ort sortiert, damit immer nur das Nötige im Speicher liegt: `a` immer, `m` nur Menüs, `s` alle Level, dazu je Level ein eigener (`ost`, `ost_2`, `kor` …). `useSets` in `ui.js` lädt sie. Neue Bilder gehören in den Bogen des Levels, in dem sie vorkommen.
