# Fork fromWaterToWind/inbox-zero

Eigene Fassung von [elie222/inbox-zero](https://github.com/elie222/inbox-zero) für eine selbst gehostete Installation auf dem Mac (Colima, lokales Ollama-Modell).

Grundsatz: Alles, was automatisch passiert, ist in Inbox Zero selbst einstellbar und sichtbar. Keine Hilfsskripte daneben.

## Bauen und aktualisieren

- Branch `eigene`, jeder Push baut `ghcr.io/fromwatertowind/inbox-zero:eigene` (`.github/workflows/eigenes-image.yml`, nur arm64, ~15 min). Die Abläufe des Originals sind im Fork abgeschaltet.
- Updates vom Original: `git fetch upstream && git merge upstream/main`, dann pushen.

## Änderungen

| Stand | Was | Ersetzt |
|---|---|---|
| fertig | ⌫ und Entf löschen Mails (nur aus der Liste oder ohne Fokus) | – |
| fertig | ↓/↑ wechseln die Mail auch bei offener Vorschau; nur mit Fokus in der Mail scrollen sie | – |
| fertig | Neue Mails abrufen alle X Minuten (Einstellung) + Abruf-Button mit Uhrzeit des letzten Abrufs oben in der Mail-Liste | Helfer `melder` (Ersatz für Googles Pub/Sub) |
| fertig | Lexware: Regel „Lexware“ leitet per normaler Weiterleiten-Aktion an die Lexware-Belegadresse weiter (Einrichtung, kein Code) | Helfer `lexware` |
| offen | Info-Symbol in der Kopfzeile mit allen laufenden Jobs (Scan, Analytics-Nachladen) und Fortschritt | Vorschalt-Server + Scan-Symbol |
| offen | Reiter „Wartet auf Antwort“ (Awaiting Reply, überfällige aus Follow-up markiert) | – |
| offen | Einmal geladene Mails nicht erneut von Gmail holen (Analytics nutzt gespeicherte Daten) | – |
| offen | Assistent lernt aus eigenen Antworten (nicht aus Labels) | – |
| fertig | Helfer `abhaken` entfällt, Inbox Zero labelt ein- und ausgehend selbst | Helfer `abhaken` |
