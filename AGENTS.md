# Arcadia Arbeitsregeln

Diese Datei gilt für das gesamte Repository. Sie beschreibt den Stand der vorhandenen Architektur und die Regeln für künftige Änderungen.

## Arbeitsweise

- Prüfe vor Änderungen `git status` und hole den aktuellen Remote-Stand mit `git fetch`. Lies gezielt nur die Dateien, die zur Aufgabe gehören.
- Bevorzuge kleine, gezielte Änderungen. Erhalte bestehende Abläufe und verwende vorhandene Komponenten, Styles, Steuerungs- und Leaderboard-Helfer.
- Kläre nur Entscheidungen, die bei einer falschen Annahme erhebliche Folgen hätten. Erfinde keine Systeme oder Projektkonventionen.
- Bei GitHub-API-Dateiänderungen vor jedem Update den aktuellen Blob-SHA ermitteln und mitsenden. Bei Konflikt oder veraltetem SHA zuerst den aktuellen Stand neu lesen und die Änderung darauf anwenden. Bei lokalem Git vor dem Bearbeiten fetchen und keine neueren Remote-Änderungen überschreiben.
- Nach Änderungen gezielte Prüfungen ausführen. Für jede geänderte JavaScript-Datei `node --check <datei>` ausführen und `git diff --check` prüfen. Vorhandene projektbezogene Tests ebenfalls ausführen. Aktuell ist kein `package.json` oder Testskript im Repository vorhanden.
- Ergebnisse nur als getestet oder live melden, wenn sie tatsächlich geprüft wurden. Ein erfolgreicher Git-Push allein bestätigt keinen Cloudflare-Deploy.
- Arcadia-Änderungen committen und auf `main` pushen, damit die GitHub-Cloudflare-Verbindung den Deploy starten kann. Anschließend den Cloudflare-Status prüfen; wenn keine Deploy-Ansicht verfügbar ist, nur den erfolgreichen Push bestätigen.

## Architektur

- Die Website und das Cloudflare-Worker-Projekt liegen unter `spielraum-website-start/website_start/`.
- `index.html` ist der statische Einstieg. Die Seite bindet `script.js`, `leaderboards.js`, `arcade-classics.js` und `extra-games.js` mit `defer` in dieser Reihenfolge ein. `account.js` wird nach dem Account-Dialog am Ende geladen. Die Reihenfolge beibehalten, weil die Skripte DOM und gemeinsame Browser-APIs verwenden.
- `style.css` enthält die gemeinsamen Website- und Spielstyles. Vor neuen Spielstyles bestehende Klassen wie `.play-section`, `.snake-action`, Difficulty- und Leaderboard-Klassen prüfen und möglichst wiederverwenden.
- `script.js` steuert Bibliothek, Suche, Filter, Deutsch/Englisch, Snake und Road Hopper.
- `arcade-classics.js` implementiert 2048 und Pong. Die Spiele sind statische Bereiche in `index.html`; ihre Startaktionen verwenden `data-open-core-game`. Lokale Bestwerte liegen im `localStorage`.
- `extra-games.js` enthält 15 Spieldefinitionen und erzeugt sie über die gemeinsame `ArcadiaMiniGame`-Klasse dynamisch in `#extraGamesContainer`. Schwierigkeitswahl, Spielzustand, lokale Bestwerte und Spielsteuerung werden dort gemeinsam verwaltet.
- Für jedes Spiel, bei dem Schwierigkeitsstufen sinnvoll sind, genau drei Stufen `easy`, `medium` und `hard` anbieten. Die Stufen müssen das Spielverhalten tatsächlich verändern. Keine künstlichen Stufen ergänzen, wenn sie für das Spiel keinen sinnvollen Unterschied erzeugen.
- `leaderboards.js` stellt `window.ArcadiaScores` bereit. Statische oder dynamisch erzeugte Panels verwenden `data-leaderboard`; dynamische Panels bei Bedarf mit `ArcadiaScores.mount(...)` einbinden. Scores genau einmal nach einem abgeschlossenen Lauf einreichen. IDs dauerhaft und kleingeschrieben halten; bestehende IDs nicht ändern, sobald Scores existieren. Schwierigkeitsstufen als getrennte IDs wie `pong-easy`, `pong-medium`, `pong-hard` führen.
- `account.js` verwaltet die Browseroberfläche für Arcadia-Konten. `admin.html`, `admin.css` und `admin.js` bilden die Kontoverwaltung. Authentifizierung und Moderationszugriff liegen im Worker; sie nicht durch clientseitige Ersatzlogik umgehen.
- `_worker.js` ist der Cloudflare Worker: Er routet `/api/*`, schützt `/admin*` und liefert Assets über `ASSETS`. Die Datenbankbindung `DB` ist Cloudflare D1 (`arcadia-accounts`). Der Worker richtet sein Schema beim API-Zugriff ein und führt darin Schema-/Datenmigrationen aus; Änderungen an Score-IDs oder Sortierung daher auch dort prüfen.
- `wrangler.jsonc` konfiguriert den Worker `arcadia`, statische Assets und die D1-Bindung. `migrations/0001_init.sql` beschreibt das initiale SQL-Schema; Laufzeitänderungen stehen zusätzlich in `_worker.js`.
- `LEADERBOARD_INTEGRATION.md` beschreibt IDs und Score-Einreichung. Memory Match und Laser Logic sortieren aufsteigend; andere Scores standardmäßig absteigend. Bei neuen Ausnahmen Client, Worker und Dokumentation gemeinsam anpassen.

## Kompatibilität und Veröffentlichung

- Spielsteuerung auf Desktop und Smartphone prüfen. Vorhandene Tastatur-, Touch-/Pointer- und mobile Steuerungsmuster verwenden.
- Beachte `prefers-reduced-motion` bei Animationen. Sound und Spielzustände über die vorhandenen Muster anbinden, wenn das Spiel Sound verwendet.
- Scores, Konten und Sitzungen bleiben mit dem bestehenden Account- und Auth-System kompatibel. Keine Geheimnisse oder privaten Schlüssel in Browserdateien schreiben.
- Ein Push auf `main` löst laut `ACCOUNT_BACKEND_SETUP.md` den vorhandenen Cloudflare-Deploy aus. Nach dem Push den Buildstatus prüfen und in der Rückmeldung zwischen gepusht und live bestätigt unterscheiden.
