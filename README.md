# Matti & Piet gegen Captain Grummel

Jump-and-Run im Browser, allein oder zu zweit. Ohne Installation und ohne Build-Schritt: `index.html` über einen Webserver öffnen (z. B. GitHub Pages oder `python3 -m http.server`).

## Steuerung

| | Allein | Zu zweit: Spieler 1 | Zu zweit: Spieler 2 | Gamepad |
|---|---|---|---|---|
| Laufen | ← → oder A D | A D | ← → | Stick / Steuerkreuz |
| Springen (2× = Salto) | Leertaste, ↑ oder W | W oder Leertaste | ↑ | A |
| Ducken, Rutschen | ↓ oder S | S | ↓ | ↓ |
| Spezialkraft | X, E, Umschalt oder Enter | E, F oder Umschalt links | Enter oder Umschalt rechts | B, X oder RB |
| Pause | Esc oder P | Esc oder P | Esc oder P | Start |

Menüs: Pfeiltasten und Enter, Esc = zurück. Auf Touch-Geräten erscheinen Tasten auf dem Bildschirm.

## Schwierigkeit

Einstellbar in den Einstellungen und bei der Figurenwahl. Die Werte stehen in `core.js` unter `GRADE`, die Plätze der Fahnen in `levels.js` unter `FAHNEN`.

| | Leicht | Mittel | Schwer |
|---|---|---|---|
| Herzen | 5 | 4 | 3 |
| Speicherfahnen je Level | 3 | 2 | 1 |
| Extras in den Kisten | viele | normal | wenige |
| Superkraft „Unverwundbar“ | 9 s, häufiger | 7 s | 5 s, selten |
| Gegner | weniger | normal | mehr |
| Captain Grummel: nötige Treffer | 5 | 5 | 6 |
| Captain Grummel: Wolken | 2 feste | 2 bewegte | 1 bewegte |
| Captain Grummel: Kisten | 3 | 2 | 1 |
| Punkte | × 1 | × 1,5 | × 2 |

Punkte: 10 je Stern, 100 je Schatz und 2 je Sekunde unter fünf Minuten. Der Highscore zeigt je Level die besten drei Läufe auf diesem Gerät.

## Kisten, Bunker, Tricks

- Was in einer Kiste steckt, fliegt heraus und muss eingesammelt werden.
- Bunker sind grau, bis jemand ihre Spraydose einsammelt. Zwei große Bunker haben innen zwei Etagen (`GROSS` in `levels.js`).
- Beim Skaten wird jeder zweite Sprung über eine Rampe oder von einer Stange zum Trick, abwechselnd Kickflip und 360. Eigene Bilderfolgen gibt es für die Alltagsfiguren (`fig/*_tricks.webp`, Lage in `TRICK` in `atlas.js`). Kostüme setzt `trickBild` in `art.js` aus ihren vorhandenen Bildern zusammen.
- Preise der Kostüme: `OUTFITS` in `art.js`.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Bildschirme und Aussehen |
| `core.js` | Schwierigkeit, Spielstand (nur auf dem Gerät), Eingabe, Klang |
| `levels.js` | Aufbau der fünf Level |
| `world.js`, `art.js` | Hintergründe, Boden, Figuren zeichnen |
| `game.js` | Physik, Kamera, Ablauf |
| `feinde.js`, `mehr.js`, `strand.js` | Gegner, Endgegner, Hindernisse, Strand |
| `ui.js` | Menüs, Anzeigen, Touch-Tasten |
| `atlas.js`, `props.js` | Lage der Figuren und Dinge in den Bildern aus `fig/` |
