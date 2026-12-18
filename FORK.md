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
| fertig | Neue Mails abrufen alle X Minuten (Einstellung) + Abruf-Button mit Uhrzeit des letzten Abrufs oben in der Mail-Liste; der Takt ruft jede Minute `/api/cron/mail-polling` auf, weil die Regeln nur in einer Anfrage laufen | Helfer `melder` (Ersatz für Googles Pub/Sub) |
| fertig | Absenderliste: „Info – nach 14 Tagen löschen“ je Absender oder für die Auswahl. Trägt den Absender in die Regel „Info – 14 Tage“ ein (Label Info, Löschen 14 Tage nach Eingang, ohne KI) und löscht seine Mails, die schon älter als 14 Tage sind. Löschen (auch „Alle E-Mails löschen“) läuft im Hintergrund, gebremst auf ~120 Unterhaltungen pro Minute, mit Fortschrittsbalken in der Absenderliste, damit Gmails Minuten-Kontingent die App nicht lahmlegt. Absender-Links in Analytics und Kategorien öffnen die Mails in der App statt in Gmail | – |
| fertig | Tabs ausblenden statt löschen (auch „All“ und „Other“): Rechtsklick auf einen Tab → „Tab ausblenden“, dort auch „… wieder einblenden“. Gespeichert in `EmailAccount.mailHiddenSplitIds` | – |
| fertig | Zusammenfassung mehrmals am Tag: unter der Uhrzeit „Weitere Uhrzeit“ (bis 6). Gespeichert in `Schedule.extraTimesOfDay`, die nächste Sendezeit ist die früheste aller Uhrzeiten | – |
| fertig | Lexware: Regel „Lexware“ leitet per normaler Weiterleiten-Aktion an die Lexware-Belegadresse weiter (Einrichtung, kein Code) | Helfer `lexware` |
| offen | Info-Symbol in der Kopfzeile mit allen laufenden Jobs (Scan, Analytics-Nachladen) und Fortschritt | Vorschalt-Server + Scan-Symbol |
| offen | Reiter „Wartet auf Antwort“ (Awaiting Reply, überfällige aus Follow-up markiert) | – |
| fertig | Analytics liest die Kopfdaten aus dem lokalen Mail-Speicher der Mac-App (`readStatsMessages`) statt sie von Gmail zu holen; ohne lokalen Speicher (Browser) wie bisher Gmail | – |
| fertig | Eigene Mac-App aus dem Fork (`eigene-mac-app.yml`, `electron-builder.fork.yml`): arm64, ohne Apple-Signatur, ohne Menüleisten-Helfer, ohne Upstream-Auto-Update; gleiche appId, nutzt also den vorhandenen lokalen Speicher | – |
| offen | Assistent lernt aus eigenen Antworten (nicht aus Labels) | – |
| fertig | Helfer `abhaken` entfällt, Inbox Zero labelt ein- und ausgehend selbst | Helfer `abhaken` |

**Texte:** Nach neuen `t`/`<Trans>`-Texten `cd apps/web && npx lingui extract` laufen lassen und dann die deutsche Übersetzung in `locales/de/messages.po` eintragen. Nur von Hand in die de-Datei eintragen reicht nicht: Die englische Oberfläche zeigt sonst Kennungen wie „RXIm-j“ statt Text.
