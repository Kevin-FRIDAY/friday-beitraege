# Öffentliche Datenquellen – FRIDAY Immersive Projection

## Grundsatz

„Öffentlich auffindbar“ bedeutet nicht automatisch „frei, dauerhaft, ohne Schlüssel und ohne Nutzungsbedingungen verwendbar“. Friday übernimmt Daten nur, wenn Herkunft, Lizenz, Attribution, Zugriff, Aktualisierungsstand und zulässiger Verwendungszweck geklärt sind. Es gibt keine einzelne Quelle, die sämtliche öffentlichen Informationen weltweit vollständig enthält.

Jeder Datenadapter muss diese Metadaten liefern:

- Anbieter und Original-Datensatz
- Lizenz und vorgeschriebene Attribution
- Datenstand / Zeitstempel und erwartete Aktualisierung
- räumliche Abdeckung und Koordinatenreferenzsystem
- API-Endpunkt, Authentifizierung und Quoten
- Datenqualität, Genauigkeit und bekannte Lücken
- Cache-/Rate-Limit-Regeln und Offline-Fallback
- Status: integriert, optional, geplant, nicht verfügbar oder gesperrt

## Datenquellen und Integrationsstatus

| Bereich | Öffentliche Quelle | Mögliche Inhalte | Status in diesem Beitrag |
|---|---|---|---|
| 3D-Globus / Gelände | CesiumJS + Cesium World Terrain über Cesium ion | Globale Geländeoberfläche, WGS84-Globus | Optionaler Online-Adapter vorbereitet; Token erforderlich, noch nicht live verifiziert |
| 3D-Gebäude weltweit | Cesium OSM Buildings | Gebäudegeometrie und verfügbare Objektmetadaten | Optionaler Online-Adapter vorbereitet; Token und OSM-Attribution erforderlich |
| Straßen / POIs / Infrastruktur | OpenStreetMap | Straßen, Wege, Plätze, POIs und viele Infrastruktur-Tags | Optional über Cesium OSM Buildings für 3D-Gebäude; lokaler GeoJSON-LineString-Import für Nutzerdateien; kein allgemeiner OSM-Abfragedienst |
| Satellitenbilder / Erdbeobachtung | Copernicus Data Space Ecosystem (Sentinel, STAC, OData, Sentinel Hub) | Satellitenbilder, Zeitreihen, Vegetation, Landnutzung und Umweltindikatoren | Geprüfte Integrationsquelle; Adapter noch nicht implementiert |
| Berlin-Geodaten | Geoportal Berlin / FIS-Broker | Fachkarten, Verwaltungs- und Geodaten über WMS/WFS/CSW | Geprüfte Schnittstellen; Layer-Auswahl und Rechteprüfung noch offen |
| Deutschlandweite Open-Data-Suche | GovData / CKAN / SPARQL / DCAT-AP.de | Metadaten zu Daten von Bund, Ländern und Kommunen | Katalogquelle dokumentiert; Suchadapter noch nicht implementiert |
| Wetter / Klima | Deutscher Wetterdienst (DWD Open Data) | Warnungen, Beobachtungen, Radar, Modellvorhersagen und Klimadaten | Quelle dokumentiert; Adapter und Aktualisierungsregeln noch offen |
| Berliner Verkehr | Verkehrsinformationszentrale Berlin (VIZ) und Open-Data-Portal Berlin | Verkehrslage, Baustellen, Sperrungen und Störungen | Quelle dokumentiert; API-/Feed-Endpunkte und Nutzungsbedingungen vor Implementierung einzeln prüfen |
| Flughafen / Luftfahrt | Flughafenbetreiber, öffentliche Geodaten und OSM | veröffentlichte Anlagenangaben, Bahnen, Gebäude und Infrastruktur | BER-Bahndaten im lokalen Schema; präzise Geometrie und Live-Betriebsdaten nicht angebunden |
| Umwelt / Wasser / Lärm | BKG, Landesumweltämter, GovData und Copernicus | Schutzgebiete, Gewässer, Höhen, Lärm- und Umweltmessdaten | Datenkatalog-Integration geplant; je Datensatz eigene Lizenz-/Qualitätsprüfung |
| Nachrichten / Ereignisse | Offizielle Behördenfeeds und lizenzierte RSS-/Mediendienste | Veröffentlichte Meldungen, Warnungen und Ereignisse | Nicht verbunden; Volltexte, Bilder und Videos nur bei entsprechender Lizenz |
| Markt / Wirtschaft | Börsenplätze und lizenzierte Datenanbieter | Kurse, Indizes, Fundamentaldaten und Unternehmensmeldungen | Separater Marktadapter erforderlich; „öffentlich sichtbar“ ist keine automatische Weiterverwendungslizenz |

## Verifizierte technische Hinweise

### Cesium

- CesiumJS ist Open Source unter Apache 2.0.
- CesiumJS kann 3D Tiles und weitere Geodatenformate darstellen.
- Cesium World Terrain und Cesium OSM Buildings werden über Cesium ion gestreamt und benötigen ein gültiges Zugriffstoken sowie die jeweiligen Asset-Berechtigungen.
- Cesium OSM Buildings basiert auf OpenStreetMap, umfasst laut Anbieter mehr als 350 Millionen Gebäude und wird quartalsweise aktualisiert. Nicht jedes Gebäude besitzt vollständige Attribute.
- Erforderliche Attribution: © OpenStreetMap contributors.
- Das Token darf nicht in GitHub, HTML/JavaScript, Screenshots, Logs oder localStorage abgelegt werden. In diesem Prototyp wird es nur nach bewusster Eingabe im Arbeitsspeicher der Seite gesetzt.

