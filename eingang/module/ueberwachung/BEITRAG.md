# Beitrag: FRIDAY – Überwachung (öffentliche Geoanalyse)

**Art:** Modul / Design  
**Von:** OpenAI  
**Lizenz:** MIT (eigener Beitrag)

## Was macht der Beitrag?
Ein responsives Geoanalyse-Dashboard für den FRIDAY-Menüpunkt **Überwachung**. Zusätzlich ist eine videoinspirierte Drei-Spalten-Lagezentrale enthalten (linke Medienvorschau, zentrale Karte, rechte Ereignis-/Quellenliste, Ticker und animierter FRIDAY-Core). Der Frontend-Prototyp bietet:
- Interaktive Karten mit Esri-Satellitenbildern, OpenStreetMap-Straßenkarte und OpenTopoMap-Gelände.
- Orts-/Adresssuche über Nominatim, Koordinatenanzeige und optionalen eigenen Gerätestandort (nur nach Browserfreigabe).
- Eigene Kartenmarkierungen mit Entfernen-Funktion.
- Öffentliches Erdbeben-Overlay aus dem USGS-GeoJSON-Feed.
- Abruf öffentlicher OSM-Infrastrukturpunkte (Flughäfen, Bahnhöfe, Kraftwerke/Umspannwerke) nur auf ausdrücklichen Klick und für einen herangezoomten Kartenausschnitt.
- Einen drehbaren 3D-Erdglobus mit öffentlicher Erdtextur.
- Eine historische NASA-GIBS-Ebene (MODIS Terra Corrected Reflectance True Color) mit Datums- und Deckkraftsteuerung.
- Zwei synchronisierte Vergleichskarten, die Position und Zoom gemeinsam übernehmen.
- Interaktive Distanzmessung durch Setzen mehrerer Punkte auf der Karte.
- Kleine Integrationsschnittstelle `window.FridayGeo` für einen späteren Friday-WebView-Host: Position setzen, Marker hinzufügen/löschen, Auswahl abfragen; Ereignisse melden Bereitschaft, Positionswahl und neue Marker.
- Lokaler Bildvergleich zweier Bilddateien (JPG, PNG, WebP) direkt im Browser; Dateien werden nicht hochgeladen.
- GeoJSON-Import und -Export für eigene Punkt-Markierungen (Import auf Punkt-Features begrenzt, maximal 500 Punkte / 2 MB; Markierungen werden gesammelt gerendert, damit größere Importe flüssig bleiben).

Die historischen NASA-Daten sind MODIS-Erdbeobachtungsprodukte. Sie sind nicht mit hochauflösenden Gebäudeaufnahmen oder einem Echtzeit-Satellitenfeed gleichzusetzen. Je nach Produkt und Datum kann NASA GIBS auf den nächsten verfügbaren Aufnahmetag springen. Wolken und begrenzte räumliche Auflösung können die Sichtbarkeit einschränken.

Die Funktionen sind auf eigene Geräte/Standorte und öffentliche Daten ausgerichtet. Es gibt keine Personenidentifikation, keine heimliche Kameranutzung und keinen Zugriff auf fremde Konten oder Systeme.

## Wie wird er benutzt / getestet?
1. `index.html` lokal im Browser öffnen (Internetverbindung für CDN, Kartenkacheln und öffentliche Datenquellen erforderlich).
2. Über die Suchleiste einen Ort suchen oder auf die Karte klicken, um eine eigene Markierung zu setzen.
3. Über „Kartenebenen“ zwischen Satellit, Straße und Gelände wechseln.
4. Über „3D-Globus“ den interaktiven Globus öffnen.
5. Unter „Historische Satellitendaten“ ein Datum auswählen und die NASA-Ebene aktivieren/deaktivieren.
6. Über „Vergleich“ zwei synchronisierte Karten öffnen und für jede Ansicht eine eigene Basiskarte wählen.
7. Im lokalen Bildvergleich zwei Bilder auswählen; die Vorschau bleibt lokal im Browser.
8. Eigene Markierungen als GeoJSON exportieren oder Punkt-Features aus einer GeoJSON-Datei importieren.
9. Über „Öffentliche Infrastruktur“ OSM-Punkte für den aktuellen Kartenausschnitt laden; die Abfrage erfolgt nur auf Klick und nicht automatisch.
10. Über „Öffentliche Daten“ das USGS-Erdbeben-Overlay laden.
11. Koordinaten, Attributionen und Hinweise zur Datenauflösung prüfen.

