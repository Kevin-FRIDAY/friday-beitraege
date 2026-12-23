# PATCH-004 – Globus-Aktionskette und Dashboard-Integration

## Ziel
Die vorhandenen Lagezentrum-Funktionen über den tatsächlichen Weg Sprachbefehl → Server-Aktion → Dashboard → Datenroute nachvollziehen. Keine neue Oberfläche und keine Parallelmodule erzeugen.

## Geprüfte Quellstellen
- `dashboard/index.html` – Script-Reihenfolge
- `dashboard/command-lage.js` – Lagezentrum-Command-Center und Kamera-Kacheln
- `dashboard/globus-fokus.js` – Verarbeitung von `friday-aktionen`
- `dashboard/lage-ebenen.js` – Ebenen-Aktionen
- `dashboard/livecams.js` – Kamera-Aktionen
- `dashboard/flugzeuge.js`, `schiffe.js`, `satelliten.js` – spezialisierte Globus-Schichten
- `dashboard/lagezentrum.js` – Globus-Grundfläche und ältere Fallback-Aufrufe
- `server/src/index.js`, `globus-fokus.js`, `flugzeuge.js`, `ships.js`, `satelliten.js`, `livecams.js` – API-Routen

## Bestätigter Ablauf

### 1. Script-Aufbau
Das Dashboard lädt zuerst `lagezentrum.js` und später die spezialisierten Layer:
- `globus-leinwand.js`
- `satelliten.js`
- `schiffe.js`
- `flugzeuge.js`
- `lage-ebenen.js`
- `livecams.js`
- `globus-fokus.js`

Die spezialisierten Module registrieren ihre öffentlichen Objekte auf `window.FridaySatelliten`, `window.FridaySchiffe`, `window.FridayFlugzeuge` bzw. `window.FridayLiveCams`. Die Grundkarte prüft diese Objekte und verwendet ältere regionale Routen nur als Fallback. Das ist eine bewusste Kompatibilitätsschicht, nicht automatisch ein zweites aktives Datenlayer.

### 2. Gemeinsamer Aktionsbus
Der Server liefert Aktionen, die das Dashboard als `friday-aktionen` verarbeitet. Die Fokussteuerung wertet u. a. aus:
- `fokus:satelliten`, `fokus:schiffe`, `fokus:flugzeuge`
- `fokus:erdbeben`, `fokus:feuer`, `fokus:vulkane`, `fokus:unwetter`
- `fokus:ueberwachung`, `fokus:ort:<jobId>`, `fokus:vergleich:<tage>`
- `dok:ort:...` und `dok:...`

Die spezialisierten Module reagieren auf denselben Aktionsbus. Dadurch kann Friday den Globus öffnen, eine Ebene isolieren, ein Objekt auswählen oder eine öffentliche Kamera einblenden, ohne pro Bereich eine eigene Weltansicht aufzubauen.

### 3. Bestehende Datenwege
| Ebene | Dashboard-API | Server-Route |
|---|---|---|
| Flugzeuge weltweit | `/api/flugzeuge` | `flugzeugeRouten` |
| Flugzeuge nah | `/api/flugzeuge/nah` | `flugzeugeRouten` |
| Schiffe weltweit | `/api/schiffe` | `schiffeRouten` |
| Satelliten | `/api/satelliten` | `satellitenRouten` |
| Öffentliche Kameras | `/api/livecams`, `/api/livecams/kamera/:id`, `/api/livecams/runde` | `livecamsRouten` |
| Ort / Dossier | `/api/dossier/job/:id`, `/api/fokus/ort/:dossierId` | `dossierRouten`, `globusFokusRouten` |
| Historische Bildstände | `/api/wayback` | `waybackRouten` |
| Öffentliche Akten | `/api/amtsdokumente` und Folgeaktionen | `amtsdokumenteRouten` |

## Befunde

### A. Legacy-Routen nicht blind entfernen
`dashboard/lagezentrum.js` enthält ältere Fallback-Aufrufe für regionale Flugzeuge und Schiffe (`/api/lage-flug`, `/api/lage-schiffe`). Wenn die spezialisierten Module registriert sind, beenden die Fallback-Funktionen frühzeitig. Das ist aktuell kompatibel. Ein Entfernen der Routen sollte erst nach Prüfung externer/älterer Clients und mit Vertragstests erfolgen.

### B. Akten-Folgefrage bleibt ein echter Race-Case
Der Serverzustand kann bereits eine `jobId` besitzen, während das Dossier noch lädt. Der aktuelle Hauptzweig der Akten-Folgefrage prüft nur bereits gespeicherte Akten bzw. einen bereits bekannten Ortsnamen. Patch 002 ergänzt das Warten auf das laufende Dossier und die anschließende Aktenauflösung. Patch 002 muss im Originalprojekt angewendet und dort getestet werden, bevor der Fehler als behoben gilt.

### C. Öffentliche Daten sind nicht gleich vollständige Echtzeit-Abdeckung
- Flugzeugdaten zeigen nur Luftfahrzeuge mit empfangenen ADS-B-Signalen.
- AIS-Schiffsabdeckung ist abhängig von Empfangsnetz und Schlüssel; auf hoher See lückenhaft.
- Satellitenpositionen werden aus öffentlichen Bahndaten berechnet, nicht als Live-Kamera erfasst.
- Live-Kameras sind öffentliche Verkehr-/Umweltquellen und können offline sein.
- Wayback-Bildstände sind historische Aufnahmen mit Metadaten, keine Live-Satellitenbilder.

## Abnahme-Testfälle für den Mac/iPhone-Test
1. Dashboard öffnen: keine JavaScript-Fehler, Globus und Grundebenen erscheinen.
2. „Zeig mir Flugzeuge“: nur Flugzeug-Ebene aktiv; Datenstand und Fehlerzustand sichtbar.
3. „Zeig mir Schiffe“: nur Schiffs-Ebene aktiv; bei fehlendem AIS-Schlüssel klare Statusanzeige statt erfundener Daten.
4. „Zeig mir Satelliten“: Katalog laden, Filter und Objekt-Steckbrief funktionieren.
5. „Zeig mir Live-Kameras“: öffentliche Kamerapunkte laden; Kamera offline → klare Meldung/Wechsel, kein privater Stream.
6. „Zeig mir Dokumente zum World Trade Center“: Dossier, Ortsfokus und öffentliche Dokumente; danach „Zeig mir die Akten“ unmittelbar während des Ladens.
7. Globus schließen und erneut öffnen: Timer/Layer stoppen bzw. wieder starten; keine doppelten Canvas-/Event-Handler.
8. Jede Datenquelle offline simulieren: andere Ebenen bleiben bedienbar und Friday behauptet keine erfolgreichen Daten.

## Status
Statische Quellcodeprüfung; keine Mac-/iPhone-Ausführung und kein Live-Datencheck. Der Bericht ist ein Integrations- und Abnahmeplan, kein bestandener End-to-End-Test. Noch keine Änderungen am Original-Repository.