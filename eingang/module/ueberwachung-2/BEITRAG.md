# FRIDAY – Überwachung 2

**Eigenständiger Video-Nachbau als separates Modul.** Dieser Beitrag baut die im Referenzvideo gezeigte Lagezentrale als eigene Oberfläche nach. Er verändert den bestehenden Beitrag **Überwachung** nicht.

## Oberfläche
- Linkes Medienfenster mit Vorschaubild, Quellenangabe und Meldungsauswahl.
- Große zentrale Satelliten-/Kartenansicht mit Suche, Kartenebenen, Markierungen, 3D-Globus und Geoanalyse-Werkzeugen.
- Rechtes Ereignisfenster mit Themenfiltern, Meldungs-/Quellenzahlen, Zeitstempeln und Meldungsübersicht.
- Laufender Nachrichtenticker.
- Responsive Anordnung für Desktop und Smartphone.

## Datenquellen und Geodaten
- **GDELT DOC 2.0:** Nachrichtenindex der letzten 24 Stunden, automatische Aktualisierung alle fünf Minuten.
- **GDELT GEO 2.0:** Beim Auswählen einer normalen Nachrichtenmeldung wird ein Ortsvorschlag aus passenden geografischen Erwähnungen in der GDELT-Berichterstattung abgefragt. Die Karte springt zum ersten gültigen Punkt. Das ist ausdrücklich eine geografische Erwähnung im passenden Nachrichtenumfeld, kein verifizierter Ereignisort und keine präzise Zuordnung zu genau diesem Artikel. Der Vorschlag wird sichtbar als prüfbedürftig gekennzeichnet.
- **USGS:** eigener Erdbebenfilter mit offiziellem GeoJSON der letzten sieben Tage, Koordinatenprüfung, Magnitude/Tiefe/Zeit und direktem Kartensprung.
- **GDACS:** eigener Katastrophenfilter über die offizielle Events-API (Erdbeben, Wirbelstürme, Überschwemmungen, Vulkane, Waldbrände und Dürren; Warnstufen Grün/Orange/Rot), 30-Tage-Fenster, geprüfte Punktkoordinaten und direkter Kartensprung.
- **NASA EONET v3:** eigener Filter für offene, kuratierte Naturereignisse der letzten 30 Tage. Nur GeoJSON-Punktgeometrien mit gültigen Koordinaten werden angezeigt und beim Auswählen auf der Karte markiert.
- Ein einzelner hervorgehobener Ereignismarker wird beim Wechsel ersetzt, damit keine Markierungen angehäuft werden.
- Manuelle Ortszuordnung über OpenStreetMap/Nominatim bleibt als Alternative verfügbar.
- Öffentliche Karten-/Satellitenlayer: Esri World Imagery, OpenStreetMap, OpenTopoMap und NASA GIBS MODIS Terra CorrectedReflectance TrueColor.
- Öffentliche Infrastruktur aus OpenStreetMap/Overpass; öffentliche Erdbebendaten als Kartenoverlay.
- GeoJSON-Import/-Export für eigene Punktmarkierungen, Distanzmessung, synchronisierter Kartenvergleich und lokaler Bildvergleich (JPG/PNG/WebP, maximal 15 MB je Bild). Der Bildvergleich ist manuell und keine automatische Veränderungsanalyse.

