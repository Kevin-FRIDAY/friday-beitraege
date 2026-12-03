# Integrationsvertrag – FRIDAY Face Intelligence

## Initialisierung
```js
import { createRegistry, validateLocalVisionAdapter } from "./face-intelligence-core.js";
import { FridayCameraHub } from "./camera-hub.js";

const registry = createRegistry();
const cameraHub = new FridayCameraHub();
```

## Kamera verbinden
Die Oberfläche zeigt die verfügbare Kameraliste. Erst nach Klick auf „Verbinden“ wird `getUserMedia` aufgerufen. Nach erfolgreicher Freigabe:
- Kamera im Registry mit `authorized: true` registrieren.
- `cameraHub.connect(deviceId, videoElement)` aufrufen.
- Statusereignisse in die gemeinsame Zentrale übernehmen.
- Bei Schließen/Logout/Fehler `disconnectAll()` ausführen.

## Bewegungsereignisse
```js
cameraHub.addEventListener("motion", ({ detail }) => {
  const result = registry.recordEvent({ cameraId: detail.cameraId, type: "motion",
    at: detail.at, details: { changedRatio: detail.changedRatio } });
  // result.alerts an FRIDAY-Alarmzentrale übergeben
});
```

## Lokaler Vision-Adapter
Der Host darf einen lokalen Adapter registrieren:
```js
const vision = validateLocalVisionAdapter({
  localOnly: true,
  async detect(frame) {
    // Lokales Modell; keine Netzwerk- oder Cloud-Anfragen.
    // Ergebnis: neutrale Boxen/Personenzahl und – falls aktiviert –
    // ausschließlich Abgleich mit freiwillig registrierten lokalen Profilen.
  }
});
```
Der Adapter darf nicht automatisch fremde Personen identifizieren. Ereignisse enthalten nur Profil-ID/Label und Modellkonfidenz, niemals Bilddaten oder Embeddings.

## Profilverwaltung
`registry.registerProfile(profile, { consentConfirmed: true })` verlangt eine explizite Bestätigung. In der produktiven Host-App muss diese Bestätigung an eine sichtbare Einwilligungsoberfläche gebunden werden. Profile müssen einzeln löschbar sein; Widerruf stoppt den Profilabgleich sofort.

## Kamera-Transport
- Browser/USB/Continuity: `getUserMedia` (je nach Browser-/OS-Freigabe).
- RTSP/ONVIF/NVR: nativer FRIDAY-Adapter mit gespeicherten Zugangsdaten im OS-Schlüsselbund; niemals URL/Passwort in Logs oder Exporten.
- iOS/macOS: native AVFoundation-/AVCaptureSession-Bridge.
- Keine offenen Kamera-Ports oder ungeschützten Streams ins Internet exponieren.

## Noch notwendige Integration
- UI-Ansicht und Navigationspunkt in der tatsächlichen FRIDAY-App.
- Lokales Vision-Modell und dessen Lizenz-/Leistungsprüfung.
- Verschlüsselte Persistenz für Profil-Metadaten und Regeln; Schlüssel im macOS Keychain/iOS Keychain.
- RTSP-/ONVIF-/AVFoundation-Adapter.
- Benachrichtigungsadapter, Rechte-/Rollenmodell, Aufbewahrungsfristen und Geräte-Tests.
