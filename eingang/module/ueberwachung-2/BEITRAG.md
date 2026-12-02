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
- Quellenlinks und verfügbare Vorschaubilder stammen aus den jeweiligen externen Artikeldaten.
- Karten-/Satellitenlayer und öffentliche Geodaten verwenden die bereits im Modul Überwachung dokumentierten Anbieter.
- Meldungen werden nicht automatisch auf der Karte verortet, wenn GDELT keine verlässlichen Koordinaten liefert.
- Nicht erreichbare Datenquellen zeigen einen Fehlerzustand statt erfundener Live-Daten.

## Bewusste Abgrenzung
- **Kein separater zweiter Bildschirm und kein animierter FRIDAY-Core** – dieser Teil wurde gestrichen.
- Keine geheimen Datenquellen, kein Zugriff auf private Kameras oder fremde Konten, keine Personenidentifikation.
- Keine Flug-/Schiffs-Livefeeds, sofern keine belastbare und rechtmäßig nutzbare Quelle integriert ist.
- Die Oberfläche ist ein eigenständiger Frontend-Beitrag; die Einbindung in Fridays native Navigation/WebView muss im Friday-Hauptprojekt erfolgen.

## Start
`index.html` mit Internetverbindung im Browser öffnen. Externe CDN-Bibliotheken, Kartenkacheln und GDELT müssen erreichbar sein.

## Teststatus
Der Beitrag wurde in das Repository geschrieben. Ein vollständiger Browser-/Gerätetest wurde nicht durchgeführt. Die öffentliche GDELT-API und Kartenanbieter können Rate-Limits, Ausfälle oder geänderte Nutzungsbedingungen haben.