## Lokale KI-Analyse mit Ollama
- Ausgewählte Nachrichtenmeldung kann an eine lokale Ollama-Instanz zur Textanalyse gesendet werden.
- Optional kann ein eigenes JPG-, PNG- oder WebP-Bild bis 12 MB zur Vision-Analyse hinzugefügt werden.
- Adresse ist standardmäßig `http://127.0.0.1:11434`; es werden nur Loopback-Adressen (`localhost`, `127.0.0.1`, `::1`) akzeptiert. Kein Cloud-Endpunkt.
- Das Modell ist konfigurierbar (Voreinstellung `llava:latest)); es muss lokal installiert und für Text-/Bildanalyse geeignet sein.
- Der Browser muss Ollama-Zugriffe von seinem lokalen Ursprung erlauben. Bei CORS-Problemen muss `OLLAMA_ORIGINS` passend zur lokalen App-/WebView-Origin gesetzt und Ollama neu gestartet werden.
- Die KI-Ausgabe ist eine Hilfsanalyse, keine Tatsachenprüfung. Unsicherheit muss sichtbar bleiben; keine Personenidentifikation.

## FRIDAY-App-/WebView-Integration
- `friday-bridge.js` stellt eine kleine Host-Bridge bereit: Standort setzen, Marker hinzufügen/löschen, Feed aktualisieren, lokale Analyse starten und Standort-/Markerereignisse an den nativen Host melden.
- Unterstützt einen registrierten iOS-`WKScriptMessageHandler` namens `friday`, eine optionale Android-Bridge `FridayAndroid.postMessage` sowie eine `postMessage`-Verbindung zu einem explizit konfigurierten HTTPS-Host-Origin.
- Das Bridge-Protokoll und Beispielablauf sind in [FRIDAY_INTEGRATION.md](./FRIDAY_INTEGRATION.md) beschrieben.
- **Wichtig:** Dieses Repository ist laut `AGENTS.md` nur die Einreichungsablage. Es enthält nicht die native FRIDAY-Haupt-App. Die Bridge ist vorbereitet, aber die native Navigation/WebView muss vom Maintainer in das Hauptprojekt übernommen und dort integriert werden.

## Bewusste Abgrenzung
- **Kein separater zweiter Bildschirm und kein animierter FRIDAY-Core** – dieser Teil wurde gestrichen.
- Keine geheimen Datenquellen, kein Zugriff auf private Kameras oder fremde Konten, keine heimliche Überwachung fremder Personen und keine Personenidentifikation.
- Keine Flug-/Schiffs-Livefeeds, sofern keine belastbare und rechtmäßig nutzbare Quelle integriert ist.
- GDELT-Meldungen sind ein Nachrichtenindex; GDELT-Ortsnennungen sind nicht automatisch der Ereignisort. USGS-, GDACS- und NASA-EONET-Koordinaten stammen aus den jeweiligen öffentlichen Ereignisdatensätzen.

## Start
`index.html` mit Internetverbindung im Browser öffnen. Externe CDN-Bibliotheken, Kartenkacheln und öffentliche Datenquellen müssen erreichbar sein.

## Prüfstatus
- JavaScript-Syntaxprüfung für `app.js`, `video-mode.js` und `friday-bridge.js`: bestanden.
- Quellcode-/Vertragsprüfung der neuen Daten- und Bridge-Funktionen: durchgeführt.
- **Kein vollständiger Browser-, Mac- oder iPhone-Gerätetest** (bewusst nicht Bestandteil dieses Arbeitsschritts).
- Keine Live-Verfügbarkeitsgarantie für externe APIs; Fehlerzustände zeigen keine erfundenen Beispieldaten.
- GDELT: [DOC 2.0](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) und [GEO 2.0](https://blog.gdeltproject.org/gdelt-geo-2-0-api-debuts/).
- GDACS: [offizielle API-Dokumentation](https://www.gdacs.org/gdacsapi/swagger/index.html).
- NASA: [EONET v3 API-Dokumentation](https://eonet.gsfc.nasa.gov/docs/v3).


## MAX Upgrade-Paket

Der Folgebeitrag `MAX_UPGRADE.md` ergänzt die Oberfläche um lokale Marker-/Präferenzspeicherung, direkte Koordinatensuche, Tastatursteuerung, manuelle Erreichbarkeitschecks für USGS/GDACS/NASA/GDELT, lokalen Sitzungs-JSON-Export und Laufzeitdiagnostik. Die Prüfung misst technische Erreichbarkeit und Datenformat, nicht die inhaltliche Wahrheit einer Meldung. Die Erweiterung wird über `upgrade-pack.js` und `upgrade-pack.css` geladen. Details und Grenzen stehen in `MAX_UPGRADE.md`.


## MAX+ Bild- und Geodatenanalyse

Der Folgebeitrag ergänzt den lokalen Bildvergleich um eine pixelbasierte Veränderungs-Heatmap mit einstellbarer Schwelle, Änderungsanteil, PNG- und JSON-Export. Außerdem analysiert er GeoJSON-Geometrien (Punkte, Linien, Polygone und Sammlungen), prüft Koordinaten und Polygonringe, berechnet Bounding Box, Haversine-Linienlängen und ungefähre Polygonflächen und kann gültige Geometrien auf der Karte darstellen. Die Verarbeitung erfolgt lokal im Browser; Details, Grenzen und Testfälle stehen in `MAX_UPGRADE.md`.


## Intelligence Suite – additive MAX-Erweiterung

Der Folgebeitrag `INTELLIGENCE_SUITE.md` ergänzt sieben technische Arbeitsfunktionen: lokalen Zeitreihen-Pixelvergleich für 2–12 Bilder, optionale lokale Ollama-Visionanalyse, räumlich/zeitliche Ereigniscluster, mögliche Doppelmeldungs-Paare, ein lokales historisches Ortsjournal, transparente Datenvollständigkeits-/Quellenvielfalt-Bewertung und manuell aktivierte Gebietsalarme für öffentliche Ereignisfeeds. Die Erweiterung ist als eigener PR auf PR #9 aufgebaut; bestehende PRs werden nicht überschrieben.

**Wichtige Grenzen:** Die KI-Ausgabe und der Zuverlässigkeitswert verifizieren keine Tatsachen. Der Zeitreihenvergleich ist pixelbasiert. Das Ortsjournal enthält manuelle Notizen. Gebietsalarme prüfen nur Daten, die bei geöffneter Seite geladen werden. Keine Hintergrundüberwachung, keine fremden Kameras, keine Personenidentifikation und keine automatische Standorterfassung. Siehe `INTELLIGENCE_SUITE.md`.
