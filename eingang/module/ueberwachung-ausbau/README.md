# FRIDAY Überwachung – Ausbau

Dieses Paket baut auf dem vorhandenen Geo-Modul in `friday-original/dashboard/geo/` sowie den bestehenden Server-Modulen für Lagebild, Satelliten, Flugzeuge und Schiffe auf. Es dupliziert diese Funktionen nicht.

## Bereits vorhanden (in der Friday-Kopie v2.10.0)

- Leaflet-Karte mit Satellit/Straße/Gelände, Ortssuche und eigener Standortfreigabe
- Eigene Marker, lokaler Browser-Speicher, GeoJSON-Import/-Export
- NASA-GIBS/MODIS-Historienebene (mittlere/grobe Auflösung; kein Live-Satellitenbild)
- OSM-Infrastruktur und USGS-Erdbeben-Overlay
- Kartenvergleich, Distanzmessung und 3D-Globus
- Lokaler manueller Bildvergleich
- Separate Datenmodule für öffentliche Flugzeug- und Schiffspositionen

## Ausbauziele

1. **Gebiets-Wache:** Nutzer zeichnet Polygon oder Radius, benennt und speichert das Gebiet lokal. Pro Gebiet werden Datenquellen, Aktualisierungsintervall und Benachrichtigungen explizit aktiviert.
2. **Ereignis-Timeline:** Neue/geänderte/entfernte öffentliche Ereignisse als zeitliche Liste, mit Quellzeit und Abrufzeit.
3. **Vorher/Nachher:** Ereignis-Snapshots und Geodaten vergleichen; Änderungen nur melden, wenn beide Datensätze valide und zeitlich vergleichbar sind.
4. **Quellen-Transparenz:** Quelle, Lizenz, Abrufzeit, Datenzeit, Aktualität, räumliche Abdeckung und bekannte Grenzen sichtbar machen.
5. **Analysewerkzeuge:** GeoJSON-Prüfung, Punkt-in-Gebiet, Entfernung, Flächenberechnung und Export.
6. **Lokale KI-Erweiterung:** Vision-Modelle optional über lokale Ollama-/Friday-Vision-Schnittstelle; Bilddaten standardmäßig lokal, kein Upload.
7. **Daten-Dashboard:** Kartenlayer, Ereignis-Timeline, gespeicherte Gebiete, Quellenstatus und Export auf Desktop und Mobilgeräten responsiv.
8. **Benachrichtigungen:** Opt-in, pausierbar, Deduplizierung, Ruhezeiten und klare Quellenangabe.

## Geplante Datenadapter

Nur öffentliche/offizielle Schnittstellen bzw. bereits vorhandene Adapter verwenden:
- USGS Earthquake GeoJSON
- NASA EONET (Naturereignisse)
- GDACS (Katastrophenmeldungen; Nutzungsbedingungen und Abruflimits beachten)
- NASA GIBS (Bildkacheln; keine hochauflösende Echtzeitbeobachtung)
- OpenStreetMap/Overpass (Infrastruktur; Rate-Limits und Attribution beachten)
- GDELT (öffentliche Nachrichtenereignisse; Ergebnisse als Meldungen, nicht als verifizierte Tatsachen kennzeichnen)
- Bereits vorhandene Flugzeug-/Schiffsadapter in Friday

Jeder Adapter muss Timeouts, Cache, Rate-Limit-Behandlung, Quellenhinweis und Fehlerstatus bereitstellen. API-Schlüssel gehören ausschließlich in lokale Umgebungsvariablen und niemals in Beiträge.

## Technische Hilfsfunktionen

`geo-analyse.js` ist absichtlich unabhängig von UI, Netzwerk und Dateisystem. Dadurch lässt es sich testen und in die vorhandene Server-/Dashboard-Architektur integrieren, ohne neue Pakete zu benötigen.

## Integrationsreihenfolge

- Phase 1: Hilfsfunktionen + Tests übernehmen.
- Phase 2: Gebiets-Watchlisten lokal speichern und in Geo-Karte zeichnen.
- Phase 3: vorhandene öffentliche Quellen auf ein einheitliches Ereignisschema abbilden.
- Phase 4: Timeline, Deltas und Benachrichtigungen mit Opt-in ergänzen.
- Phase 5: lokalen Vision-Adapter anbinden und Bildvergleich mit klarer Unsicherheitsanzeige erweitern.
- Phase 6: Desktop-/Mobiltests, Datenschutzprüfung, Rate-Limit- und Offline-Tests.

## Datenmodell für öffentliche Ereignisse

```js
{
  id: "provider:stable-id",
  source: "USGS",
  sourceUrl: "https://...",
  observedAt: "ISO-8601 oder null",
  fetchedAt: "ISO-8601",
  title: "Ereignisbezeichnung",
  category: "earthquake | weather | infrastructure | flight | vessel | news",
  point: { lat: 0, lon: 0 },
  properties: {},
  license: "Quellenlizenz/Attribution",
  confidence: "provider-reported | derived | unknown"
}
```

Die Datenstruktur enthält keine Personenprofile oder biometrischen Merkmale.


## Gebiets-Wache und Alarmzentrale (Kernlogik ergänzt)

Zusätzlich liegen jetzt `watch-engine.js`, `watch-engine.test.js` und `ALARMZENTRALE-INTEGRATION.md` bei:
- Nutzerdefinierte Polygon-Gebiete prüfen öffentliche Ereignispunkte.
- Optionale Kategorienfilter und bekannte Ereignis-IDs verhindern doppelte Treffer.
- Alarmobjekte entstehen nur bei ausdrücklich aktivierten Benachrichtigungen.
- Ein injizierter Speicheradapter ermöglicht lokale Watchlisten ohne fest verdrahtete Cloud.
- Integration der Abrufintervalle bleibt Aufgabe des bestehenden Friday-Orchestrators; kein unkontrolliertes Polling.


## Alarmzentrale – UI-Komponente ergänzt

Mit `alarm-center.js` liegt jetzt eine responsive, framework-freie Web Component `<friday-alarm-center>` bei. Sie bietet Ereignis-Timeline, Filter, Gebietsstatus, Quellenstatus, Benachrichtigungs-Opt-in, JSON-Export und Aktionen zum Lesen/Pausieren/Löschen. Die bestehende Karte und der Friday-Orchestrator werden über dokumentierte Schnittstellen eingebunden; die Komponente startet selbst keine Datenabrufe und keine Timer.

Einbindung und Events: siehe `ALARMZENTRALE-UI.md`. Tests: `alarm-center.test.js`.


## Automatische Flughafen-Analyse ergänzt

Mit `airport-intelligence.js`, `airport-intelligence.test.js` und `FLUGHAFEN-AUTOMATIK.md` ist ein eigener Dossier-Workflow vorbereitet. Natürliche Flughafen-Sprachbefehle und IATA-/ICAO-Codes werden erkannt; ein injizierter Daten-Orchestrator liefert Stammdaten, Bahndaten und lizenzierte Bilder. Das Dossier enthält Runway-Maße, Karte, Bildgalerie/-vergleich, öffentliche Einrichtungen sowie Quellen- und Aktualitätshinweise. Ohne Provider werden keine Daten erfunden. Die echte Provider- und Dashboard-Anbindung bleibt Integrationsschritt im Friday-Host.
