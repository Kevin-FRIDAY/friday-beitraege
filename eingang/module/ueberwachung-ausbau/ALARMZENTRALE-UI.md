# FRIDAY Überwachung – Alarmzentrale UI

## Lieferumfang
- Framework-freie Web Component `<friday-alarm-center>` für Desktop und Mobilgeräte.
- Drei Ansichten: Ereignis-Timeline, Datenquellenstatus und Alarmregeln.
- Gebietsübersicht mit Aktiv/Pausiert-Zustand und letztem Prüfzeitpunkt.
- Filter nach Text, Kategorie, Gebiet und Zeitraum.
- Ereignisaktionen: gelesen markieren, Originalquelle öffnen, JSON-Export und Timeline löschen.
- Benachrichtigungen standardmäßig aus; Aktivierung erfolgt bewusst durch den Nutzer.
- Lokaler Speicher wird über `setStorageAdapter({ load, save })` injiziert.

## Einbindung
1. Modul als ES-Modul laden: `import "./alarm-center.js"`.
2. Im bestehenden Überwachungsbereich platzieren: `<friday-alarm-center></friday-alarm-center>`.
3. Vorhandene Friday-Geo-Karte optional als Element mit `slot="map"` einfügen.
4. Daten aus dem bestehenden Orchestrator mit `element.setData({ watches, events, sourceStatus, preferences })` übergeben.
5. Ereignisse müssen mindestens `id, title, category, source, sourceUrl, observedAt, fetchedAt, watchId, status` enthalten.
6. Storage-Adapter an den vorhandenen lokalen, versionierten Speicher anbinden. Keine Cloud-Synchronisierung ohne separate Zustimmung.

## Ereignisse der Komponente
- `friday-alarm-action`: Benutzeraktion mit `action` und optionaler `id`.
- `friday-alarm-state-change`: aktualisierter Zustand für den Host.

## Sicherheits- und Integrationsgrenzen
Die Komponente ruft keine Datenanbieter ab, startet keine Timer und fordert keinen Standort an. Der bestehende Friday-Orchestrator bleibt für Quellen, Rate-Limits, Caching, Zeitplanung und Normalisierung verantwortlich. Externe Links werden nur über HTTP(S) geöffnet. Texte aus Datenquellen werden escaped ausgegeben. Die Komponente führt keine Personenidentifizierung, biometrische Analyse oder heimliche Überwachung durch.

## Test
`node --test eingang/module/ueberwachung-ausbau/alarm-center.test.js`