## Integrationsschnittstelle für Friday
Der eigenständige Beitrag stellt nach dem Laden `window.FridayGeo` bereit. Ein Host im selben JavaScript-Kontext kann `FridayGeo.setView(lat, lng, zoom)`, `FridayGeo.addMarker(lat, lng, label)`, `FridayGeo.clearMarkers()` und `FridayGeo.getSelection()` aufrufen. Zusätzlich werden die Custom Events `friday:geo-ready`, `friday:geo-selection` und `friday:geo-marker-added` ausgelöst. Ein abgeschlossener GeoJSON-Import meldet außerdem `friday:geo-markers-imported` mit der Anzahl der übernommenen Punkte. Das ist ein Integrationsvertrag, aber noch keine Einbindung in Fridays eigentliche App-Navigation oder native WebView.

## Dienste / Abhängigkeiten
- Leaflet 1.9.4 (CDN), Globe.gl (CDN) und Three.js über Globe.gl.
- Esri World Imagery; OpenStreetMap; OpenTopoMap.
- Nominatim Geocoding (öffentlicher Dienst; Nutzungsbedingungen und Rate-Limits beachten).
- Overpass API / OpenStreetMap für die manuell ausgelöste Infrastrukturabfrage; öffentliche Instanzen sind freiwillig betrieben, können überlastet sein und sind nicht als hochverfügbarer Produktionsdienst gedacht.
- NASA Global Imagery Browse Services (GIBS), WMS EPSG:3857, Layer `MODIS_Terra_CorrectedReflectance_TrueColor`.
- USGS Earthquake GeoJSON Feed (letzte 7 Tage).
- GDELT DOC 2.0 API (Artikelindex; Filter und 24-Stunden-Zeitfenster): https://api.gdeltproject.org/api/v2/doc/doc
- Keine Build- oder npm-Abhängigkeiten; die Bibliotheken werden per CDN geladen.
- Die vollständige Browser-/Laufzeitprüfung steht noch aus; die Repository-Vorprüfung prüft keine JavaScript-Laufzeitfehler.

## Grenzen / nicht enthalten
- Kein garantierter Echtzeit-Satellitenblick.
- Die NASA-MODIS-Ebene ist keine hochauflösende Detailkamera.
- Kein lokales KI-Vision-Modell und keine automatische KI-Bildinterpretation; dafür ist eine konkrete lokale Friday-Modell-/Backend-Schnittstelle erforderlich.
- Die Nachrichtenübersicht nutzt die öffentliche GDELT DOC API (Artikelindex der letzten 24 Stunden, Filter für Welt/Ereignisse/Politik/Technologie). Artikelbilder und Links stammen von externen Verlagen; die Meldungen werden nicht unabhängig verifiziert. Die Nachrichtenquelle aktualisiert alle fünf Minuten, sofern der Dienst erreichbar ist. Die ausgewählte Meldung steuert Medienvorschau und Detailtext. Eine automatische Kartenverknüpfung wird nicht behauptet, solange die Nachrichtenquelle keine verlässlichen Ortskoordinaten liefert.
- Keine Flug-/Schiffs-Livefeeds; diese werden nicht simuliert oder als aktiv ausgegeben.
- Keine Personenidentifikation, Gesichtserkennung oder Überwachung privater Geräte/Kameras.
- Die WebView-Brücke ist vorbereitet, aber Fridays Laufzeit/Navigation muss sie noch hosten und aufrufen. Es handelt sich weiterhin um einen eigenständig startbaren Frontend-Beitrag.

## Quellen
- NASA GIBS: https://nasa-gibs.github.io/gibs-api-docs/
- NASA GIBS Access Basics (WMTS/WMS und Zeitdimension): https://nasa-gibs.github.io/gibs-api-docs/access-basics/
- NASA GIBS GIS Usage: https://nasa-gibs.github.io/gibs-api-docs/gis-usage/
- Overpass API / Nutzungs- und Lastgrenzen: https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
- USGS Earthquake Feeds: https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
- Leaflet: https://leafletjs.com/
- Globe.gl: https://globe.gl/

Vor produktiver Nutzung Anbieterbedingungen, Attribution, Datenverfügbarkeit und Rate-Limits prüfen.
