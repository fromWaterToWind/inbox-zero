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
| fertig | Absenderliste: zwei Schalter je Zeile, 📰 „In die Zusammenfassung statt in den Posteingang“ und ⏱ „Nach 14 Tagen löschen“, kombinierbar, auch für eine Auswahl im ⋯ der Auswahlleiste. Je Kombination eine statische From-Regel (`utils/sender-rules/sender-rule-table.ts`), weil Inbox Zero keine zwei Absender-Regeln für denselben Absender zulässt. Klick auf eine Adresse öffnet die Mails in Inbox Zero statt in Gmail | – |
| fertig | Tabs ausblenden statt löschen (auch „All“ und „Other“): Rechtsklick auf einen Tab → „Tab ausblenden“, dort auch „… wieder einblenden“. Gespeichert in `EmailAccount.mailHiddenSplitIds` | – |
| fertig | Zusammenfassung mehrmals am Tag: unter der Uhrzeit „Weitere Uhrzeit“ (bis 6). Gespeichert in `Schedule.extraTimesOfDay`, die nächste Sendezeit ist die früheste aller Uhrzeiten | – |
| fertig | Lexware: Regel „Lexware“ leitet per normaler Weiterleiten-Aktion an die Lexware-Belegadresse weiter (Einrichtung, kein Code) | Helfer `lexware` |
| offen | Info-Symbol in der Kopfzeile mit allen laufenden Jobs (Scan, Analytics-Nachladen) und Fortschritt | Vorschalt-Server + Scan-Symbol |
| offen | Reiter „Wartet auf Antwort“ (Awaiting Reply, überfällige aus Follow-up markiert) | – |
| fertig | Analytics liest die Kopfdaten aus dem lokalen Mail-Speicher der Mac-App (`readStatsMessages`) statt sie von Gmail zu holen; ohne lokalen Speicher (Browser) wie bisher Gmail | – |
| fertig | Eigene Mac-App aus dem Fork (`eigene-mac-app.yml`, `electron-builder.fork.yml`): arm64, ohne Apple-Signatur, ohne Menüleisten-Helfer, ohne Upstream-Auto-Update; gleiche appId, nutzt also den vorhandenen lokalen Speicher | – |
| offen | Assistent lernt aus eigenen Antworten (nicht aus Labels) | – |
| fertig | Status-Regel ohne Label-Aktion (Actioned) setzt kein Label mehr, verfolgt Antworten aber weiter (status-rule-label.ts) | – |
| fertig | Modell lernt aus Label-Korrekturen auch anderer Absender (Beispiele im Prompt, correction-examples.ts); feste Absender-Regeln aus eigenen KI-Entscheidungen per AI_SENDER_PATTERN_LEARNING_ENABLED=false aus | – |
| fertig | Absenderliste zeigt auch Absender ohne Abmelde-Link von Anfang an (Häkchen im Filter-Menü blendet sie aus); Absender-Overlay liest in der Mac-App lokal | – |
| fertig | Analytics-Karte „archiviert und gelöscht“ ohne Tinybird: `publishEmailAction` gibt jede Aktion an einen lokalen Rekorder (`utils/email-actions/local-log.ts`, Tabelle `EmailActionLog`), die Karte liest daraus; Regel-Aktionen vor dem 18.12. per Migration nachgetragen | Tinybird (US-Cloud) |
| fertig | Claude-Entwürfe (Assistent → Einstellungen): für die Mails einer Regel (z. B. Feedback) schreibt Claude Antwort-Entwürfe über das eigene Claude-Abo. Die Mac-App fragt alle 3 min `/api/user/claude-drafts/jobs`, ruft die `claude`-Kommandozeile ohne Werkzeuge auf und gibt den Text zurück; der Server legt den Gmail-Entwurf an (`utils/claude-drafts`, `apps/desktop/src/claude-drafts.ts`). Nur Mails ab dem Einschalten, nichts wird gesendet | – |
| fertig | Helfer `abhaken` entfällt, Inbox Zero labelt ein- und ausgehend selbst | Helfer `abhaken` |
| fertig | „Vergangene Mails verarbeiten“ zeigt einen Fortschrittsbalken mit Gesamtzahl und Restzeit: die Gesamtzahl zählt `utils/bulk-run/count-bulk-run-threads.ts` aus der lokalen Mail-Kopie (`/api/user/bulk-run-count`), die Rechnung steht in `bulk-run-progress.ts`. Vorher kannte die Anzeige nur die gerade geladenen 25. | – |
| fertig | Das Protokoll in „Vergangene Mails verarbeiten“ fragt die Regel für jede noch offene Zeile ab (`activity-log-polling.ts`). Upstream fragte nur die letzten 20 von 25, darum blieben die obersten 5 jeder Seite ohne Regel. | – |
| fertig | Suche in der Mail-Ansicht bleibt im lokalen Speicher; Gmail wird erst nach Klick auf „Auch in Gmail suchen“ gefragt. Die Engine kennt dafür `remoteSearch: false` in `ConversationQuery` (`packages/mail-core`), darum braucht die Mac-App einen Neubau. | – |
| fertig | „Stopp“ beim Verarbeiten erreicht den Lauf auch nach Verlassen und Wiederöffnen der Assistent-Seite (`active-bulk-run.ts`); ein noch laufender früherer Lauf wird im Dialog angezeigt und lässt sich stoppen. | – |

**Texte:** Nach neuen `t`/`<Trans>`-Texten `cd apps/web && npx lingui extract` laufen lassen und dann die deutsche Übersetzung in `locales/de/messages.po` eintragen. Nur von Hand in die de-Datei eintragen reicht nicht: Die englische Oberfläche zeigt sonst Kennungen wie „RXIm-j“ statt Text.
