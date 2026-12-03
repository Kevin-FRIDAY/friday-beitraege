# FRIDAY Face Intelligence – Kamera- und Personen-Zentrale

## Ziel
Eine gemeinsame, lokale Zentrale für ausdrücklich autorisierte eigene Kameras, Live-Bild, Bewegungs-/Personenereignisse, freiwillig registrierte lokale Profile, Alarmregeln und Ereignisverlauf.

## Enthaltene Bausteine
- `face-intelligence-core.js`: Kameraregister mit expliziter Autorisierungsbestätigung, Profil-Metadaten mit Einwilligungsprüfung, Ereignis-Timeline, Alarmregel-Auswertung, Export.
- `camera-hub.js`: Browser-Kameraliste, expliziter Connect/Disconnect, Kamera-Status, lokale Frame-basierte Bewegungsdetektion, Disconnect-all.
- `face-intelligence.test.js`: Node-Testfälle für Berechtigungen, Profile, Ereignisse, Regeln und lokalen Vision-Adapter.
- `INTEGRATION.md`: Host-Adapter und Ausbaugrenzen.

## Funktionsumfang
1. Eigene Mac-/USB-/Continuity-/Browser-Kameras über Browser-Media-API nach aktiver Freigabe.
2. RTSP-/ONVIF-/NVR-/native iOS- und macOS-Kameras über einen vom FRIDAY-Host bereitgestellten Transportadapter.
3. Bewegungsereignisse durch lokalen Bildvergleich.
4. Personen-/Gesichtserkennung über austauschbaren lokalen Vision-Adapter; der Kern akzeptiert nur Adapter mit `localOnly: true`.
5. Profile werden nur nach ausdrücklicher Einwilligung angelegt. Der Kern speichert nur Profil-ID, Anzeigename und Einwilligungsstand, keine Bilder oder Embeddings.
6. Ereignisse, Zeitstempel, Kamera-ID, Konfidenz, Regeln und Alarmaktionen.
7. Ereignisexport und Statusmeldungen.

## Grenzen
- Ein vollständiges Face-Detection-/Embedding-Modell ist nicht enthalten. Dafür muss im FRIDAY-Hauptprojekt ein geprüftes lokales Vision-Modell eingebunden werden.
- Die Browser-Kamera-API kann keine beliebigen RTSP-/ONVIF-Streams direkt öffnen; hierfür ist ein nativer, authentifizierter Host-Adapter nötig.
- Bewegungsdetektion erkennt Bildänderungen, nicht zuverlässig deren Ursache. Lichtwechsel, Schatten und Kamerabewegung können Fehlalarme auslösen.
- Dieses Repository ist eine Einreichungsablage. Es verändert oder installiert nichts in der laufenden FRIDAY-App.

## Sicherheit
- Nur eigene bzw. ausdrücklich autorisierte Kameras.
- Keine heimliche Aufnahme, keine fremden Kameras/Konten und keine Identifizierung auf fremdem Videomaterial.
- Kamera startet erst nach aktivem Connect und Browserfreigabe; Disconnect stoppt Tracks.
- Keine Frames, Bilder, Embeddings oder biometrischen Vorlagen im Ereignisprotokoll.
- Vision-Adapter muss lokal laufen; keine Cloud-Übertragung.
- Profile nur für freiwillig registrierte Personen und nur für diesen privaten, autorisierten Kamerakontext.

## Prüfung
Ausführen:
```sh
node --test eingang/module/face-intelligence/face-intelligence.test.js
```
Zusätzlich sind Geräte-/Browserprüfungen im tatsächlichen FRIDAY-Host erforderlich.
