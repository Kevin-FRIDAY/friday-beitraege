# FRIDAY Überwachung 2 – Intelligence Suite

Additiver Ausbau auf PR #9. Keine bestehenden PRs oder den bestehenden Bereich „Überwachung“ überschreiben.

## Neue technische Funktionen

### 1. Zeitreihen-Bildvergleich
- 2 bis 12 lokal ausgewählte JPG-/PNG-/WebP-Bilder werden nach Dateizeit sortiert und paarweise verglichen.
- Einheitliche Analyseauflösung, RGB-Abweichungsschwelle, Prozentanteil und mittlere RGB-Abweichung je Zeitabschnitt.
- Verarbeitung vollständig lokal im Browser; keine Bildübertragung.
- Dateizeit ist nicht zwingend das Aufnahme-/Satellitendatum. EXIF wird nicht als verlässliche Zeitquelle interpretiert. Unterschiedliche Ausschnitte, Wolken, Schatten, Blickwinkel und Skalierung erzeugen Fehlalarme.

### 2. Lokale Vision-Objektanalyse
- Optionales Bild bis 12 MB wird an eine lokale Ollama-Instanz unter 127.0.0.1/localhost/::1 übergeben.
- Vision-Modell kann sichtbare Gebäude, Infrastruktur und Landnutzung beschreiben.
- Prompt verlangt Beobachtung/Vermutung-Trennung, Unsicherheiten und untersagt Personenidentifikation.
- Erfordert lokal installiertes Vision-Modell und passende OLLAMA_ORIGINS-CORS-Freigabe. Kein Cloud-Endpunkt. KI-Ausgabe ist keine Verifikation.

### 3. Ereignisgruppierung
- Gruppiert georeferenzierte Ereignisse nach räumlicher Nähe (Standard 100 km) und zeitlicher Nähe (72 Stunden).
- Ereignisse ohne Koordinaten werden nicht räumlich gruppiert.
- Cluster sind Arbeitshypothesen, keine bestätigten Zusammenhänge.

### 4. Doppelmeldungs-Erkennung
- Erkennt mögliche Duplikate über gleiche Ereignis-ID/URL oder Titelähnlichkeit plus räumlich/zeitliche Nähe.
- Markiert nur; löscht oder unterdrückt keine Quelle automatisch.

### 5. Historischer Ortsvergleich
- Lokales Ortsjournal speichert manuell eingegebene Beobachtungen mit aktuell ausgewählter Koordinate und Zeitstempel.
- Bis zu 100 Einträge, lokal im Browser-Speicher. Einträge können als Vergleichsgrundlage chronologisch betrachtet werden.
- Notizen werden nicht als bestätigte Tatsachen behandelt und nicht automatisch synchronisiert.

### 6. Nachvollziehbare Zuverlässigkeitsbewertung
- 0–100 Assistenzwert aus Datenquellentyp, gültigen Koordinaten, Zeitstempel, Titelqualität und unabhängigen ähnlichen Quellen.
- Faktoren werden einzeln offengelegt.
- Der Wert misst nur Datenvollständigkeit/Quellenvielfalt, niemals die Wahrheit einer Meldung.

### 7. Automatische Gebietsüberwachung
- Nutzer setzt bewusst eine Kartenposition und einen Radius von 1–250 km.
- Neue geladene öffentliche Ereignisse innerhalb des Radius werden hervorgehoben.
- Optional Browser-Benachrichtigungen nach ausdrücklicher Browserfreigabe.
- Überwachung läuft nur in der geöffneten Seite und prüft geladene Datenfeeds; kein Hintergrunddienst und keine heimliche Standorterfassung.

## Dateien
- `intelligence-core.js`: testbarer Analyse-Kern.
- `intelligence-pack.js`: Bedienoberfläche, lokale Speicherung, Ollama-Vision und Ereignisverarbeitung.
- `intelligence-pack.css`: responsive Darstellung.
- `tests/intelligence-check.mjs`: ausführbare Tests ohne externe Pakete.

## Datenschutz / Grenzen
Keine fremden Kameras, keine privaten Konten, keine Personenidentifikation, keine heimliche Standorterfassung. Die Gebietsüberwachung bezieht sich ausschließlich auf öffentliche Ereignisfeeds und die manuell ausgewählte Position. Browser-Local-Storage kann durch Nutzer oder Browserdatenlöschung entfernt werden. Für zuverlässige historische Satellitenvergleiche sind echte, datierte und geometrisch registrierte Bildserien erforderlich; Pixelvergleich allein bestätigt keine Veränderung.
