# Friday – technische Bestandsaufnahme als Ausgangspunkt

## Quelle und Stichtag
- Geprüftes Quellprojekt: `Kevin-FRIDAY/F.R.Ai.D.A.Y`
- Quell-Branch: `main`
- Quell-Commit: `80d9e6ac6a10bdd1daa8af87164e3e723b012b42`
- Root-Version aus `VERSION`: `9.8.1`
- Dieses Dokument ist eine statische GitHub-Codeprüfung. Es ist kein lokaler Build und kein erneuter Hardwaretest.

## Verbindliche Befunde

| Bereich | Im Originalcode nachgewiesen | Was daraus NICHT folgt |
|---|---|---|
| Auftragskern | `server/src/auftragskern.js` erkennt Auftragsarten und prüft Werkzeugergebnisse. | Nicht jeder denkbare Sprachauftrag ist bereits abgedeckt. |
| Agenten | `server/src/agentenleitung.js` enthält Berichtskontrolle, Kennzahlen, Auto-Pause und eigene Agenten. `missionen.js` und `grossauftrag.js` ergänzen Missionen und Großaufträge. | Keine unbegrenzte oder fehlerfreie autonome Ausführung. |
| Ideen-/Ausbaukatalog | `server/src/friday-ausbau.js` gleicht Vorschläge gegen vorhandene Module ab. Der Quellkommentar sagt ausdrücklich: Friday baut sich nicht selbst um. | Kein selbstständiger Produktions-Codeumbau. |
| Lagezentrum | `server/src/lagezentrum.js`, `dossier.js`, `satelliten.js`, `flugzeuge.js`, `ships.js`, `livecams.js`, `wayback.js`, `globus-fokus.js` und Dashboard-Globusdateien sind vorhanden. | Nicht jede Quelle ist live, lückenlos, aktuell oder auf jedem Gerät verfügbar. |
| Werkstatt/CAD | `server/src/konstruktion.js`, `bauwerke.js`, `objektfamilien.js`, `werkstatt.js`, `engine3d.js` und `mac-agent/native-cad/` sind vorhanden. | Vorhandene Geometrie ist nicht automatisch eine geprüfte Fertigungs- oder Statikkonstruktion. |
| Trading | `server/src/trading-suite.js` enthält provider-neutrale Kursnormalisierung, Risikoprüfung, Alerts und SMA-Backtest. Der Dateiheader sagt: keine Netzwerkzugriffe und keine echten Orders. | Keine Freigabe zur Echtgeld-Automatik. Broker-Orderausführung bleibt separat zu prüfen und freizugeben. |
| Lokale KI | `server/src/ollama.js` und `ki-schwarm.js` sind vorhanden. | Verfügbarkeit, Modellqualität und Offline-Abdeckung hängen von Gerät, Modell und Konfiguration ab. |
| Diagnose | `systemarzt.js`, `syscheck.js`, `funktionstest.js` und `testlabor.js` sind vorhanden. | Ein vorhandener Selbsttest ersetzt keine vollständige Plattform- und Sicherheitstestung. |

## Zentrale Statusquelle
`server/src/mark13.js` ist besonders wichtig:
- Es beschreibt ausdrücklich, dass vorhandene Dateien nur eine Grundlage belegen, nicht Produktionsreife.
- Die zehn Integrationsbereiche werden mit Status `grundlage` ausgewiesen.
- `produktFreigegeben` ist `false`.
- Echtgeld-Automatik, biometrische Identifizierung und kritische Aktionen ohne Freigabe sind standardmäßig deaktiviert.

Damit ist der richtige nächste Schritt keine Neuerfindung aller Module, sondern eine überprüfte Verbindung und Abnahme der bestehenden Bausteine.

## Bestehende Teststruktur
In `server/package.json` sind vorhanden:
- `npm test` – alle Servertests unter `server/src/*.test.js`
- `npm run test:mark13` – Status- und Sicherheitsvertrag
- `npm run test:news` – Lagezentrumtests
- `npm run test:trading` – Trading- und Trading-Suite-Tests

Zusätzliche gezielte Tests existieren unter anderem für Konstruktion, CAD-Worker, Agenten, Missionen, Globus, Dossiers, Livecams und Revolut-X-Bot-Simulation.

## Risiken / offene Nachweise
1. Root-`VERSION` ist `9.8.1`; Modulkommentare enthalten teilweise deutlich andere interne Versionsnummern. Vor einem Release muss geklärt werden, welche Versionsquelle verbindlich ist.
2. Die Integrationsübersicht markiert die zehn Bereiche noch als Grundlage.
3. Der Trading-Kern und die Broker-Ausführung müssen als getrennte Vertrauenszonen behandelt werden.
4. Native CAD-, Kamera-, Beamer- und Gerätefunktionen brauchen Tests auf realer Zielhardware.
5. Die GitHub-Codeprüfung kann weder lokale Schlüssel/Verbindungen noch die konkrete Installation auf Mac und iPhone verifizieren.

## Ergebnis
Die Grundlage ist umfangreich. Der größte Hebel liegt in Integrationsverträgen, Fehler-/Statusdurchgängigkeit, Sicherheitsgrenzen und reproduzierbarer Abnahme – nicht in einer zweiten Implementierung derselben Module.
