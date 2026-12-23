# FRIDAY 11.0 – Ultimate Evolution

## Ziel
„11/10“ ist das Produktziel, keine behauptete Messung. Friday soll schneller, verlässlicher und leistungsfähiger werden, ohne parallele Menüs oder doppelte Module zu erzeugen. Das Paket baut auf der bestehenden Vier-Bereiche-Zentrale auf.

## Verbindliche Hauptstruktur
1. **Lagezentrum** – Globus, Recherche, Dokumente, Ortskontext, öffentliche Lageinformationen sowie eigene/autorisierten Kameras.
2. **Werkstatt** – ein Einstieg für 3D/CAD, Konstruktion, Webseiten, Apps, Spiele und Projektwissen.
3. **Trading & Markt** – Marktdaten, Analyse, Depot, reale Konten und Broker.
4. **Einstellungen** – Modelle, Verbindungen, Berechtigungen, System und Darstellung.

## Gemeinsamer Friday Core
- **Auftragskern:** Text-/Sprachauftrag verstehen, Absicht und Risiko klassifizieren, Fähigkeiten auswählen, Status und Ergebnis zurückmelden.
- **Modell-Router:** lokales Modell (z. B. Ollama) bevorzugen; externe Modelle nur bei aktivierter Verbindung und passender Freigabe.
- **Gedächtnis:** Projekte, Entscheidungen und Dokumente durchsuchbar mit Herkunft, Datum sowie Korrektur-/Löschmöglichkeit.
- **Agenten-Orchestrierung:** Rollen, Abhängigkeiten, Zeit-/Kostenlimits, Ergebnisprüfung, Abbruch und Wiederaufnahme.
- **Audit:** Auftrag, Quellen, Tool-Aktionen, Freigaben, Resultat und Fehler nachvollziehbar protokollieren.
- **Sicherheit:** minimale Rechte; Secrets serverseitig; keine Schlüssel im Dashboard oder Repository.

## Zehn Erweiterungspakete
1. **Core Intelligence:** Intent-Routing, Kontextverwaltung, Tool-Auswahl und Antwortqualität.
2. **Agent Mission Control:** Aufgabenplan, Status, Abhängigkeiten, Review und Wiederaufnahme.
3. **Lagezentrum Plus:** Quellenregister, Zeitstempel, Karten-/Globus-Kontext und historische Medienvergleiche; Live-Layer nur bei verbundenen Quellen.
4. **Universal Workshop:** Projektpipeline, Einheiten/Materialien, parametrisierte Geometrie, CAD-Adapter, Export/Import und Validierungsstatus.
5. **Trading Pro:** echte Broker-/Kontodaten, getrennte Analyse/Ausführung, Ordervorschau, Risikogrenzen und explizite Bestätigung.
6. **Persistent Project Memory:** Projekte, Dateien, Entscheidungen, Referenzen, Quellen und Suchindex.
7. **Automation Engine:** geplante Abläufe, Trigger, Wiederholungen, Idempotenz und sichere Abbruchpfade.
8. **Voice Interface:** Sprachdialog, Transkript, Bestätigung riskanter Aktionen und Text-Fallback.
9. **Security Center:** Authentifizierung, Rollen, Berechtigungen, Secret-Handling, Protokollierung und Datenminimierung.
10. **Self-Test & Repair:** Healthchecks, Regressionstests und Diagnoseberichte; Codeänderungen nie ohne Review.

## Qualitätsprinzipien
- Bestehende Modul-IDs, API-Verträge und Event-Handler erst nach Inventar und Kompatibilitätsprüfung ändern.
- Kein zweites Lagezentrum, keine zweite Werkstatt, keine doppelte Trading-Oberfläche.
- Keine erfundenen Live-Daten oder simulierten Kontostände als Echtgeld.
- Keine echten Orders, Datei-/Systemänderungen oder externen Freigaben ohne Autorisierung.
- Konstruktionen als Konzept, vorläufig berechnet oder fachlich validiert kennzeichnen.
- Fehlende Schlüssel/Verbindungen ehrlich als nicht verfügbar anzeigen.
- Keine kostenpflichtigen Dienste als zwingende Voraussetzung; optionale Dienste mit Kosten/Alternativen ausweisen.

## Umsetzungsreihenfolge
**A – Stabilität:** Bestandsaufnahme, Testabdeckung, Fehlerbehandlung, Konfiguration und Berechtigungen.
**B – Core:** Modell-Router, Auftragsstatus, Agentensteuerung, Projektgedächtnis und Audit.
**C – Fähigkeiten:** Lagezentrum, Werkstatt, Trading und Sprache über stabile Adapter integrieren.
**D – Autonomie:** sichere Automatisierungen, Selbstdiagnose, kontrollierte Wiederaufnahme und Fehlertests.
**E – Abnahme:** Mac-/iPhone-Tests, Browser-Regression, Sicherheit, Performance und Installation.

## Abnahmekriterien
- Alle vier Hauptbereiche öffnen bestehende Fachfunktionen; keine Duplikate oder verlorenen Funktionen.
- Text-/Sprachaufträge zeigen Status, Fehler und Ergebnis; fehlende Integrationen werden nicht vorgetäuscht.
- Modell-/Tool-Aufrufe haben Timeout, Abbruch, Fehlerbehandlung und Logs.
- Agentenaufträge sind begrenzt, reproduzierbar und einzeln prüfbar.
- Trading zeigt Datenquelle und Aktualität; Ordervorschau und explizite Bestätigung sind Pflicht.
- CAD-Ausgaben tragen Einheiten, Annahmen, Quellen und Validierungsstatus.
- Keine Secrets im Repository; Berechtigungs- und Authentifizierungstests bestehen.
- Bestehende und neue Regressionstests bestehen auf der Zielumgebung.
- Installations-/Rollback-Anleitung und Prüfprotokoll liegen vor.

## Status
Dies ist ein Architektur- und Abnahmepaket, kein bereits fertiges ausführbares Update. Produktive Übernahme erfolgt in kleinen, überprüften Code-PRs.
