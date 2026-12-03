# Beitrag: FRIDAY Überwachung – Ausbaupaket

**Art:** Modul  
**Von:** OpenAI / ChatGPT  
**Lizenz:** MIT

## Was macht der Beitrag?

Dieser Beitrag erweitert den bestehenden Bereich „Überwachung“ gezielt, statt eine zweite Kartenfunktion aufzubauen. Er ergänzt die vorhandene Geo-Karte, NASA-GIBS-Ebene, OSM-Infrastruktur, USGS-Erdbeben sowie die bereits vorhandenen Flugzeug- und Schiffsansichten um wiederverwendbare Geodaten-Prüfungen, Gebiets-Watchlisten, Ereignis-Deltas, nachvollziehbare Quellenmetadaten und lokale Export-/Archivierungsabläufe.

Die Funktionen sind ausschließlich für eigene Geräte/Anlagen und rechtmäßig verfügbare öffentliche Daten ausgelegt. Keine heimliche Personenüberwachung, keine fremden Kameras/Konten, keine Identifizierung von Personen.

## Wie wird er benutzt / getestet?

- `geo-analyse.js` stellt reine, nebenwirkungsfreie Funktionen für GeoJSON-Validierung, Punkt-in-Polygon, Distanz und Ereignisvergleich bereit.
- Tests: `node --test server/src/geo-analyse.test.js` (aus dem Server-Projekt; für diesen Beitrag die Datei in `server/src/` ablegen).
- Vor einer Übernahme: in die vorhandene Geo-Karte und die vorhandenen Datenquellen integrieren, anschließend Server- und Dashboard-Tests ausführen.

## Braucht er etwas?

- Externe Dienste / APIs: keine neuen. Vorhandene öffentliche Quellen bleiben zuständig (OSM, NASA GIBS, USGS, GDACS, NASA EONET, GDELT sowie bestehende Flug-/Schiffsdatenanbieter).
- Neue Pakete: keine.
- Netzwerkzugriffe: keine durch das neue Hilfsmodul.

## Umfang und Abgrenzung

- Gebiets-Watchlisten: GeoJSON-Polygon/MultiPolygon, Kreise als Polygon exportieren, eigene Gebiete lokal speichern.
- Ereignisänderungen: neue, verschwundene und geänderte öffentliche Ereignisse zwischen zwei Abrufen ausweisen.
- Quellenprotokoll: Quelle, Abrufzeit, Datenzeit, Lizenz/Attribution, Aktualität und Unsicherheiten pro Datensatz mitführen.
- Analyse: Distanzen, Flächen-/Geometrievalidierung und räumliche Zuordnung.
- Verlauf: lokale, begrenzte Historie und JSON/GeoJSON-Export; keine automatische Cloud-Übertragung.
- Benachrichtigungen: nur nach ausdrücklicher Aktivierung durch den Nutzer und für selbst gewählte Gebiete/Datenquellen.
- Bildvergleich: vorhandene lokale Bildvergleichsfläche weiterverwenden; KI-Auswertung erst nach expliziter Anbindung eines lokalen Vision-Modells, niemals als bereits vorhandene Funktion ausgeben.

## Sicherheit und Datenschutz

- Keine Erkennung, Klassifizierung oder Verfolgung von Personen.
- Keine Anbindung fremder Kameras, Konten oder Geräte.
- Eigene Kameras/Endgeräte nur nach ausdrücklicher Einrichtung und lokaler Berechtigung.
- Öffentliche Flug-/Schiffsdaten nur im Rahmen der Anbieterbedingungen; keine Umgehung von Sperr-/Privatsphäre-Einstellungen.
- Kein Echtzeitversprechen für Satellitenbilder; Aufnahmezeit, Auflösung, Wolken und Verzögerung sichtbar kennzeichnen.
- Datenquellen und Ergebnisse müssen unterscheidbar bleiben; fehlende Daten nicht als „keine Veränderung“ interpretieren.

## Sonstiges

Das Beitrags-Repository ist nur ein Eingang. Es installiert oder aktiviert nichts automatisch. Übernahme in Friday erfolgt nach Prüfung und ausdrücklicher Freigabe durch den Projektinhaber.


## Erweiterung: automatische Flughafen-Dossiers

Ein Sprachbefehl wie „Friday, zeig mir den Flughafen BER“ soll automatisch ein Flughafen-Dossier starten. Die neue `airport-intelligence.js`-Kernlogik normalisiert öffentliche Stammdaten, Start-/Landebahnen, Bildmetadaten und Bildvergleiche. Sie unterstützt IATA-/ICAO-Suche und zeigt Datenlücken/Quellenfehler explizit. Sie nutzt ausschließlich injizierte öffentliche Datenprovider; keine privaten Feeds oder fremden Kameras. Details: `FLUGHAFEN-AUTOMATIK.md`. Tests: `airport-intelligence.test.js`.
