# FRIDAY – Überwachung 2

**Eigenständiger Video-Nachbau als separates Modul.** Dieser Beitrag baut die im neuen Referenzvideo gezeigte Lagezentrale als eigene Oberfläche nach. Er verändert den bestehenden Beitrag **Überwachung** nicht.

## Oberfläche
- Linkes Medienfenster mit Vorschaubild, Quellenangabe und Meldungsauswahl.
- Große zentrale Satelliten-/Kartenansicht mit Suche, Kartenebenen, Markierungen, 3D-Globus und Geoanalyse-Werkzeugen.
- Rechtes Ereignisfenster mit Themenfiltern, Meldungs-/Quellenzahlen, Zeitstempeln und Meldungsübersicht.
- Laufender Nachrichtenticker.
- Responsive Anordnung für Desktop und Smartphone.

## Daten und Funktionen
- Nachrichtenindex: GDELT DOC 2.0, Zeitfenster 24 Stunden, automatische Aktualisierung alle fünf Minuten.
- Separater Filter „ERDBEBEN · USGS“: lädt das offizielle USGS-GeoJSON der letzten sieben Tage, validiert GeoJSON-Punktkoordinaten und zeigt bis zu 100 Ereignisse in der rechten Liste.
- Separater Filter „KATASTROPHEN · GDACS“: fragt die offizielle GDACS-Events-API für die letzten 30 Tage ab (Erdbeben, Wirbelstürme, Überschwemmungen, Vulkane, Waldbrände und Dürren; Warnstufen Grün/Orange/Rot), akzeptiert ausschließlich GeoJSON-Punktgeometrien mit gültigen Koordinaten und zeigt bis zu 100 Ereignisse.
- Auswahl einer GDACS-Warnung zeigt Ereignistyp, Warnstufe, Ort, Zeit und Koordinaten und springt zur gelieferten Position auf der Karte. GDACS bleibt als eigene Quelle von GDELT und USGS getrennt; API-Ausfälle zeigen einen Fehlerzustand ohne Beispieldaten.
- Auswahl eines USGS-Ereignisses zeigt Magnitude, Tiefe, Zeitpunkt und Koordinaten und bewegt die Karte zum tatsächlichen Ereignispunkt. Ein einzelner hervorgehobener Ereignismarker wird beim Wechsel ersetzt, damit keine Markierungen angehäuft werden.
- Quellenlinks und verfügbare Vorschaubilder stammen aus den jeweiligen externen Artikeldaten.
- Karten-/Satellitenlayer und öffentliche Geodaten verwenden die bereits im Modul Überwachung dokumentierten Anbieter.
- Meldungen werden nicht automatisch auf der Karte verortet, wenn GDELT keine verlässlichen Koordinaten liefert. Für eine ausgewählte Meldung kann der Nutzer einen Ort ausdrücklich eingeben; dieser wird über OpenStreetMap/Nominatim gesucht und als manuell zugeordnete Kartenposition markiert.
- Ereigniskarten in der rechten Liste und Medienkarten links wählen denselben Artikel aus. Der USGS-Filter ist eine getrennte, geografisch verortete Datenquelle; er wird nicht mit GDELT-Nachrichten vermischt. Quell-URLs und Vorschaubilder werden auf HTTP(S) begrenzt; externe Meldungen bleiben als nicht unabhängig verifiziert gekennzeichnet.
- Der GDELT-Abruf hat eine Zeitbegrenzung, prüft das Antwortformat und zeigt bei Ausfall/Timeout einen Fehlerzustand ohne erfundene Beispieldaten.
- Nicht erreichbare Datenquellen zeigen einen Fehlerzustand statt erfundener Live-Daten.

## Bewusste Abgrenzung
- **Kein separater zweiter Bildschirm und kein animierter FRIDAY-Core** – dieser Teil wurde gestrichen.
- Keine geheimen Datenquellen, kein Zugriff auf private Kameras oder fremde Konten, keine Personenidentifikation.
- Keine Flug-/Schiffs-Livefeeds, sofern keine belastbare und rechtmäßig nutzbare Quelle integriert ist.
- Die Oberfläche ist ein eigenständiger Frontend-Beitrag; die Einbindung in Fridays native Navigation/WebView muss im Friday-Hauptprojekt erfolgen.

## Start
`index.html` mit Internetverbindung im Browser öffnen. Externe CDN-Bibliotheken, Kartenkacheln und GDELT müssen erreichbar sein.

## Teststatus
Der Beitrag wurde in das Repository geschrieben. JavaScript-Syntaxprüfung für app.js und video-mode.js: bestanden (einschließlich USGS-Ereignisansicht). Ein vollständiger Browser-/Gerätetest und eine Prüfung der Live-Verfügbarkeit externer APIs wurden nicht durchgeführt. Die öffentlichen GDELT-, USGS- und GDACS-Datenquellen sowie Kartenanbieter können Rate-Limits, Ausfälle oder geänderte Nutzungsbedingungen haben. Die GDACS-API wird gemäß dem offiziellen API-Quickstart genutzt; die Quelle wird in der Oberfläche als GDACS ausgewiesen.
