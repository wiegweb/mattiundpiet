# Matti & Piet · Abnahme der Fassung `pruef1`

Diese Prüfung vergleicht den Spielstand im Repository mit [5605446](https://github.com/wiegweb/mattiundpiet/commit/5605446170d917c807de5d6813d40d0e42366df9). Zuerst haben die Fachrollen für Physik, Gameplay, Leveldesign, Art Direction, Umgebung und 2D/UI die Spielwege überarbeitet. Danach haben unabhängige Prüfer Bild, Spielphysik und Bedienung kontrolliert.

## Wo lohnt sich ein Probespiel?

| Stelle | Erwartetes Verhalten |
|---|---|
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

Die Tabelle zählt die festen Sternplätze der Hauptstrecke und den Wert ihrer Ringe. Sie enthält weder Gegnerbelohnungen noch Bonussterne. Die Gewitterburg ist als kurzer Endkampf separat bewertet.

| Welt | Bisher mit Ringen | Jetzt feste Sterne | Jetzt mit Ringen | Speicherpunkte auf Mittel |
|---|---:|---:|---:|---:|
| Ostfriesland | 329 | 334 | 367 | 2 |
| Düsseldorf | 352 | 355 | 358 | 2 |
| Atlantikküste | 647 | 349 | 382 | 4 |
| Korsika | 351 | 355 | 355 | 5 |
| Lanzarote | 257 | 345 | 354 | 2 |
| Thailand | 437 | 345 | 357 | 2 |
| Gewitterburg | 100 | 100 | 100 | 2 |

Die Spanne zwischen den sechs Reiseleveln liegt damit bei 28 Sternen. Die Hälfte der festen Sterne einer Reise reicht für den Gleitschirm für 150 Sterne. Der Dreifachsprung kostet 200, der Donnerstampfer 250, der Magnet 300 und die Schutzblase 400. „Zweites Extra“ steht als langfristiges Ziel für 2.500 Sterne ganz unten. Die Tauchroute umfasst 78 Sterne mit doppeltem Wert.

## Prüfungen wiederholen

Im Projektverzeichnis mit Python, Playwright und Chromium ausführen. Die Skripte starten einen lokalen Server und benutzen eigene Browserprofile.

| Befehl | Schwerpunkte |
|---|---|
| `python3 -B tests/abnahme.py` | Start, Schutz des Spielstands, 13 Kaufgrenzen, sieben Welten auf vier Stufen, 23 Schaukeln, sechs Aufzüge, Fundkisten, Zielwertung, Koop, Zapfis Sprung und Tauchroute |
| `python3 -B tests/atlantik.py` | Extras, Stege, Zapfi, Dach, Bunker, Schirme, Windzelte und Jetski |
| `python3 -B tests/korsika.py` | Eingabe, Hauptstrecke mit beiden Kindern, Rinnen, Wasser, Kiesel, Treffer, Luft und Bonusrückkehr |

Bei der zusätzlichen Sichtprüfung reichten die Querformatfenster von 1024 × 640 bis 1366 × 1024. Die Tests simulieren Touch und Gamepads in Chromium. Die Tauchroute läuft mit beiden Figuren bei 20, 30, 60 und 120 Simulationsschritten pro Sekunde. Diese Werte messen keine Geräteleistung.

### Zusätzliche Gegenproben vor der Veröffentlichung

- In acht Koop-Versuchen trug jeweils nur eines der Kinder die Schutzblase. Beim Kontakt mit Fisch und Seeigel funktionierten Trefferpause, Sternabzug und Wiederaufladung für beide Rollen.
- Auf Korsika gelang der Lauf auf Superschwer mit beiden Kindern. Vor der ersten Fahne liegen 57 Lücken. Wer den Gegnern gar nicht ausweicht, kommt bei regulärem Fortschritt im Test mit einem halben Herz an. Diesen Abschnitt beim Spielen mit Kindern besonders beobachten.
- Die ältere Fassung `ufer1` blieb bis zur Rückkehr aus den Einstellungen aktiv. Nach dem Wechsel zu `pruef1` waren Guthaben, Freischaltung, Sammelobjekte und zweiter Extraplatz im Testprofil erhalten. Der Offline-Speicher umfasste 216 Dateien. Beide Küstenlevel starteten ohne Verbindung.

## Grenzen der Prüfung

Offen bleibt ein längerer Test auf einem echten iPad in Safari, besonders für die Daumenhaltung, Bildrate und das Spielgefühl bei zwei gleichzeitigen Spielern. Die Streckenwerte geben an, was platziert ist. Wie viele Sterne Kinder beim ersten Spielen tatsächlich mitnehmen, lässt sich erst im Spieltest mit ihnen beurteilen.
