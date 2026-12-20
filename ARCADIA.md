# Arcadia – Projektübersicht

Diese Datei ist der zentrale Einstiegspunkt für neue Entwicklungs-Chats und Mitwirkende. Sie ergänzt `AGENTS.md`, das die verbindlichen Arbeitsregeln und technischen Integrationsdetails enthält.

> **Wichtig:** Der Stand dieser Übersicht wurde anhand der aktuellen Dateien im Repository geprüft. Vor jeder konkreten Änderung trotzdem den aktuellen Branch-Stand und die betroffenen Dateien prüfen. Diese Dokumentation ersetzt keine Codeprüfung.

## Projektziel

Arcadia ist eine browserbasierte Spielesammlung mit einer zweisprachigen (Deutsch/Englisch) Website, spielbaren Arcade- und Puzzle-Spielen, lokalen Bestwerten, optionalen Online-Bestenlisten sowie Benutzerkonten und Admin-Funktionen.

## Repository und Veröffentlichung

- GitHub-Repository: `Duplo845/Arcadia`
- Website-/Worker-Projekt: `spielraum-website-start/website_start/`
- Cloudflare-Worker-Projektname: `arcadia`
- Öffentliche Website: https://arcadia.arcie.workers.dev/
- Die GitHub-/Cloudflare-Verbindung ist für automatische Deployments eingerichtet. Ein erfolgreicher Commit oder Push allein beweist noch nicht, dass der Live-Deploy erfolgreich war.

## Aktueller Spielebestand

Die aktuelle `extra-games.js` enthält **19 zusätzliche Spiele**:

1. Brick Breaker (`brick-breaker`)
2. Asteroid Drift (`asteroid-drift`)
3. Space Defender (`space-defender`)
4. Cloud Hop (`cloud-hop`)
5. Sky Climber (`sky-climber`)
6. Memory Match (`memory-match`)
7. Minesweeper (`minesweeper`)
8. Simon Sequence (`simon-sequence`)
9. Mole Mania (`mole-mania`)
10. Bubble Burst (`bubble-burst`)
11. Tower Stack (`tower-stack`)
12. Neon Dash (`neon-dash`)
13. Orbit Guard (`orbit-guard`)
14. Reaction Rush (`reaction-rush`)
15. Laser Logic (`laser-logic`)
16. Lunar Lander (`lunar-lander`)
17. Tidal Sorter (`tidal-sorter`)
18. Rail Switch (`rail-switch`)
19. Prism Maze (`prism-maze`)
20. Orbit Courier (`orbit-courier`)

**Korrektur zur Zählung:** Die Liste oben enthält 20 Einträge. Zusätzlich gibt es die Kernspiele Snake, Road Hopper, 2048 und Pong. Die Gesamtzahl ist daher aktuell 24 Spiele, sofern alle Einträge in der Website-Bibliothek eingebunden sind. Vor einer öffentlichen Aussage zur Spielanzahl die Bibliothek in `index.html` und `script.js` prüfen.

## Wichtige Dateien

Alle folgenden Pfade beziehen sich auf `spielraum-website-start/website_start/`.

| Datei | Aufgabe |
|---|---|
| `index.html` | Website-Struktur, Spielbereiche und Script-Einbindung |
| `style.css` | Gemeinsames Website-, Komponenten- und Game-Styling |
| `script.js` | Bibliothek, Suche/Filter, Sprache, Snake und Road Hopper |
| `arcade-classics.js` | Implementierungen von 2048 und Pong |
| `extra-games.js` | Zusätzliche Spiele und gemeinsame Klasse `ArcadiaMiniGame` |
| `leaderboards.js` | Client-API für Bestenlisten und Score-Einreichung |
| `account.js` | Kontooberfläche und Authentifizierungs-UI |
| `admin.html`, `admin.js`, `admin.css` | Admin-Oberfläche |
| `_worker.js` | Cloudflare Worker, API-Routen, Authentifizierung, Scores und D1-Zugriff |
| `wrangler.jsonc` | Worker-/Asset-Konfiguration und D1-Bindung |
| `migrations/` | SQL-Migrationsdateien |

