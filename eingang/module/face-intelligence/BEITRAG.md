# FRIDAY Face Intelligence – Kamera- und Personen-Zentrale

## Ziel
Eine gemeinsame, lokale Zentrale für ausdrücklich autorisierte eigene Kameras, Live-Bild, Bewegungs-/Personenereignisse, freiwillig registrierte lokale Profile, Alarmregeln und Ereignisverlauf.

## Enthaltene Bausteine
- `face-intelligence-core.js`: Kameraregister, Einwilligungsprüfung, Ereignis-Timeline, Regeln.
- `camera-hub.js`: Browser-Kameras, Live-Stream-Freigabe, Bewegungsdetektion, Disconnect-all.
- `face-intelligence-panel.js`: responsive Kamera-Konsole als Web Component.
- `encrypted-vault.js`: AES-256-GCM-Tresor für lokale Metadaten und Regeln; Passwort wird nicht gespeichert.
- `camera-adapters.js`: Host-Adaptervertrag und Lifecycle-Verwaltung für RTSP, ONVIF, AVFoundation, Continuity und USB.
- `local-vision-adapter.js`: neutrale Pipeline für ein lokales Vision-Modell; normalisierte Erkennungsdaten ohne Bild-/Embedding-Rückgabe.
- Tests: Core, Berechtigungen, Profile, Regeln, Verschlüsselung, Adapter und Vision-Pipeline.

## Funktionsumfang
1. Eigene Mac-/USB-/Continuity-/Browser-Kameras über Browser-Media-API nach aktiver Freigabe.
2. RTSP-/ONVIF-/NVR-/native iOS- und macOS-Kameras über Host-Adapter-Schnittstellen.
3. Bewegungsereignisse durch lokalen Bildvergleich.
4. Lokale Vision-Modell-Anbindung über `localOnly: true`-Adapter.
5. Profile nur nach ausdrücklicher Einwilligung; Kern hält nur Profil-Metadaten.
6. Ereignisse, Zeitstempel, Kamera-ID, Konfidenz, Regeln und Alarmaktionen.
7. Verschlüsselte Speicherung der Metadaten und Regeln.
8. Export, Statusmeldungen und Kamera-Lifecycle-Verwaltung.

## Noch nicht vollständig enthalten
- Kein konkretes Face-Detection-/Matching-Modell oder Modellgewicht. Das muss für Mac/iPhone samt Lizenz, Performance und Offline-Betrieb ausgewählt und in den Host eingebunden werden.
- Keine fertigen RTSP-/ONVIF-/AVFoundation-Treiber: enthalten sind Adapter-Schnittstellen und Lifecycle-Verwaltung.
- Keine native Keychain-Implementierung: produktive Mac-/iOS-App muss Schlüssel über Keychain verwalten. WebCrypto-Tresor ist die plattformneutrale Verschlüsselungsvariante.
- Keine fertige Einbindung in die echte FRIDAY-Navigation, Benachrichtigungen oder Rollenverwaltung.
- Bewegungsdetektion erkennt Bildänderungen, nicht zuverlässig deren Ursache; Lichtwechsel können Fehlalarme auslösen.
- Dieses Repository ist eine Einreichungsablage; es installiert nichts in der laufenden FRIDAY-App.

## Sicherheit
- Nur eigene bzw. ausdrücklich autorisierte Kameras.
- Kamera startet erst nach aktivem Connect und OS-/Browserfreigabe; Disconnect stoppt Tracks.
- Keine heimliche Aufnahme oder fremde Kamera-/Kontonutzung.
- Keine Bilder, Frames, Embeddings oder biometrischen Vorlagen im Ereignisprotokoll oder Tresor.
- Vision-Adapter muss lokal laufen; keine Cloud-Übertragung.
- Profilabgleich nur für freiwillig registrierte Personen; Widerruf muss sofort wirksam werden.

## Prüfung
```sh
node --test eingang/module/face-intelligence/face-intelligence.test.js
node --test eingang/module/face-intelligence/face-intelligence-extended.test.js
```
Tests und Geräteintegration wurden in dieser GitHub-Umgebung nicht ausgeführt.
