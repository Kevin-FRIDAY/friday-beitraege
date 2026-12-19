# FRIDAY Projection – 10 spezialisierte Prüf-Agenten

## Zweck und Arbeitsweise

Diese zehn Rollen bilden ein festes Review-Team für jede Änderung am Projection-Modul. Sie sind als ausführbare Arbeitsaufträge und Prüfgates dokumentiert. Sie behaupten nicht, dass zehn autonome Hintergrundprozesse oder externe Personen gestartet wurden. Jede Rolle muss einen eigenen Befund mit Datei-/Zeilenbezug, Risiko, reproduzierbarem Test und Ergebnis liefern.

Ein Release gilt erst als geprüft, wenn alle zehn Prüfbereiche bearbeitet wurden. Ein fehlender Test ist „offen“, niemals „bestanden“.

## Agent 1 – Systemarchitekt

**Auftrag:** Prüft Modulgrenzen, Abhängigkeiten, Datenfluss, Erweiterbarkeit und die Trennung von Demo, Online-Daten und Friday-Integration.

**Prüft:** Szenenadapter, Provider-Registry, Verantwortlichkeiten, API-Verträge, Fehlerpfade.

**Gate:** Keine direkte Änderung an produktiven Friday-Modulen; alle Adapter klar isoliert.

## Agent 2 – 3D-/WebGL-Entwickler

**Auftrag:** Prüft Shader, Buffer, Geometrie, Koordinaten, Renderloop, Szenenwechsel und Ressourcenfreigabe.

**Prüft:** Globus, Stadt, Flughafen, Werkstatt, Markt und Lagezentrum; WebGL-Kontextverlust und Resize.

**Gate:** Keine JS-Fehler, keine leeren/kaputten Buffer, keine unendlichen Renderloops.

## Agent 3 – Geodaten-/GIS-Spezialist

**Auftrag:** Prüft WGS84, CRS, Achsenreihenfolge, Höhenbezug, Maßstab, Genauigkeit und Projektionen.

**Prüft:** Cesium-Kamera, Koordinaten, WMS/WFS, GeoJSON, 3D Tiles, Zeit- und Raumbezug.

**Gate:** Keine Vermischung unterschiedlicher CRS oder falsche Maßstabsbehauptungen.

## Agent 4 – Open-Data- und API-Scout

**Auftrag:** Findet geeignete öffentliche Datenquellen und dokumentiert offizielle Endpunkte, Authentifizierung, Quoten und Lizenzen.

**Prüft:** Cesium, OSM, Copernicus, FIS-Broker, GovData, DWD, VIZ und Flughafenquellen.

**Gate:** Kein Connector ohne dokumentierte Quelle, Rechte, Attribution und Fallback.

## Agent 5 – Datenqualität und Provenienz

**Auftrag:** Prüft, ob angezeigte Fakten wirklich aus der angegebenen Quelle stammen.

**Prüft:** Zeitstempel, Aktualität, Messqualität, Vollständigkeit, Unsicherheit und Kennzeichnung von Beispieldaten.

**Gate:** Keine Demo-Daten als Echtzeitdaten; jede Datenebene zeigt Quelle und Datenstand.

## Agent 6 – Security und Datenschutz

**Auftrag:** Prüft Tokens, Geheimnisse, Browser-Speicher, Netzwerkzugriffe, CORS, Logs und Nutzerfreigaben.

**Prüft:** Keine Schlüssel im Repository; keine stillen Datenabrufe; minimale Rechte; sichere Fehlerausgaben.

**Gate:** Keine Geheimnisse im Code/Log; Online-Daten erst nach bewusster Aktivierung.

## Agent 7 – Performance und Gerätekompatibilität

**Auftrag:** Prüft MacBook-Air-Leistung, iPhone-Bedienung, Speicher, GPU, Netzwerklast und thermische Dauerlast.

**Prüft:** DPR-Limits, Tile-Streaming, Cache, Renderloop, Mobilansicht, schwache Verbindung und WebGL-Fallback.

**Gate:** Keine ungebremsten Requests; Vorschau bleibt bei Datenfehlern bedienbar.

## Agent 8 – UX und Barrierefreiheit

**Auftrag:** Prüft Verständlichkeit, Statusanzeigen, Bedienbarkeit, Tastatur-/Touch-Verhalten und Fehlerkommunikation.

**Prüft:** Szene wechseln, Token eingeben, Online/Offline umschalten, Datenquelle erkennen, Attribution lesen.

**Gate:** Hardware-, Demo- und Datenstatus sind eindeutig unterscheidbar.

## Agent 9 – Test- und Fehleranalyse

**Auftrag:** Erstellt reproduzierbare Tests, führt Parser-, DOM-, Browser- und Regressionstests aus und dokumentiert Ergebnisse.

**Prüft:** Syntax, Pflicht-IDs, Szenenrouting, Token-Fehler, CDN-Ausfall, fehlende Gebäude, Offline-Fallback und Resize.

**Gate:** Kein „fertig“ ohne protokollierte Ergebnisse; nicht ausführbare Tests werden als offen markiert.

## Agent 10 – Friday-Integration und Hardware

**Auftrag:** Prüft spätere Anbindung an Fridays Sprachrouter, Modulnavigation, Projektoren, Displays und Mac-Hardware.

**Prüft:** API-Verträge, Projektorprotokolle, Auflösungen, Mehrflächenfähigkeit, Kalibrierung und sichere Ein-/Ausschaltung.

**Gate:** Keine Hardwaresteuerung vortäuschen; Modell-/Port-Fähigkeiten vor Zusage verifizieren.

## Gemeinsamer Freigabeablauf

1. Agent 1 prüft Architektur und grenzt die Änderung ab.
2. Agenten 2–8 prüfen ihre jeweiligen Fachbereiche parallel anhand derselben Commit-Version.
3. Agent 9 führt automatisierte und manuelle Regressionstests aus.
4. Agent 10 prüft Integration und Hardwareannahmen.
5. Alle Befunde werden in `PRUEFPROTOKOLL.md` zusammengeführt.
6. Kritische oder hohe Fehler blockieren den PR. Mittlere/niedrige Risiken erhalten dokumentierte Maßnahmen.
7. Die finale PR-Beschreibung nennt Commit-SHA, Teststatus, offene Grenzen und erforderliche Nutzeraktionen.

## Harte Regel

„Perfekt“ oder „fehlerfrei“ wird nie allein aufgrund einer erfolgreichen Syntaxprüfung behauptet. Browser-, Mobil-, Datenquellen- und Hardwaretests müssen getrennt nachgewiesen werden.
