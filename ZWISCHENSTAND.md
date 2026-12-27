# Übergabe für Claude · Matti & Piet auf Korsika

Basis ist das GitHub-Projekt wiegweb/mattiundpiet, Commit 6e008e5083ab538c545e6037c43e31306fb11e3d. Der Arbeitsstand liegt im Branch `korsika`. Die Fotovorlagen sind nicht im Repository enthalten.

## Start und Prüfung

Im Projektordner mit `python3 -m http.server 8123` starten und http://localhost:8123/ öffnen. Die Station Korsika folgt auf die Atlantikküste. Größte Abkürzung für die Entwicklung in der Browserkonsole nach dem Laden ist `UI.load('kor')`, für den Bonus `UI.load('kor',1)`. Zum Testen ein eigenes Browserprofil verwenden. Der normale Schlüssel bleibt matti-piet-v2. Vor Veröffentlichung nach jeder Änderung die Versionskennung in index.html aktualisieren und `python3 offline.py` ausführen. Die enthaltene Liste ist aktuell.

## Stand

- Die bestehende Engine bleibt erhalten. ORDER, Highscores, Karten, Ergebnis und Speicherstand unterstützen kor. Save.d.lanfrei hält Lanzarote für Nutzer offen, die früher bereits die Atlantikküste erledigt hatten. Die Schwierigkeit der weiteren Welten bleibt gleich.
- korsika.js zeichnet die Route mit Canvas und liest für die Oberflächen die Bau.H-Werte. Die Sprung- und Laufphysik, die Rutschpose, Kleidung, Sterne, Extras, Gegner, Musikansteuerung und die beiden Originalgesichter kommen aus dem Spiel. Gesammelt werden drei Esskastanien. Eine harmlose Wildschweinfamilie flieht an drei Waldwegen.
- Wegmarken nach x in Welteinheiten sind Berganfang 4710, Kanonenloch 27725, Abstieg 28290, Meer 49340, Granit 57450, Ziel 66690. Die Gipfelöffnung ist ein perspektivischer Durchgang mit einer Kollisionsprüfung in der Sprungebene und einer Lücke unter den Füßen. Die begehbaren Platten im Granitabschnitt nutzen die gewohnten von unten durchlässigen Plattformen.
- Das Bonusportal E.spalte aktiviert sich mit ↓ im flachen Becken. tauchen.js nutzt die Bonusübergänge und die Ein- und Ausgabe des Spiels. Der Wasserstand richtet sich nach der Kopfposition. Es gelten acht Sekunden Luft, 2,5 Sekunden für eine volle Füllung und ein halbes Herz je Sekunde ohne Luft. Die Kamera fährt mit 150 Einheiten pro Sekunde. Die letzten Felsdächer reichen von 9640 bis 10460 und 11240 bis 12140. Die Kammer ist 780 Einheiten breit. Zu zweit beendet der erste Ausfall den gemeinsamen Bonus. Herzen und Fortschritt der Hauptstrecke werden nach Erfolg und Fehlschlag wiederhergestellt.
- Die neue Landschaft und die Tauchbewegungen sind prozedural gezeichnet. Noch keine neuen handgemalten Spritebögen. Die Auftragstexte und Zielabmessungen stehen in GRAFIKEN.md. Neue PNGs nach Upload auf konsistente Anker für Kopf und Füße, Transparenz und Zuordnung prüfen. Beim Einbau Kollision und Spiellogik beibehalten. Die Hauptfiguren, Musik und der blaue Kristall sind wiederverwendet.

## Getestet

`python3 -B tests/korsika.py` benötigt Python mit Playwright und Chromium. Der Test startet einen eigenen lokalen HTTP-Server und ein frisches Browserprofil ohne Service Worker. Er prüft alte und neue Freischaltungen, alle sieben Levelstarts, Touch, simulierte Gamepadeingabe, Größenwechsel, Luft und Pause bei 20/30/60/120 Hz, die Hauptstrecke und die Tauchstrecke für Matti und Piet sowie einen Fehlschlag zu zweit mit Rückkehr. Beide erreichten ohne Bonus und ohne Sturz das Ziel und schafften den Tauchgang ohne Treffer. Im langen Tunnel blieben auf der Testlinie mindestens 1,13 Sekunden Luft.

Noch offen sind ein echter iPad-Safari-Test, manuelle Spieltests mit Kindern und die grafische Verfeinerung nach dem nächsten Upload. Die Tests simulieren Eingaben und prüfen keine vollständigen Durchläufe mit jeder Kostüm- und Schwierigkeitskombination. Die Screenshots im Grafikpaket sind für die Gestaltung positionierte Ansichten.