Offizielle Dokumentation:
- https://cesium.com/platform/cesiumjs/
- https://cesium.com/platform/cesium-ion/content/cesium-osm-buildings/
- https://cesium.com/learn/cesiumjs-learn/cesiumjs-terrain/
- https://cesium.com/downloads/

### OpenStreetMap

- OSM-Daten stehen unter der ODbL; Attribution und Lizenzpflichten beachten.
- Öffentliche Overpass-Server sind keine unbegrenzte Produktions-API. Abfragen müssen sparsam, zwischengespeichert und begrenzt werden.
- Für häufige oder großflächige Nutzung sind regionale Extrakte, ein eigener Server oder ein vertraglich geeigneter Anbieter zu prüfen.
- Tile-Server-Nutzungsbedingungen sind von der Datenlizenz zu unterscheiden.

Offizielle Hinweise:
- https://www.openstreetmap.org/copyright
- https://wiki.openstreetmap.org/wiki/Overpass_API
- https://operations.osmfoundation.org/policies/api/

### Berlin und Deutschland

- Der FIS-Broker stellt Geodaten über standardisierte WMS- und WFS-Dienste bereit; nicht jeder Datensatz hat dieselben Rechte oder Aktualisierungsintervalle.
- GovData ist ein Metadatenkatalog. Die eigentlichen Datensätze liegen bei den jeweiligen Behörden und Datenbereitstellern.
- DWD Open Data enthält Wetter-, Radar-, Warn- und Klimadaten. Produktbeschreibung, Zeitstempel, Messqualität und Format müssen pro Datensatz berücksichtigt werden.
- VIZ Berlin veröffentlicht Verkehrsinformationen; die Verfügbarkeit einzelner Feeds und die Aktualität sind vor dem produktiven Abruf zu prüfen.

Offizielle Einstiege:
- https://fbinter.stadt-berlin.de/
- https://www.govdata.de/
- https://www.govdata.de/sparql-assistent
- https://opendata.dwd.de/
- https://viz.berlin.de/
- https://daten.berlin.de/

### Satelliten und Erdbeobachtung

- Copernicus Data Space bietet Katalog- und Zugriffs-APIs wie STAC, OData, Sentinel Hub und openEO.
- Datenabdeckung, Auflösung, Aufnahmezeitpunkt, Wolkenbedeckung und Nutzungsbedingungen müssen sichtbar sein.
- Satellitenbilder sind nicht automatisch Live-Bilder; die Aufnahmezeit ist ein Pflichtfeld.

Offizielle Einstiege:
- https://dataspace.copernicus.eu/analyse/apis
- https://documentation.dataspace.copernicus.eu/APIs.html

## Verbindliche Qualitätsregeln

1. Keine erfundenen Koordinaten, Gebäudehöhen, Maße oder Ereignisse.
2. Keine Vermischung von Live-Daten, historischen Daten und Demo-Platzhaltern.
3. Jede Ebene zeigt Quelle und Datenzeitpunkt.
4. Unbekannte oder fehlende Werte bleiben als unbekannt markiert.
5. WMS/WFS/3D-Tiles werden mit CRS, Einheiten und Höhenbezug geprüft.
6. Bei HTTP 429, 5xx, Timeout oder abgelaufenen Tokens: begrenzt erneut versuchen und dann sauber auf Offline-Vorschau zurückfallen.
7. Keine Endlosschleifen oder ungedrosselte Hintergrundabfragen.
8. Jede Quelle kann unabhängig deaktiviert werden.
9. Lizenz und Attribution müssen auch bei Projektion sichtbar bleiben.
10. Ein erfolgreicher Download gilt nicht als Qualitätsprüfung des Datensatzes.

## Neu implementierter lokaler Importpfad

Die Universal-Werkstatt kann GeoJSON-LineStrings lokal aus einem eingefügten Text einlesen. WGS84-Koordinaten werden plausibilisiert und die Linienlänge mit einer Haversine-Näherung auf dem mittleren Erdradius berechnet. Die Länge dient ausschließlich als Spannweiten-Startwert. Der Projekt-Export speichert Punktfolge, CRS-Hinweis, Quelle, Importzeitpunkt und Qualitätsstatus. Es findet kein Upload statt. Es werden weder Höhenmodell noch Baugrund oder vermessungstechnische Genauigkeit ermittelt.

## Nächste Ausbauschritte

1. Provider-Registry und Datenquellenstatus in der Oberfläche.
2. Berlin FIS-Broker WMS/WFS-Layer mit sichtbarer Attribution und Metadaten.
3. Copernicus-STAC-Suche und zeitlich gekennzeichnete Satellitenbilder.
4. DWD-Wetter-/Warn-Layer.
5. VIZ-Verkehrslayer.
6. GovData-Katalogsuche nach Datensätzen zum gewählten Ort.
7. GeoJSON-, KML-, CZML- und 3D-Tiles-Import.
8. Cache, Rate-Limits, Offline-Datenpakete und Datenstandsanzeige.
9. Quellen- und Lizenztests in CI.
10. Erst danach weitere globale Anbieter und spezialisierte Daten ergänzen.
