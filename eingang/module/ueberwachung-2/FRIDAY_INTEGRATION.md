# FRIDAY Überwachung 2 – Integrationsvertrag

Dieses Dokument beschreibt die Übergabe des eigenständigen Moduls an die native FRIDAY-App. Das Repository `friday-beitraege` ist nur eine Einreichungsablage; es ist nicht die FRIDAY-Laufzeit-App. Die folgenden Schritte sind daher ein Integrationspaket für den Maintainer, keine Behauptung, dass die native App bereits geändert wurde.

## 1. WebView-Dateien

Als zusammengehörige lokale WebView-Ressourcen übernehmen:

- `index.html`
- `styles.css`
- `video-mode.css`
- `app.js`
- `video-mode.js`
- `friday-bridge.js`

Die vorhandenen CDN-Abhängigkeiten (Leaflet und globe.gl), Kartenkacheln und Datenanbieter benötigen Internetzugang. Wenn die native App eine restriktive Content-Security-Policy verwendet, müssen nur die tatsächlich benötigten Domains freigegeben werden. Keine API-Schlüssel oder Zugangsdaten in den WebView-Dateien hinterlegen.

## 2. JavaScript-API der Seite

Nach dem Laden stehen diese Objekte bereit:

### `window.FridayGeo`
- `setView(lat, lng, zoom?)` – Kartenansicht auf gültige Koordinaten setzen.
- `addMarker(lat, lng, label?)` – eigene Markierung hinzufügen.
- `showEvent(lat, lng, label?)` – einen hervorgehobenen Ereignismarker setzen; ein vorheriger Ereignismarker wird ersetzt.
- `clearMarkers()` – eigene Markierungen löschen.

### `window.FridayVideo`
- `refresh()` – aktuell ausgewählten Datenfilter neu laden.
- `analyzeSelected()` – lokale Ollama-Analyse der ausgewählten Meldung starten.
- `getSelected()` – minimales Metadatenobjekt `{title, source, topic}` oder `null`.

### `window.FridaySurveillanceBridge`
- `setLocation(lat, lng, zoom?)`
- `addMarker(lat, lng, label?)`
- `clearMarkers()`
- `refresh()`
- `analyzeSelected()`
- `getSelected()`

Alle Koordinaten werden validiert. Die Host-Bridge gibt nur Koordinaten und kurze Labels weiter, keine Meldungstexte, Bilder, lokalen Analysen, privaten Standortdaten oder Zugangsdaten.

## 3. iOS WKWebView

Die native App registriert vor dem Laden der Seite einen Script-Message-Handler mit dem Namen `friday` über `WKUserContentController`. Die Seite sendet Ereignisse als kleine JSON-Objekte an `window.webkit.messageHandlers.friday.postMessage(...)`.

Beispiel für die erwartete Nachricht:

```json
{
  "channel": "friday-ueberwachung-2",
  "version": "1.0.0",
  "type": "geo-selection",
  "detail": {
    "lat": 52.52,
    "lng": 13.405,
    "label": "Kartenposition ausgewählt"
  }
}
```

Der native Handler sollte `channel`, `version`, `type` und Wertebereiche prüfen und nur die benötigten Ereignisse übernehmen. Keine Nachricht ungeprüft als Befehl ausführen.

## 4. Host → WebView

Für eine Host-zu-Seite-Nachricht wird ein expliziter HTTPS-Origin konfiguriert:

```js
window.FRIdayHostOrigin = "https://<dein-konfigurierter-app-origin>";
```

Erlaubte Nachrichten an die Seite:

```json
{ "channel": "friday-host", "type": "set-location", "lat": 52.52, "lng": 13.405, "zoom": 12 }
```

```json
{ "channel": "friday-host", "type": "refresh" }
```

Die Seite ignoriert Nachrichten, wenn der Absender-Origin nicht exakt mit `window.FRIdayHostOrigin` übereinstimmt. Für native iOS-Aufrufe kann der Host die bereitgestellte Bridge direkt über `evaluateJavaScript` aufrufen, nachdem die Seite geladen wurde:

```js
window.FridaySurveillanceBridge.setLocation(52.52, 13.405, 12);
window.FridaySurveillanceBridge.refresh();
```

## 5. Android-WebView

Falls FRIDAY eine Android-WebView nutzt, kann ein nativer Host einen eng begrenzten JavaScript-Interface-Namen `FridayAndroid` mit einer Methode `postMessage(String)` bereitstellen. Die Bridge verwendet diese Methode nur, wenn sie vorhanden ist. Die native Seite muss JSON validieren und die Interface-Freigabe auf diese vertrauenswürdige lokale WebView beschränken.

## 6. Lokale Ollama-Analyse

