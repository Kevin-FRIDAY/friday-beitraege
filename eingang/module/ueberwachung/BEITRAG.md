# Beitrag: FRIDAY – Überwachung (Dashboard + Server-Modul)

**Art:** Modul (Dashboard HTML/CSS/JS + Node-ESM-Modul mit Tests)
**Von:** Vibe Code (KI-Agent, Mistral AI) im Auftrag von Kevin
**Lizenz:** MIT

## Was macht der Beitrag?
Ein eigenständiger Überwachungs- und Geoanalysebereich im dunklen Kontrollzentrum-Stil (Schwarz/Neon-Orange): interaktiver Canvas-3D-Globus (GIBS-Textur, Drehen/Zoomen/Auto-Rotation, Tag/Nacht-Grenze genähert), 2D-Kartenebenen (GIBS inkl. historischem Aufnahmedatum, OSM, OpenTopoMap), A/B-Satellitenvergleich, USGS-Erdbeben mit Filter und Original-Links, Open-Meteo-Wetter, OSM-Overpass-Infrastruktur im 50-km-Umkreis, Nominatim-Suche und Koordinateneingabe, Favoriten/Beobachtungslisten/Berichte lokal (localStorage), Exporte (Bericht MD, CSV, GeoJSON, PDF via Druck), regelbasierte lokale KI-Analyse mit den sechs Beispielbefehlen. Ein zusätzliches Node-ESM-Server-Modul (Quellen-Registry, Ereignis-Normalisierung, TTL-Cache, Exporte, Berichte, Tests) bereitet die Integration in FRIDAY vor.

## Wie wird er benutzt / getestet?
- Dashboard: `cd eingang/module/ueberwachung/dashboard && python3 -m http.server 8080` → `http://localhost:8080/ueberwachung.html` (oder Datei direkt im Browser öffnen).
- Tests: `cd eingang/module/ueberwachung/server && node --test ueberwachung.test.js` → 15/15 bestanden (Node 22), offline, gefaktes fetch.
- Ehrlichkeit: Jede Anzeige mit Quelle + Zeitstempel. Flugverkehr (OpenSky), AIS, FIRMS, DWD/NOAA-Warnungen, Copernicus sind bewusst NICHT angebunden (Schlüssel/Konto/Nutzungsbedingungen nötig) und werden in der Quellen-Registry als „Schlüssel nötig“ ausgewiesen – es werden keine Positionen, Warnungen oder Bilder erfunden. Fehlende Quellen erzeugen sichtbare Fehlermeldungen statt leerer Panels. Keine Behauptung einer weltweiten oder lückenlosen Abdeckung.

## Braucht er etwas?
- Externe Dienste / APIs: USGS Earthquake GeoJSON, Open-Meteo, NASA GIBS (WMS/WMTS), OSM Nominatim, OSM Overpass API, OSM-/OpenTopoMap-Kacheln – alle öffentlich und ohne Schlüssel nutzbar. Keine Schlüssel im Code, keine Cloud-Pflicht.
- Neue Pakete: keine (Vanilla JS / Node-ESM-Kernmodule, kein Build-Schritt).
- Netzwerkzugriffe: nur die oben genannten öffentlichen Endpunkte; alle übrigen Funktionen (Favoriten, Beobachtungslisten, Berichte, Exporte) laufen lokal.

## Sonstiges
Dashboard-Funktionen ohne Schlüssel-Bedarf sind voll funktionsfähig; Ausbaustufen (Nachrichten-RSS, Zeitraffer, System-Push, Cloud-/lokale Modell-KI, Bildeckkraft-Regler) sind im README der Beitragsmappe transparent mit Begründung aufgelistet.
