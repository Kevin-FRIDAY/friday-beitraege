# Native FRIDAY Face Intelligence (macOS / iOS)

Diese Swift-Bausteine ergänzen die Browser-Komponente um native Apple-Funktionen:

- **Keychain:** `FridayKeychainVault.swift` speichert Schlüssel bzw. opaque Credential-Referenzen im Apple-Schlüsselbund.
- **Kamera:** `FridayCameraCapture.swift` nutzt AVFoundation nach sichtbarer Kamera-Freigabe. Es wird nicht automatisch aufgezeichnet.
- **Lokale Gesichtserkennung:** `FridayVisionFaceDetector.swift` nutzt Apples Vision-Framework zur Erkennung von Gesichtsregionen direkt auf dem Gerät. Es gibt keine Cloud-Anfrage und keinen Modell-Download.
- **Netzwerkkameras:** `FridayNetworkCameraContract.swift` definiert die Host-Schnittstelle für RTSP/ONVIF. Ein konkreter Transport ist noch nicht enthalten und muss nach Lizenz-, Sicherheits- und Sandbox-Prüfung ergänzt werden.

## Wichtig: Erkennung ist nicht Identifizierung

Apple Vision liefert hier Gesichtspositionen und Konfidenz. Dieser Baustein identifiziert keine Person, erstellt keine biometrischen Profile und speichert keine Gesichtsvorlagen. Ein freiwilliger Profilabgleich ist damit noch nicht implementiert.

## Einbindung

1. Dateien dem macOS-/iOS-App-Target hinzufügen.
2. In den App-Targets die Kamera-Berechtigungstexte setzen:
   - macOS/iOS: `NSCameraUsageDescription`
3. `FridayCameraCapture.requestAccess()` erst nach einer klaren Nutzeraktion aufrufen.
4. SampleBuffer lokal an `FridayVisionFaceDetector.detect(in:)` übergeben.
5. Schlüssel und Kamera-Credential-Referenzen über `FridayKeychainVault` speichern; niemals Passwörter an die Web-UI geben.
6. Beim Verlassen des Überwachungsbereichs immer `stop()` ausführen.

## Plattform- und Testhinweise

Die Dateien benötigen Apple-Plattformen mit AVFoundation, Vision und Security. Für macOS/iOS müssen Deployment-Targets, Berechtigungen und Swift-Version im bestehenden Xcode-Projekt abgeglichen werden. Diese Einreichungsablage enthält kein vollständiges Xcode-Projekt; die nativen Dateien wurden hier nicht mit Xcode kompiliert und nicht auf echten Kameras getestet.
