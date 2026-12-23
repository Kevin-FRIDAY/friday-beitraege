# Friday – konkreter Integrations- und Umsetzungsplan

## Leitentscheidung
Bestehende Module werden zuerst verbunden und gehärtet. Neue Module entstehen nur, wenn die Bestandsaufnahme eine echte Lücke nachweist. Die vier Hauptbereiche sind Navigation und Arbeitsräume, keine vier neuen parallel laufenden Backends.

## Zielstruktur und Zuordnung

### 1. Lagezentrum
Bestehende Bausteine als eine Oberfläche zusammenführen:
- Globus/Kartenfokus: `dashboard/lagezentrum.js`, `dashboard/command-globus.js`, `dashboard/globus-fokus.js`, `dashboard/globus-plus.js`
- Quellen und Länderinformationen: `server/src/lagezentrum.js`, `laenderinfo.js`, `quellen.js`
- Flugzeuge, Schiffe, Satelliten: `flugzeuge.js`, `ships.js`, `satelliten.js`
- Dossiers und Dokumente: `dossier.js`, `dokumente.js`, `amtsdokumente.js`
- Historische Vergleiche: `wayback.js`
- Kameras: `livecams.js`, `wache.js`

Integrationsarbeit:
1. Eine gemeinsame Orts-/Objekt-ID und ein gemeinsames Fokusobjekt definieren.
2. Suche, Dokument, Nachricht und Karte müssen denselben Fokuskontext weiterreichen.
3. Jede Datenkarte zeigt Quelle, Zeitstempel, Abrufstatus und gegebenenfalls Datenalter.
4. Historische und aktuelle Medien werden als getrennte Zeitstände gekennzeichnet.
5. Nicht verbundene Feeds werden sichtbar als nicht verbunden markiert, nie durch Demo-/Mockdaten ersetzt.
6. Kameras bleiben auf eigene oder ausdrücklich autorisierte Quellen begrenzt.

Beispiel-Abnahme: „Zeig mir Dokumente zum World Trade Center“ liefert Suchtreffer mit Quelle und Datum und setzt den Ortsfokus auf den passenden Standort. Historische und aktuelle Bilder werden getrennt beschriftet. Fehlt ein Bildfeed, wird das offen angezeigt.

### 2. Werkstatt
Bestehende Bausteine:
- Auftrags-/Werkstattlogik: `server/src/werkstatt.js`, `konstruktion.js`, `bauwerke.js`, `objektfamilien.js`
- 3D/Modelle: `engine3d.js`, `modelle.js`, `mac-agent/native-cad/`
- Dashboard: Werkstatt-/Modell- und Konstruktionsansichten.

Integrationsarbeit:
1. Einen durchgängigen Projektauftrag mit Projekt-ID, Revision und Status verwenden.
2. Maßeinheiten und Koordinatensystem pro Projekt verbindlich speichern.
3. Bauteile, Baugruppen, Materialien, Annahmen und Quellen als strukturierte Daten führen.
4. CAD-Adapter mit klaren Fähigkeiten und unterstützten Import-/Exportformaten registrieren.
5. Geometrie-, Plausibilitäts- und Kollisionsprüfung als getrennte Prüfstufen ausweisen.
6. Ergebnisse mit einem von drei Status versehen: Konzeptmodell, rechnerisch vorgeprüft, fachlich validiert.
7. Statik, Sicherheit, Fertigung und Bauzulassung nie aus einer bloßen 3D-Darstellung ableiten.

Beispiel-Abnahme: Ein Brückenauftrag aus einem Karten-/Ortskontext erzeugt ein Projekt mit Standort, Spannweite als Eingabe/Annahme, Varianten, Materialannahmen, 3D-Modell und Prüfbericht. Ohne geeigneten Solver und Fachprüfung bleibt der Status „Konzept“ bzw. „vorläufig“.

### 3. Trading & Markt
Bestehende Bausteine:
- Kernlogik: `server/src/trading-suite.js`
- Broker: `revolut-x.js`, `revolut-x-bot.js`
- Dashboard/API: `trading-suite-api.js`, `dashboard/trading-suite-ui.js`
- weitere Marktmodule: `marktplus.js`, `kursfenster.js`

