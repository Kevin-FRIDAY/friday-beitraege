# FRIDAY 11.0 – Prüf- und Abnahmeplan

## 1. Bestand und Kompatibilität
- Inventar aller Dashboard-Module, IDs, Event-Handler, API-Routen und Konfigurationen.
- Jedes vorhandene Modul genau einem der vier Hauptbereiche zuordnen.
- Nachweis, dass kein bisheriger Einstieg oder Funktionsaufruf verloren geht.
- Auf doppelte Lagezentren, Werkstätten, Trading-Ansichten und parallele Zustandsquellen prüfen.

## 2. Core und Agenten
- Routing mit gültigem, unbekanntem und mehrdeutigem Auftrag.
- Modell nicht erreichbar, Timeout, Rate-Limit, leere Antwort und fehlerhafte Tool-Ausgabe.
- Agentenauftrag mit Abhängigkeiten, Abbruch, Wiederaufnahme und Teilergebnis.
- Kosten-/Zeitlimits und Protokollierung nachweisen.
- Dokumente/Webinhalte dürfen keine Systemanweisungen überschreiben.

## 3. Lagezentrum
- Quellenstatus, Aktualisierungszeit und Herkunft anzeigen.
- Fehlende Live-Quelle führt zu „nicht verbunden“, niemals zu simulierten Live-Daten.
- Karten-/Globusnavigation erhält Suchbegriff, Ort und Dokumentkontext.
- Kamerafunktionen nur für eigene oder ausdrücklich autorisierte Quellen.

## 4. Werkstatt
- Maßeinheiten, Materialannahmen und Koordinatensysteme sichtbar machen.
- Export-/Import-Rundlauf für unterstützte Formate.
- Geometrie- und Kollisionsprüfungen einschließlich Negativtests.
- Konzeptmodell, Vorberechnung und fachlich validiertes Ergebnis unterscheiden.
- Keine statische/baurechtliche Freigabe ohne geeignete Solver und unabhängige Fachprüfung.

## 5. Trading
- Broker von Marktanalyse und UI trennen.
- Kontostände/Positionen nur aus real verbundener Quelle mit Zeitstempel.
- Keine Paper-Werte als Echtgeld.
- Ordervorschau, Risikoprüfung, Limitprüfung und explizite Nutzerfreigabe.
- Testmodus darf niemals unbemerkt echte Orders senden.

## 6. Sicherheit und Datenschutz
- Authentifizierung, Rollen und Berechtigungen für jede schreibende Route.
- Secrets serverseitig halten und in Logs maskieren.
- CSRF-/Origin-/Input-Validierung gemäß vorhandener Architektur.
- Keine versteckten Netzwerkzugriffe, Tracker oder Fremdzugriffe.
- Auditprotokoll enthält Aktionen, Ergebnis, Quelle und Freigabe, aber keine Secrets.

## 7. Plattform und Release
- Node-Tests und Server-Regression.
- Browser-Smoke-Test auf Mac und iPhone-Breakpoints.
- Offline-/fehlende-Key-/fehlende-Berechtigungstests.
- Startzeit, UI-Reaktionszeit, Speicherverbrauch und lange Agentenjobs messen.
- Installations-, Update- und Rollback-Test.
- Abschlussprotokoll mit bestanden/fehlgeschlagen/offen; keine 11/10-Aussage ohne Nachweise.

## Freigaberegel
Erst nach bestandenem Testlauf und ausdrücklicher Freigabe des Projektinhabers darf eine Änderung aus dem Beitragsrepo in das Hauptprojekt übernommen.
