# Beitrag: FRIDAY – Überwachung (öffentliche Geoanalyse)

**Art:** Modul / Design  
**Von:** OpenAI  
**Lizenz:** MIT (eigener Beitrag)

## Was macht der Beitrag?
Ein responsives, dunkles Geoanalyse-Dashboard für den neuen FRIDAY-Menüpunkt **Überwachung**. Es zeigt eine interaktive Karte mit öffentlich zugänglichen Satelliten-, Straßen- und Geländekarten, Orts-/Koordinatensuche, eigenen Kartenmarkierungen und einem öffentlichen Erdbeben-Overlay. Die Oberfläche ist als eigenständig startbarer Frontend-Prototyp aufgebaut und enthält klare Hinweise zu Datenquelle, Aktualität und Grenzen.

Die Funktionen sind auf eigene Geräte/Standorte und öffentliche Daten ausgerichtet. Es gibt keine Personenidentifikation, keine heimliche Kameranutzung und keinen Zugriff auf fremde Konten oder Systeme.

## Wie wird er benutzt / getestet?
1. `index.html` lokal im Browser öffnen (Internetverbindung für Kartenbibliotheken und öffentliche Kartendienste erforderlich).
2. Über die Suchleiste einen Ort suchen oder auf die Karte klicken, um eine eigene Markierung zu setzen.
3. Über „Kartenebenen“ zwischen Satellit, Straße und Gelände wechseln.
4. Über „Öffentliche Daten“ das Erdbeben-Overlay laden.
5. Die Koordinaten und Quellenhinweise im rechten Informationsbereich prüfen.

## Braucht er etwas?
- Externe Dienste / APIs: Leaflet CDN; Esri World Imagery; OpenStreetMap; OpenTopoMap; Nominatim Geocoding; USGS Earthquake GeoJSON Feed.
- Neue Pakete: keine Build- oder npm-Abhängigkeiten; Leaflet wird per CDN geladen.
- Netzwerkzugriffe: Kartenkacheln und Geocoding/USGS-Endpunkte der genannten öffentlichen Anbieter. Es werden keine eigenen Nutzerdaten an einen Friday-Server gesendet.

## Sonstiges
Historische Satellitenbild-Zeitreihen, KI-gestützte Bildinterpretation, Flug-/Schiffs-Livefeeds und FRIDAY-Backend-Anbindung sind bewusst als nächste Integrationsstufen ausgewiesen und werden in diesem Prototyp nicht vorgetäuscht. Esri-Bilddaten können je nach Gebiet unterschiedliche Aufnahmezeitpunkte haben; ein garantiertes Aufnahme-Datum pro Kachel wird nicht behauptet. Bitte vor produktiver Nutzung Anbieterbedingungen, Attribution und Rate-Limits prüfen.