Die Weboberfläche sendet Text und optional ein vom Nutzer ausgewähltes Bild ausschließlich an einen Loopback-Endpunkt (`localhost`, `127.0.0.1` oder `::1`). Standard ist `http://127.0.0.1:11434/api/chat`. Das Modell muss lokal installiert sein und Bildanalyse unterstützen, wenn ein Bild gewählt wird. CORS muss für den tatsächlichen WebView-Origin freigegeben sein. Die App sollte niemals einen Remote-Host in diesem Feld erlauben.

## 7. Noch durch den Maintainer auszuführen

1. Dateien als lokale Ressource in das FRIDAY-Hauptprojekt übernehmen.
2. WebView-Screen und Navigationseintrag „Überwachung 2“ anlegen.
3. iOS-/Android-Bridge im nativen Projekt registrieren und Ereignisse validieren.
4. CSP, lokale Ollama-CORS-Freigabe und Netzwerkberechtigungen passend zum finalen App-Origin konfigurieren.
5. Native Build-, Browser- und Gerätetests auf Mac und iPhone durchführen.

**Status:** WebView-Modul und Bridge-Adapter liegen in diesem Beitrag bereit. Die native FRIDAY-App ist in diesem Repository nicht vorhanden und wurde daher nicht verändert oder als integriert ausgegeben.


## 8. MAX Upgrade API

Nach Laden von `upgrade-pack.js` steht `window.FridayUpgrade` bereit:

- `checkSources()` – manuelle technische Erreichbarkeitsprüfung für USGS, GDACS, NASA EONET und GDELT.
- `exportSession()` – erstellt lokal eine JSON-Sitzungsdatei mit Position, Markern und Quellenstatus.
- `copySelection()` – kopiert die ausgewählten Koordinaten.
- `getDiagnostics()` – liefert Online-Status, Quellenprüfungen, letzte Laufzeitfehler und Startzeit.

Die lokale Speicherung nutzt ausschließlich Browser-Local-Storage. Marker, Suchpositionen und Sitzungsdateien werden nicht automatisch an FRIDAY-Server übertragen. Die native App kann die Funktionen nach Prüfung durch den Host aufrufen; Sitzungsdateien können sensible Standortdaten enthalten und müssen vor dem Teilen geprüft werden.


## 9. Lokale Bild- und Geodatenanalyse

Das Modul lädt `analysis-core.js` vor `app.js`. Die API `window.FridayAnalysisCore` stellt `comparePixels(pixelsA, pixelsB, threshold)` und `analyzeGeoJSON(data, sourceFile)` bereit. Beide Funktionen arbeiten synchron und lokal im WebView; sie benötigen keinen Server und übertragen keine Eingabedateien. Die UI bietet PNG-/JSON-Export für Bild-Heatmap und GeoJSON-Analysebericht. Der Host sollte die Exportdateien wie nutzererzeugte lokale Dateien behandeln und nicht automatisch hochladen.

Die Pixelanalyse ist ein RGB-Abweichungsvergleich, keine KI-Erkennung. Die GeoJSON-Flächenberechnung ist eine sphärische Näherung und ersetzt kein geodätisches GIS bei hochpräzisen oder datumsgrenzenüberschreitenden Flächen.


## 10. Intelligence Suite

Nach Laden von `intelligence-core.js` und `intelligence-pack.js` steht `window.FridayIntelligence` bereit. Der Kern bietet:
- `detectDuplicates(events)` – markiert mögliche Doppelmeldungen, löscht nichts.
- `groupEvents(events)` – räumlich/zeitliche Ereigniscluster.
- `confidenceScore(event, corroboratingSources)` – transparenter Datenqualitätswert, kein Wahrheitswert.
- `analyzePixelSeries(frames, threshold)` – lokaler RGB-Vergleich mehrerer zeitlich sortierter Bilder.
- `distanceKm(a,b)` – Haversine-Distanz.

Die UI lauscht auf `friday:events-updated` und `friday:event-selected`. `FridayVideo.getEvents()` stellt die aktuellen Feed-Datensätze bereit. Das lokale Ortsjournal und die manuell gesetzte Gebietsüberwachung liegen im Browser-Local-Storage. Browser-Benachrichtigungen werden nur nach Nutzeraktion und Browserfreigabe verwendet. Die Gebietsüberwachung arbeitet nur bei geöffneter Seite und prüft geladene öffentliche Feeds.

Die optionale Bildanalyse sendet ein vom Nutzer ausgewähltes Bild nur an Ollama auf Loopback. Das Vision-Modell muss lokal installiert sein; CORS kann die Freigabe des tatsächlichen lokalen WebView-Origin erfordern.