## Technische Leitlinien

- Vorhandene Architektur wiederverwenden. Keine zweite Spiel-, Account-, Sound- oder Leaderboard-Infrastruktur neben den bestehenden Systemen aufbauen.
- Zusätzliche Spiele werden in `extra-games.js` über `GAME_DEFS` und die gemeinsame Klasse `ArcadiaMiniGame` integriert.
- Bestehende Spiel-IDs nicht ändern, sobald sie in Bestenlisten oder gespeicherten Bestwerten verwendet werden.
- Für Spiele mit Schwierigkeitsstufen die vorhandenen Stufen `easy`, `medium` und `hard` verwenden. Die Unterschiede müssen das tatsächliche Gameplay beeinflussen.
- Bestenlisten-IDs, Score-Sortierung und Validierung müssen im Frontend und im Worker zusammenpassen. Memory Match und Laser Logic verwenden niedrigere Scores als bessere Ergebnisse; andere Spiele verwenden grundsätzlich höhere Scores als bessere Ergebnisse.
- Desktop- und Touch-Steuerung berücksichtigen. Vorhandene Eingabemuster nutzen und sicherstellen, dass nicht mehrere Spiele gleichzeitig Eingaben oder Animationsschleifen verarbeiten.
- Deutsch und Englisch berücksichtigen.
- Keine Secrets, Tokens oder privaten Schlüssel in Frontend-Dateien oder Commits schreiben.
- Bei Änderungen an Authentifizierung, Admin-Funktionen, D1 oder Score-Validierung besonders sorgfältig prüfen; clientseitige Prüfungen sind keine Sicherheitsgrenze.

## Empfohlener Ablauf für neue Spiele

1. Bestehende Spielbibliothek, Spielklasse und ein bis zwei ähnliche Spiele gezielt prüfen.
2. Fünf Spielideen nicht gleichzeitig als unfertige Platzhalter anlegen. Jedes Spiel vollständig und einzeln integrieren.
3. Eigene Mechanik, Start/Neustart/Pause, Ende-Bedingungen, Score und Bestwert implementieren.
4. Steuerung für Tastatur, Maus und Touch passend zum Spiel integrieren.
5. Schwierigkeit, Sound und Bestenliste nach den bestehenden Mustern anbinden, soweit sie für das Spiel sinnvoll sind.
6. Bibliothekskarte/Metadaten und Spielstart/-schließen korrekt integrieren.
7. Syntaxprüfung für jede geänderte JS-Datei, Diff-Prüfung und verfügbare gezielte Tests ausführen.
8. Im Browser Desktop und Mobilgerät testen, sofern möglich. Nicht getestete Punkte ausdrücklich als ungetestet kennzeichnen.

## Arbeitsregeln

Die verbindlichen Regeln stehen in `AGENTS.md`. Kurzfassung:

- Kleine, gezielte Änderungen statt unnötiger Refactorings.
- Erst den aktuellen Stand prüfen, dann ändern.
- JavaScript-Dateien mit `node --check` prüfen; `git diff --check` ausführen.
- Keine Fertigstellung, Tests oder Live-Deploys behaupten, die nicht tatsächlich überprüft wurden.
- Bei größeren Aufgaben einen knappen Umsetzungsplan erstellen und anschließend wirklich implementieren – nicht bei einer Analyse oder Statusmeldung stehen bleiben.

## Offene Aufgaben

Diese Datei enthält bewusst keine Behauptung darüber, welche Aufgaben gerade noch offen sind. Den aktuellen Status aus dem letzten Commit, Issues und den tatsächlichen Dateien ableiten und hier bei Bedarf aktualisieren.