Integrationsarbeit:
1. Marktdaten, Kontodaten, Risikoentscheidung und Brokeraktion in getrennte Adapter aufteilen.
2. Kontostand/Positionen nur aus tatsächlich verbundenen Konten anzeigen; Quelle und Abrufzeit immer mitführen.
3. Analyse darf niemals implizit eine Order auslösen.
4. Vor jeder Order Symbol, Richtung, Menge, Preis-/Ordertyp, Gebührenhinweis, Konto und Risikoprüfung als Vorschau zeigen.
5. Jede Order braucht eine ausdrückliche Bestätigung; bei veralteten Daten, fehlendem Konto oder überschrittenem Limit blockieren.
6. Test-/Simulationsdaten technisch und visuell von Echtgeld trennen.
7. Kein stiller Retry nach unklarem Orderstatus; zuerst Brokerstatus abgleichen.

Beispiel-Abnahme: Ein Kaufvorschlag endet bei einer Vorschau. Erst nach Nutzerbestätigung wird eine Brokeraktion versucht. Ein Timeout führt zu „Status unklar – bitte Broker prüfen“, nicht zu einer zweiten Order.

### 4. Einstellungen
Bestehende Systeme bleiben maßgeblich:
- Modell-/KI-Konfiguration: `ollama.js`, `ki-schwarm.js`, `ki-client.js`
- Konten/Verbindungen: `konten.js`, Provider-Module und `.env`
- Authentifizierung/Sicherheit: `auth.js`, `sicherheit.js`, `tresor.js`
- Darstellung und System: `einstellungen.js`, `systemarzt.js`

Integrationsarbeit:
1. Ein zentraler Verbindungsstatus mit „verbunden / nicht verbunden / Berechtigung fehlt / Fehler“.
2. Kostenpflichtige Provider mit Kosten-/Limitstatus.
3. Berechtigungen pro Fähigkeit statt pauschaler Freigabe.
4. Secrets ausschließlich serverseitig und maskiert.
5. Export/Backup und Widerruf von Verbindungen sichtbar machen.

## Gemeinsame technische Verträge

### Auftrag
Jeder Auftrag bekommt: `id`, `type`, `createdAt`, `source` (Sprache/Text/UI), `context`, `risk`, `status`, `steps`, `result`, `errors`.
Zulässige Statuswerte: `queued`, `running`, `waiting_approval`, `succeeded`, `partial`, `failed`, `cancelled`, `unknown`.
Ein Status darf nur nach tatsächlicher Tool-/Adapterantwort fortgeschrieben werden.

### Quelle / Datenobjekt
Jedes externe Faktum führt mindestens: `provider`, `sourceUrl` sofern verfügbar, `observedAt`, `retrievedAt`, `stale`, `confidence` oder einen expliziten Hinweis, dass keine Konfidenz berechnet wird.
Fehlende Felder werden als unbekannt behandelt, nicht erfunden.

### Agenten-Schritt
Jeder Schritt führt: `agentId`, `taskId`, `dependsOn`, `timeoutMs`, `attempt`, `costLimit`, `approvalRequired`, `status`, `outputRef`, `error`.
Wiederholungen sind nur für idempotente Schritte zulässig oder nach Statusabgleich.

### Capability / Adapter
Adapter melden `id`, `version`, `capabilities`, `availability`, `permissions`, `health`.
Die UI darf aus einer vorhandenen Datei nicht auf verfügbare Hardware oder aktive Credentials schließen.

## Umsetzungsreihenfolge
- **P0 – Inventar und Release-Sicherheit:** Versionsquelle, Routen-/UI-Inventar, CI-Status, Secrets und Backup.
- **P1 – Core-Verträge:** Auftrag, Quelle, Agentenschritt, Capability und Fehlerstatus.
- **P2 – Lagezentrum:** Fokuskontext und Provenienz.
- **P3 – Werkstatt:** Projekt-ID, Einheiten, CAD-Adapter und Validierungsstatus.
- **P4 – Trading:** Echtkonto-Abgleich, Ordervorschau, Freigabe und Idempotenz.
- **P5 – Mission Control:** Agentenabhängigkeiten, Zeit-/Kostenlimits, Wiederaufnahme und Audit.
- **P6 – Plattformabnahme:** Mac, iPhone, native CAD, Kamera, Beamer, Update und Rollback.

Jede Phase wird als eigener Code-Beitrag umgesetzt, getestet und reviewt. Dieses Paket ändert keine produktiven Quellmodule.
