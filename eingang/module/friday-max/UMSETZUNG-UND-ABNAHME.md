# Friday MAX – Umsetzung und Abnahme

## Leitlinie
Inkrementell in die Originalcodebasis integrieren. Bestehende Module, APIs und Events zuerst inventarisieren; erst danach ändern. Die Phasen sind Release-Gates, keine Behauptung bereits erledigter Implementierung.

## Phase 0 – Baseline und Bestand
- Original-Commit, Version, Branch und CI-Status festhalten.
- Module, Routen, Events, UI-Einstiege und externe Verbraucher kartieren.
- Tests und bekannte Fehler als Baseline dokumentieren.
- Reproduzierbare lokale Testumgebung herstellen.
**Gate:** kein Patch ohne eindeutig zugeordnetes Originalmodul und Rückfallweg.

## Phase 1 – Core-Härtung
- Auftragsstatus und Fehlerklassifikation vereinheitlichen.
- Capability Registry und Healthstatus.
- Timeouts, Abbruch, Retry-Limits und Idempotenz.
- Strukturierte Logs und Korrelations-IDs.
- Regressionstests für Toolfehler und partielle Resultate.
**Gate:** fehlerhafte Tools können nicht als Erfolg gelten; Jobs bleiben abbrechbar.

## Phase 2 – Agenten und Projektgedächtnis
- Mission Control mit Abhängigkeiten und Freigabestatus.
- Begrenzte Worker-Rollen, Ressourcenlimits und unabhängige Ergebnisprüfung.
- Projektgedächtnis mit Quellen, Versionen und Löschpfad.
- Wiederaufnahme nach Prozessneustart testen.
**Gate:** keine Endlosschleifen, Rechteausweitung oder doppelten Schreibaktionen.

## Phase 3 – Lagezentrum MAX
- Vorhandene Globus-Ebenen konsolidieren.
- Quellenregister, Datenalter und Verbindungsstatus pro Layer.
- Dossier-/Dokumentenfolgefragen zuverlässig behandeln.
- Historische und Live-Daten klar trennen.
- Event- und API-Vertragstests.
**Gate:** bestehende Funktionen bleiben kompatibel; Datenlücken werden ehrlich angezeigt.

## Phase 4 – Werkstatt MAX
- Projektpipeline für Briefing, Varianten, CAD, Simulation und Export.
- Einheitenprüfung und Validierungsstatus.
- CAD-/3D-Adapter nur bei vorhandener, getesteter Schnittstelle aktivieren.
- Beispielprojekte für Brücke, Metallpresse, Gebäude und Fahrzeug.
**Gate:** reproduzierbare Artefakte, nachvollziehbare Annahmen und korrekte Einheiten.

## Phase 5 – Trading MAX
- Datenadapter und Echtgeldkontodaten prüfen.
- Read-only-Analyse von Orderausführung trennen.
- Ordervorschau, explizite Bestätigung, Limits, Idempotenz und Kill-Switch.
- Broker-Ausfälle und doppelte Requests testen.
**Gate:** keine Order ohne explizite Bestätigung; keine simulierten Kontostände.

## Phase 6 – Automatisierung und Integrationen
- Zeitpläne, Trigger und Wiederholungslogik.
- E-Mail-/Kalender-/Geräteadapter optional und permission-gated.
- Entwurf vor Versand oder externer Änderung.
- Stopp, Audit und Fehlerbenachrichtigung.
**Gate:** jede externe Aktion ist nachvollziehbar und stoppbar.

## Phase 7 – Performance und Release
- Benchmarks auf definierter Mac-/Server-/iPhone-Hardware.
- Last- und Soak-Tests.
- Security Gate und vollständige Regression.
- Update-/Rollback-Test.
- Release Notes und Nutzeranleitung.
**Gate:** Pflichtprüfungen grün; keine offenen kritischen Fehler.

## Mindest-Testmatrix
Normalfall, leere/fehlerhafte Daten, Provider-Timeout, Offline, Rate-Limit, doppelte Requests, parallele Missionen, Pause/Abbruch/Wiederaufnahme, Prozessneustart, fehlende Berechtigung, abgelehnte Freigabe, abgelaufener Token, Mac/iPhone-Navigation, Trading-Vorschau/Bestätigung/Abbruch und Werkstatt-Einheiten/Export.

## Release-Protokoll
Original-Commit und Zielversion; geänderte Dateien und Diff; ausgeführte Befehle und Testumgebung; bestanden/fehlgeschlagen/übersprungen; Performance-Messwerte; Sicherheitsbefunde; Installationsschritte, Rollback und bekannte Risiken.

## Aktueller Status
- MAX-Spezifikation und Abnahmekatalog: erstellt.
- Originalprojekt: nicht verändert.
- Produktivcode: in diesem Beitrag noch nicht implementiert.
- Mac-/iPhone-/Live-API-Tests: nicht ausgeführt.
- Nächster Schritt: einzelne Phasen als kleine, testbare Code-PRs gegen den aktuellen Original-Commit umsetzen.
