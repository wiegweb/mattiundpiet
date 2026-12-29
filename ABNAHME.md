# Matti & Piet · Abnahme der Fassung `abenteuer2`

Vergleich mit [84c6f63](https://github.com/wiegweb/mattiundpiet/commit/84c6f631ff9c99ef6b3603dc3f9d5a20e3992969). Die erste Prüfrunde übersah unter anderem die fehlenden Wolkenbilder und die fehlenden Gegnerkarten. Im zweiten Durchgang fanden die Prüfer zusätzlich ein zu breites Bambusfloß in Thailand und verspätete Hinweise im Koop. Die neuen Tests kontrollieren deshalb auch die gezeichneten Pixel und lassen den zweiten Bruder vorauslaufen.

## Wo lohnt sich ein Probespiel?

| Stelle | Erwartetes Verhalten |
|---|---|
| Gewitterburg | Im ersten Kampf auf Grummel springen, sobald ihm schwindelig ist. Mit einem Herz flieht er über die Wolken. Im Finale hat er wieder volle Herzen. Bodenwellen überspringen, dann auf den großen Stern springen. Zwei gleichzeitige Treffer kosten ihn ein Herz. |
| Düsseldorf | Die drei zuvor unsichtbaren Wolken tragen bis zum Rand. Das Skateboard fährt 30 % schneller. Im Medienhafen kurz vor dem Ende beider Fähren springen. |
| Korsika, Wahlwege | Im Wald unten durchlaufen oder über die Stege zum Ring springen. Über Kiesel liegt eine Kiste. Am Meer führt der obere Weg zum Ring über der Sandbank. Die zwölf Eidechsen flüchten ohne Stein. |
| Verstecke | Im Leuchtturm den unteren und den bewegten Tritt aktivieren. In der Höhle hinter dem Wasserfall beide Glühwürmchen berühren. Die Hauptwege bleiben offen. |
| Thailand | Alle neun Affen rennen bei Annäherung los und verschwinden in einer Palme. Die Bambusplattformen enden an der sichtbaren Kante. |
| Infokarten | Das Intro zeigt die sechs Gegner. Vor Hopsi, Zapfi und Kiesel erscheint je eine Karte, auch wenn der zweite Bruder vorausläuft. Nach dem Lesen bleibt sie gespeichert. |
| Schaukeln | Teller und Bretter sind einschließlich ihrer Standfläche um 30 % verbreitert. |
| Erster Aufruf | Die Illustration zeigt die Drehung ins Querformat. Das × oben rechts schließt sie sofort. Ohne Eingabe verschwindet sie nach fünf Sekunden. |
| Atlantik, Campingplatz | Auf der oberen Route zwischen den Pinien schwingen. Seil und Sitz bleiben beim Richtungswechsel verbunden. Jeder der beiden Zapfis zielt auf die voraussichtliche Landestelle. Nach der Markierung kann man ausweichen und beim Taumeln kontern. |
| Atlantik, Geheimbunker | Ohne Farbe geht es oben weiter. Unten zeigt der Hinweis die fehlende Spraydose. Die Dose vor dem Bunker holen und am Pfeil sowie bei „Psssst!“ jeweils ↓ drücken. |
| Atlantik, Strand | Vom dunkelgrünen Pickup nach links auf die Wache springen. Beide Figuren stehen auf der Dachkante. Weiter rechts trägt der Schwung über zwölf federnde Dächer bis zum Jetski. |
| Korsika, Gebirge | Die begehbare Brücke liegt im Aufstieg. Durch das Felsenfenster sieht man die Landschaft. Die helle Oberkante zeigt, welche Vorsprünge tragen. Kiesels Würfe haben einen eigenen Bereich. |
| Korsika, Abstieg | Zwölf Rinnen ziehen beide Kinder in die Rutschbewegung. Die Sprünge über runde Flusssteine unterbrechen den Abstieg. Auf den drei hohen Stufen bleibt der Sprung in die tiefe Gumpe frei. |
| Korsika, Santa Giulia | Den Strand hinunter ins flache Wasser laufen. Bei den Luftblasen startet ↓ den Tauchgang. Ein Sprung auf den Felsen rechts führt auf der Hauptstrecke weiter. |
| Tauchgang | Loslassen lässt die Figur ausgleiten. Gegensteuern bremst. Bei einem ungeschützten Treffer gehen ein halbes Herz und bis zu drei Sterne aus diesem Tauchgang verloren. |
| Zu zweit | Bei Fahrten bringt die Rettungsblase den Nachzügler zum fahrenden Partner. Ein Ring zählt einmal. Der Kampf gegen Grummel hält beide Kinder im Bild. |

## Sterne und Preise

Die Tabelle zählt die festen Sternplätze der Hauptstrecke und den Wert ihrer Ringe. Sie enthält weder Gegnerbelohnungen noch Bonussterne. Die Gewitterburg ist mit ihren beiden Kämpfen separat bewertet.

| Welt | Bisher mit Ringen | Jetzt feste Sterne | Jetzt mit Ringen | Speicherpunkte auf Mittel |
|---|---:|---:|---:|---:|
| Ostfriesland | 367 | 334 | 367 | 2 |
| Düsseldorf | 358 | 353 | 356 | 2 |
| Atlantikküste | 382 | 349 | 382 | 4 |
| Korsika | 355 | 368 | 377 | 5 |
| Lanzarote | 354 | 345 | 354 | 2 |
| Thailand | 357 | 345 | 357 | 2 |
| Gewitterburg | 100 | 100 | 100 | 2 |

Die Spanne zwischen den sechs Reiseleveln liegt damit bei 28 Sternen. Die Hälfte der festen Sterne einer Reise reicht für den Gleitschirm für 150 Sterne. Der Dreifachsprung kostet 200, der Donnerstampfer 250, der Magnet 300 und die Schutzblase 400. „Zweites Extra“ kostet jetzt 1.200 Sterne. Wer je Reise etwa 200 Sterne mitnimmt, kann es nach sechs Reisen kaufen. Bestehende Käufe und Guthaben bleiben unverändert. Die Tauchroute umfasst 78 Sterne mit doppeltem Wert.

## Prüfungen wiederholen

Im Projektverzeichnis mit Python, Playwright und Chromium ausführen. Die Skripte starten einen lokalen Server und benutzen eigene Browserprofile.

| Befehl | Schwerpunkte |
|---|---|
| `python3 -B tests/wege.py` | Monsterkarten im Koop, sichtbare Plattformen, Lichträtsel mit beiden Kindern, Fluchttiere, Hafen und sechs Loopings |
| `python3 -B tests/physik.py` | Plattformränder, Mitfahrt, Sprungfenster und Durchfallen bei 20, 30, 60, 120 und 144 Hz |
| `python3 -B tests/grummel.py` | Erste Arena, Verfolgung, Fahnen, Koop und Wechsel mit gezielt hergestellten Situationen. Im Finale nach dem Eintritt nur noch Lauf- und Sprungeingaben auf allen vier Stufen. |
| `python3 -B tests/abnahme.py` | Start, Schutz des Spielstands, 13 Kaufgrenzen, sieben Welten auf vier Stufen, 23 Schaukeln, sechs Aufzüge, Fundkisten, Zielwertung, Koop, Zapfis Sprung und Tauchroute |
| `python3 -B tests/atlantik.py` | Extras, Stege, Zapfi, Dach, Bunker, Schirme, Windzelte und Jetski |
| `python3 -B tests/korsika.py` | Eingabe, Hauptstrecke mit beiden Kindern, Rinnen, Wasser, Kiesel, Treffer, Luft und Bonusrückkehr |

Bei der zusätzlichen Sichtprüfung reichten die Querformatfenster von 1024 × 640 bis 1366 × 1024. Die Tests simulieren Touch und Gamepads in Chromium. Die Tauchroute läuft mit beiden Figuren bei 20, 30, 60 und 120 Simulationsschritten pro Sekunde. Diese Werte messen keine Geräteleistung.

### Zusätzliche Gegenproben vor der Veröffentlichung

- Auf Korsika kamen beide Kinder auf allen vier Stufen mit zwei unterschiedlichen Absprungzeitpunkten ans Ziel. Auf Superschwer liegen bis zur ersten Fahne 31 Lücken. Die Gegenprobe setzt drei bereits abgeschlossene Reisen voraus.
- Im Hafen kamen die Figuren in 120 gezielten Versuchen über das Wasser. Bei hohem Tempo und sehr spätem, gehaltenem Sprung gelang in vier Fällen die direkte Landung am Ufer. Im Skatepark gelangen alle sechs Loopings ohne Rettungsblase.
- Die ältere Fassung `pruef1` blieb bis zur Rückkehr aus den Einstellungen aktiv. Nach dem Wechsel zu `abenteuer2` blieben Guthaben, Freischaltung, Sammelobjekte und zweiter Extraplatz im Testprofil erhalten. Der Offline-Speicher umfasst 216 Dateien. Beide Küstenlevel starteten ohne Verbindung.

## Grenzen der Prüfung

Offen bleibt ein längerer Test auf einem echten iPad in Safari, besonders für die Daumenhaltung, Bildrate und das Spielgefühl bei zwei gleichzeitigen Spielern. Die Streckenwerte geben an, was platziert ist. Wie viele Sterne Kinder beim ersten Spielen tatsächlich mitnehmen, lässt sich erst im Spieltest mit ihnen beurteilen.
