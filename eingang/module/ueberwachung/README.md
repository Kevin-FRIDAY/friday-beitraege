# FRIDAY · ÜBERWACHUNG

Eigenständiger Überwachungs- und Geoanalysebereich als Beitrag für den FRIDAY-Beiträge-Eingang.
Dunkles Kontrollzentrum (Schwarz/Neon-Orange), interaktiver Canvas-3D-Globus, 2D-Kartenebenen,
echte öffentliche Datenquellen mit Quelle + Zeitstempel je Anzeige.

## Bestandteile

```
dashboard/
  ueberwachung.html   Kontrollzentrum-Oberfläche (dunkel, deutsch, responsive)
  ueberwachung.css    Schwarz/Neon-Orange-Design
  ueberwachung.js     Globus-Engine, 2D-Karte, Datenquellen, Exporte, Speicherung
server/
  ueberwachung.js     Node-ESM-Modul: Quellen-Registry, Normalisierung, Cache,
                      Exporte, Berichte, quickAntwort, Beobachtungslisten
  ueberwachung.test.js  15 Tests (node --test, offline, gefaktes fetch)
```

## Dashboard lokal starten

Das Dashboard ist eine reine HTML/CSS/JS-Seite ohne Build-Schritt und ohne Pakete:

```bash
cd eingang/module/ueberwachung/dashboard
python3 -m http.server 8080     # oder einen beliebigen statischen Server
# Browser: http://localhost:8080/ueberwachung.html
```

Direktes Öffnen per Doppelklick funktioniert ebenfalls; ein lokaler Server ist empfohlen
(Canvas-Texturzugriff via CORS).

## Server-Modul testen

```bash
cd eingang/module/ueberwachung/server
node --test ueberwachung.test.js
```

Die Tests laufen offline (fetch ist injiziert/gefakt). Stand: 15/15 bestanden (Node 22).

## Was wirklich implementiert ist (Bauplan-Mapping, ehrlich)

| Bauplan-Bereich | Status |
|---|---|
| 1 Dashboard/Kontrollzentrum (obere Nav, linke/rechte Leisten, untere Leiste, Vollbild, ausklappbare Fenster, responsive) | **implementiert** |
| 2 3D-Globus (Drehen Maus/Touch, Zoom, Auto-Rotation, Klick → Koordinaten/Ort, Markierungs-Hit-Testing, Doppeltipp-Zoom) | **implementiert** (Länder-/Stadtrecognizing ohne Grenzpolygone nicht enthalten – Klick liefert Koordinaten/Ortsuche) |
| 3 Karten-/Satellitenebenen (GIBS Blue Marble, MODIS True Color **mit Aufnahmedatum**, Black Marble, OSM, OpenTopoMap; Globus↔Karte) | **implementiert** (Bildeckkraft-Regler und Ländernamen-Overlay: Ausbaustufe) |
| Satellitenvergleich | **implementiert** (Dialog A/B mit echten historischen GIBS-Daten; fehlerhafte Tage werden ehrlich angezeigt) |
| 4 Orts-/Infrastrukturübersicht (Nominatim-Suche, Koordinateneingabe, Overpass: Flughäfen, Bahnhöfe, Häfen, Kraftwerke, Brücken, Tunnel; Zählung + Details) | **implementiert** (Radius 50 km um Auswahl) |
| 5 Globale Routen | **nicht angebunden** – keine frei verfügbare, belegte Routendatenquelle ohne Schlüssel verankert. Keine Linien ohne Datenquelle (Bauplanregel). |
| 6 Flugverkehr (ADS-B/OpenSky) | **nicht angebunden** – OpenSky braucht Konto/Schlüssel + Nutzungsbedingungsprüfung. Es werden keine Flugpositionen erfunden. In Quellen-Registry als „Schlüssel nötig“ ausgewiesen. |
| 7 Schiffsverkehr (AIS) | **nicht angebunden** – kein frei nutzbarer AIS-Endpunkt verankert. Keine erfundenen Schiffspositionen. Häfen aus OSM verfügbar. |
| 8 Ereignisübersicht (USGS-Erdbeben: Liste, Karte, Filter Stärke/Zeitraum, Details mit Quelle+Zeit, Original-Link) | **implementiert** (Nachrichten-RSS-Reader: Ausbaustufe) |
| 9 Wetter/Naturereignisse (Open-Meteo aktuell: Temperatur, Wind, Wolken, Niederschlag; Tag/Nacht-Grenze genähert auf dem Globus) | **implementiert** (Warnungen DWD/NOAA, FIRMS-Brände: brauchen Schlüssel → bewusst nicht angebunden) |
| 10 Medienleiste | **ehrlich leer** – keine freien schlüsselfreien Bildquellen angebunden; stattdessen Originalquellen-Links je Ereignis. Keine simulierten Bilder. |
| 11 Zeitsteuerung (GIBS-Aufnahmedatum, Erdbeben-Zeitraum-Slider, A/B-Vergleich) | **implementiert** (Zeitraffer: Ausbaustufe) |
| 12 KI-Analyse | **regelbasiert lokal** – versteht die 6 Beispielbefehle, antwortet ehrlich (nicht Angebundenes wird offengelegt), erstellt Berichte mit Quellen-/Datenlücken-Verzeichnis. Cloud-/lokale Modell-KI: Ausbaustufe, nur mit Freigabe. |
| 13 Beobachtungslisten (lokal, Alarmprüfung gegen USGS-Feed mit Quelle+Zeit) | **implementiert** (Panel-Benachrichtigung; System-Push iPhone: Ausbaustufe) |
| 14 Export (Bericht MD, Ereignisse CSV, GeoJSON, PDF via Druckansicht, gespeicherte Berichte) | **implementiert** |
| 15 Datenschutz | **umgesetzt**: lokale Speicherung (localStorage), keine Keys, keine verpflichtende Cloud, externe Abfragen nur an die gelisteten Quellen, Datenquellen sichtbar kontrollierbar |

