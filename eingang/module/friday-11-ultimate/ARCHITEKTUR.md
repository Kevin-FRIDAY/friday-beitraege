# Friday – Zielarchitektur und Integrationsregeln

## Ziel
„11/10“ ist das Produktziel, keine behauptete Messung. Friday soll schneller, verlässlicher und leistungsfähiger werden, ohne parallele Menüs oder doppelte Module zu erzeugen. Grundlage ist die echte Codebasis des Originalprojekts, nicht eine Neuimplementierung auf grüner Wiese.

## Geprüfte Ausgangsbasis
- Originalprojekt: `Kevin-FRIDAY/F.R.Ai.D.A.Y`
- Branch: `main`
- geprüfter Commit: `80d9e6ac6a10bdd1daa8af87164e3e723b012b42`
- Root-Datei `VERSION`: `9.8.1`
- Der Originalcode enthält bereits Auftragskern, Agentenleitung, Missionen, Ausbaukatalog, Lagezentrum, Werkstatt/CAD, Trading, Ollama/KI-Schwarm und Diagnose.
- Die zentrale Integrationsübersicht `server/src/mark13.js` kennzeichnet zehn Bereiche als `grundlage` und setzt `produktFreigegeben: false`. Vorhandene Dateien gelten dort ausdrücklich nicht als Beweis für Produktionsreife.

Die Details und Grenzen stehen in `BESTANDSAUFNAHME.md`.

## Verbindliche Hauptstruktur
1. **Lagezentrum** – Globus, Recherche, Dokumente, Ortskontext, öffentliche Lageinformationen sowie eigene/autorisierten Kameras.
2. **Werkstatt** – ein Einstieg für 3D/CAD, Konstruktion, Webseiten, Apps, Spiele und Projektwissen.
3. **Trading & Markt** – Marktdaten, Analyse, reale Konten und Broker.
4. **Einstellungen** – Modelle, Verbindungen, Berechtigungen, System und Darstellung.

## Gemeinsamer Friday Core
- **Auftragskern:** Text-/Sprachauftrag verstehen, Absicht und Risiko klassifizieren, Fähigkeiten auswählen, Status und Ergebnis zurückmelden.
- **Capability Registry:** vorhandene Adapter mit Version, Fähigkeiten, Verfügbarkeit, Berechtigungen und Health-Status registrieren.
- **Modell-Router:** lokales Modell (z. B. Ollama) bevorzugen, wenn es die Aufgabe erfüllt; externe Modelle nur bei aktivierter Verbindung und passender Freigabe.
- **Gedächtnis:** Projekte, Entscheidungen und Dokumente durchsuchbar mit Herkunft, Datum sowie Korrektur-/Löschmöglichkeit.
- **Agenten-Orchestrierung:** Rollen, Abhängigkeiten, Zeit-/Kostenlimits, Ergebnisprüfung, Abbruch und Wiederaufnahme.
- **Audit:** Auftrag, Quellen, Tool-Aktionen, Freigaben, Resultat und Fehler nachvollziehbar protokollieren.
- **Sicherheit:** minimale Rechte; Secrets serverseitig; keine Schlüssel im Dashboard oder Repository.

## Zehn Ausbaupakete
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

## Integrationsregeln
- Vorhandene Module zuerst verbinden und härten, nicht parallel neu bauen.
- Bestehende Modul-IDs, API-Verträge und Event-Handler erst nach Inventar und Kompatibilitätsprüfung ändern.
- Kein zweites Lagezentrum, keine zweite Werkstatt, keine doppelte Trading-Oberfläche.
- Keine erfundenen Live-Daten oder simulierten Kontostände als Echtgeld.
- Keine echten Orders, Datei-/Systemänderungen oder externen Freigaben ohne Autorisierung.
- Konstruktionen als Konzept, vorläufig berechnet oder fachlich validiert kennzeichnen.
- Fehlende Schlüssel/Verbindungen ehrlich als nicht verfügbar anzeigen.
- Keine kostenpflichtigen Dienste als zwingende Voraussetzung; optionale Dienste mit Kosten/Alternativen ausweisen.

## Umsetzungsreihenfolge
**P0 – Stabilität:** Bestandsaufnahme, Testabdeckung, Fehlerbehandlung, Konfiguration und Berechtigungen.
**P1 – Core:** Capability Registry, Auftragsstatus, Agentensteuerung, Projektgedächtnis und Audit.
**P2 – Lagezentrum:** gemeinsamer Ortsfokus und Quellen-Provenienz.
**P3 – Werkstatt:** Projekt-/CAD-Integration, Einheiten und Validierungsstatus.
**P4 – Trading:** Echtkonto-Abgleich, Ordervorschau, Freigabe und Idempotenz.
**P5 – Autonomie:** sichere Automatisierungen, Selbstdiagnose, kontrollierte Wiederaufnahme und Fehlertests.
**P6 – Abnahme:** Mac-/iPhone-Tests, Browser-Regression, Sicherheit, Performance und Installation.

## Abnahmekriterien
- Alle vier Hauptbereiche öffnen vorhandene Fachfunktionen; keine Duplikate oder verlorenen Funktionen.
- Text-/Sprachaufträge zeigen Status, Fehler und Ergebnis; fehlende Integrationen werden nicht vorgetäuscht.
- Modell-/Tool-Aufrufe haben Timeout, Abbruch, Fehlerbehandlung und Logs.
- Agentenaufträge sind begrenzt, reproduzierbar und einzeln prüfbar.
- Trading zeigt Datenquelle und Aktualität; Ordervorschau und explizite Bestätigung sind Pflicht.
- CAD-Ausgaben tragen Einheiten, Annahmen, Quellen und Validierungsstatus.
- Keine Secrets im Repository; Berechtigungs- und Authentifizierungstests bestehen.
- Bestehende und neue Regressionstests bestehen auf der Zielumgebung.
- Installations-/Rollback-Anleitung und Prüfprotokoll liegen vor.

## Status
Dieses Repository enthält ein vollständiges Analyse-, Architektur-, Sicherheits- und Abnahmepaket. Es ist kein ausführbares Friday-Update. Produktive Übernahme erfolgt in separaten, überprüften Code-PRs.
