# FRIDAY Überwachung 2 – MAX Upgrade-Paket

Dieses Paket ist als Folgebeitrag zu **Überwachung 2** angelegt. Es erweitert die vorhandenen Dateien additiv; der bestehende Beitrag und PR #2 werden nicht überschrieben.

## Enthaltene Verbesserungen

### Bedienung und Navigation
- Direkte Koordinatensuche im Format `Breitengrad, Längengrad`, ohne unnötige Geocoder-Abfrage.
- Tastaturkürzel: `/` Suche, `G` Globus, `C` Kartenvergleich, `M` Marker setzen, `Esc` Overlays schließen.
- Tastatur-Fokusindikatoren und reduzierte Animationen bei `prefers-reduced-motion`.

### Lokale Datenhaltung
- Eigene Markierungen werden lokal im Browser gespeichert und beim nächsten Öffnen wiederhergestellt.
- Löschaktion synchronisiert die lokale Markerliste.
- Datum und Deckkraft der historischen NASA-Ebene werden lokal als Präferenz gespeichert.
- Es gibt keine automatische Telemetrie und keine automatische Übertragung dieser Daten.

### Datenquellen-Monitor
- Manuell auslösbare Erreichbarkeitsprüfung für USGS, GDACS, NASA EONET und GDELT.
- Zeitlimit je Quelle, Prüfung des erwarteten JSON-/GeoJSON-Grundformats und Anzeige der Antwortdauer.
- Die Statusanzeige unterscheidet technische Erreichbarkeit von inhaltlicher Verifikation. Ein grüner Status ist ausdrücklich kein Beweis, dass eine Meldung wahr oder vollständig ist.
- Offline-Status des Geräts wird sichtbar.

### Export und FRIDAY-Steuerung
- Sitzungsbericht als lokale JSON-Datei mit ausgewählter Position, lokal gespeicherten Markern, ausgewählter Meldungs-Metadaten und dem letzten Quellencheck.
- Koordinaten können mit einem Klick kopiert werden.
- `window.FridayUpgrade` stellt Diagnose-, Quellencheck- und Exportfunktionen für die Host-App bereit.

## Dateien
- `upgrade-pack.js` – Funktionen und lokale Zustandsverwaltung.
- `upgrade-pack.css` – Statuspanel, responsive Darstellung und Accessibility-Polish.
- `tests/smoke-check.mjs` – einfache statische/syntaktische Vorprüfung ohne externe Pakete.

## Grenzen
- Ein Quellencheck kann durch CORS, Rate-Limits, DNS, Netzwerk oder Anbieterwartung fehlschlagen. Das ist kein Beweis, dass die Quelle selbst offline ist.
- Die Markerliste und Präferenzen werden im lokalen Browser-Speicher gehalten. Löschen der Browserdaten entfernt sie.
- Der Sitzungsbericht ist ein lokaler Export und kann sensible Koordinaten enthalten. Vor dem Teilen prüfen.
- Der Export enthält keine Bilddateien, Artikelvolltexte oder Ollama-Prompts.
- Der native FRIDAY-Laufzeitcode liegt nicht in diesem Einreichungsrepository. Die Integration in Mac/iPhone und reale Gerätetests bleiben ein separater Schritt.

## Prüfung
Mit Node.js im Modulordner:
```bash
node --check app.js
node --check video-mode.js
node --check friday-bridge.js
node --check upgrade-pack.js
node tests/smoke-check.mjs
```