## Abnahmekriterien

- Keine Platzhalter, keine erfundenen Live-Daten, keine leeren Schaltflächen: Jede Schaltfläche führt eine echte Aktion aus oder erklärt ehrlich, warum etwas nicht angebunden ist.
- Fehlende/defekte Quellen erzeugen sichtbare Fehlermeldungen („USGS nicht erreichbar …“) statt leerer Panels oder Ersatzdaten.
- Jede Datenanzeige zeigt Quelle und Zeitstempel (Erfassungszeit + Abrufzeit).
- Schlüsselpflichtige Quellen (OpenSky, AIS, FIRMS, DWD/NOAA, Copernicus, EarthExplorer) sind in der Quellen-Registry (Server + Dashboard) als `schluessel_noetig` markiert und werden **nicht** abgefragt.
- Keine Behauptung einer weltweiten oder lückenlosen Abdeckung (OSM/USGS/GIBS-Limits sind dokumentiert).

## Datenquellen (alle schlüsselfrei, öffentlich)

- USGS Earthquake GeoJSON – Erdbeben, filterbar
- Open-Meteo – aktuelles Wetter (CC-BY 4.0)
- NASA GIBS (WMS equirectangular für den Globus, WMTS für 2D/Kacheln) – Satellitenebenen inkl. historischer Aufnahmen über Zeitparameter
- OSM Nominatim – Suche/Geokodierung (max. 1 Anfrage/s einhalten)
- OSM Overpass API – Infrastruktur im Umkreis
- OSM-/OpenTopoMap-Kacheln – Straßen-/Geländekarte

## Technische Hinweise

- Keine npm-Pakete, kein Build-Schritt. Node ≥ 18 für das Server-Modul/Tests.
- Der Globus rendert orthographisch aus einer GIBS-Blue-Marble-Textur (Pixel-Rückprojektion); ohne erreichbare Textur erscheint ein Gitternetz mit Hinweis „Quelle nicht erreichbar“ – niemals Ersatzbilder.
- Tag/Nacht-Grenze ist eine Genäherung ohne Zeitgleichung und wird so gekennzeichnet.
- localStorage-Schlüssel: `friday_ueberwachung_*` (Favoriten, Beobachtungen, Berichte).
