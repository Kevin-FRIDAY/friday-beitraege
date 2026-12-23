# Friday – Prüf- und Abnahmeplan

## 0. Regeln
- Geprüfte Quellbasis: Originalprojekt `Kevin-FRIDAY/F.R.Ai.D.A.Y`, `main`, Commit `80d9e6ac6a10bdd1daa8af87164e3e723b012b42`, Root-Version `9.8.1`.
- Tests auf dem tatsächlichen PR-Head ausführen; alte grüne CI-Läufe sind kein Nachweis für neue Commits.
- `bestanden`, `fehler` und `übersprungen` strikt trennen. Übersprungen zählt nie als bestanden.
- Für jeden Test Ergebnis, Commit, Node-/OS-Version, Dauer und relevante Konfiguration protokollieren. Keine Secrets protokollieren.

## 1. Vorhandene Testbefehle
Aus dem Ordner `server/`:

```bash
npm ci
npm run test:mark13
npm run test:news
npm run test:trading
npm test
```

Laut `server/package.json`:
- `test:mark13` prüft Integrationsstatus und Sicherheitsinvarianten.
- `test:news` startet die Lagezentrumtests.
- `test:trading` prüft Trading und Trading-Suite.
- `test` führt alle `src/*.test.js`-Tests aus.

Weitere gezielte Tests im Originalprojekt umfassen Konstruktion, CAD-Worker, Agenten/Missionen, Globus, Dossiers, Livecams und Revolut-X-Bot-Simulation. Die exakten Skripte des jeweiligen Unterprojekts sind vor Ausführung aus dessen `package.json` zu lesen; keine Skriptnamen raten.

## 2. Bestand und Kompatibilität
- Inventar aller Dashboard-Module, IDs, Event-Handler, API-Routen und Konfigurationen.
- Jedes vorhandene Modul genau einem der vier Hauptbereiche zuordnen.
- Nachweis, dass kein bisheriger Einstieg oder Funktionsaufruf verloren geht.
- Auf doppelte Lagezentren, Werkstätten, Trading-Ansichten und parallele Zustandsquellen prüfen.
- Root-`VERSION` und interne Modulversionskommentare auf eine verbindliche Release-Regel abgleichen.

## 3. Core und Agenten
- Routing mit gültigem, unbekanntem und mehrdeutigem Auftrag.
- Modell nicht erreichbar, Timeout, Rate-Limit, leere Antwort und fehlerhafte Tool-Ausgabe.
- Agentenauftrag mit Abhängigkeiten, Abbruch, Wiederaufnahme und Teilergebnis.
- Kosten-/Zeitlimits und Protokollierung nachweisen.
- Drei aufeinanderfolgende Agentenfehler lösen die konfigurierte Pause aus.
- Dokumente/Webinhalte dürfen keine Systemanweisungen überschreiben.
- Toolfehler dürfen nie als erledigter Auftrag dargestellt werden.

## 4. Lagezentrum
- Quellenstatus, Aktualisierungszeit und Herkunft anzeigen.
- Fehlende Live-Quelle führt zu „nicht verbunden“, niemals zu simulierten Live-Daten.
- Karten-/Globusnavigation erhält Suchbegriff, Ort und Dokumentkontext.
- Orts-/Objektfokus bleibt beim Wechsel zwischen Recherche, Dossier und Globus erhalten.
- Historische und aktuelle Medien sind mit getrennten Zeitständen gekennzeichnet.
- Kamerafunktionen nur für eigene oder ausdrücklich autorisierte Quellen.
- Netzwerkfehler, leere Feeds und veraltete Daten als solche anzeigen.

## 5. Werkstatt
- Maßeinheiten und Koordinatensysteme sind in jedem Schritt eindeutig.
- Export-/Import-Rundlauf für unterstützte Formate.
- Geometrie- und Kollisionsprüfungen einschließlich Negativtests.
- CAD-Worker-Abbruch, Timeout, beschädigte Eingabe und Wiederaufnahme testen.
- Konzeptmodell, Vorberechnung und fachlich validiertes Ergebnis unterscheiden.
- Keine statische/baurechtliche Freigabe ohne geeignete Solver und unabhängige Fachprüfung.

## 6. Trading
- Broker von Marktanalyse und UI trennen.
- Kontostände/Positionen nur aus real verbundener Quelle mit Zeitstempel.
- Keine Paper-Werte als Echtgeld.
- Ordervorschau, Risikoprüfung, Limitprüfung und explizite Nutzerfreigabe.
- Testmodus darf niemals unbemerkt echte Orders senden.
- Veraltete Quotes, falsche Währung, ungültige Mengen und fehlende Kontodaten blockieren.
- Timeout/unklarer Brokerstatus führt zu Statusabgleich statt automatischer Wiederholung.
- Kauf/Verkauf, Gebühren, Rundung und Tagesverlustgrenzen mit Negativtests abdecken.

## 7. Sicherheit und Datenschutz
- Authentifizierung, Rollen und Berechtigungen für jede schreibende Route.
- Secrets serverseitig halten und in Logs maskieren.
- CSRF-/Origin-/Input-Validierung gemäß vorhandener Architektur.
- Keine versteckten Netzwerkzugriffe, Tracker oder Fremdzugriffe.
- Auditprotokoll enthält Aktionen, Ergebnis, Quelle und Freigabe, aber keine Secrets.
- Widerruf von Provider-/Geräteberechtigungen beendet oder blockiert Folgeaktionen.
- Prompt-Injection in Dokumenten, Webseiten und Agentenausgaben testen.

## 8. Plattform und Release
- Node-Tests und Server-Regression.
- Browser-Smoke-Test auf Mac und iPhone-Breakpoints.
- Offline-/fehlende-Key-/fehlende-Berechtigungstests.
- Startzeit, UI-Reaktionszeit, Speicherverbrauch und lange Agentenjobs messen.
- Native CAD, Kamera, Beamer und Gerätefunktionen auf echter Zielhardware prüfen.
- Installations-, Update- und Rollback-Test.
- Abschlussprotokoll mit bestanden/fehlgeschlagen/offen; keine 11/10-Aussage ohne Nachweise.

## Freigaberegel
Erst nach bestandenem Testlauf und ausdrücklicher Freigabe des Projektinhabers darf eine Änderung aus dem Beitragsrepo in das Hauptprojekt übernommen werden. Dieses Dokument selbst führt keine produktive Änderung aus.


## Ergänzung: Regressionstest für den Auftragskern (PATCH-001)

Nach Anwendung des Patches im Originalprojekt:

```bash
cd server
node --test src/auftragskern.test.js
npm test
```

Erwartete Fälle:
- Explizites Fehlerfeld plus `content: []` → `fehler`.
- Explizites Fehlerfeld plus gefülltes `content` → `fehler`.
- `ok: false` plus `content` → `fehler`.
- `wartet_auf_freigabe` plus `content` → `wartet`.
- Erfolgreiches `content`-Array → `ok`.
- Ein fehlgeschlagenes passendes Werkzeug erfüllt den Auftrag nicht.

Diese Tests sind beigefügt, aber noch nicht im Originalprojekt ausgeführt. Die Vorprüfung dieses Beitrags-Repositories führt eingereichten Code absichtlich nicht aus.
