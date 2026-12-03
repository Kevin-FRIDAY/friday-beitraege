# Integrationsvertrag – FRIDAY Face Intelligence

## Initialisierung
\`\`\`js
import { createRegistry, validateLocalVisionAdapter } from "./face-intelligence-core.js";
import { FridayCameraHub } from "./camera-hub.js";
import { CameraTransportManager } from "./camera-adapters.js";
import { createEncryptedVault } from "./encrypted-vault.js";
import { createVisionPipeline } from "./local-vision-adapter.js";

const registry = createRegistry();
const cameraHub = new FridayCameraHub();
const transports = new CameraTransportManager();
const vault = createEncryptedVault(localStorage);
\`\`\`

## Verschlüsselte lokale Speicherung
\`encrypted-vault.js\` verschlüsselt Regeln und Profil-Metadaten vor dem Schreiben mit AES-256-GCM. Der Schlüssel wird aus einem vom Benutzer eingegebenen Passwort mit PBKDF2-SHA-256 (310.000 Iterationen) abgeleitet; das Passwort wird nicht gespeichert. Ein falsches Passwort oder veränderte Daten führen zu einem Fehler.

\`\`\`js
await vault.save(registry.exportSnapshot(), userEnteredPassphrase);
const snapshot = await vault.load(userEnteredPassphrase);
\`\`\`
Für die produktive macOS-/iOS-App soll der Host einen Keychain-gestützten Schlüsseladapter bereitstellen. Browser-localStorage ist nur ein verschlüsselter Speicherumschlag, keine gleichwertige OS-Keychain-Sicherheitsgrenze. Niemals Bilder, Frames, Embeddings oder biometrische Templates in diesem Tresor ablegen.

## Kamera verbinden
Browser-Kameras: Erst nach Klick auf „Verbinden“ wird \`getUserMedia\` aufgerufen. Für RTSP/ONVIF/NVR und native AVFoundation-Kameras registriert der FRIDAY-Host Adapter über \`CameraTransportManager\`. Der Adapter verwaltet Authentifizierung intern und liefert keine Passwörter oder Zugangsdaten an das Dashboard. Kamera-Zugangsdaten liegen im OS-Schlüsselbund; die Weboberfläche erhält höchstens eine opaque credentialRef.

## Bewegungsereignisse
\`\`\`js
cameraHub.addEventListener("motion", ({ detail }) => {
  const result = registry.recordEvent({ cameraId: detail.cameraId, type: "motion",
    at: detail.at, details: { changedRatio: detail.changedRatio } });
  // result.alerts an FRIDAY-Alarmzentrale übergeben
});
\`\`\`

## Lokale Vision-Engine
\`local-vision-adapter.js\` stellt eine neutrale Pipeline bereit. Der FRIDAY-Host muss ein konkretes, lokal laufendes Modell samt Lizenzprüfung einbinden und als Adapter mit \`localOnly: true\` bereitstellen. Die Pipeline gibt nur Erkennungstyp, Konfidenz und normalisierte Bildkoordinaten zurück; keine Frames, Crops, Embeddings oder Templates.

Ein Modellpaket ist bewusst noch nicht fest verdrahtet: Modell, Laufzeit und Lizenz müssen zur Zielplattform (Mac/iPhone) passen und vor dem Einsatz geprüft werden. Der Adapter darf Profilabgleich ausschließlich für ausdrücklich registrierte Personen durchführen und muss widerrufene Profile sofort ausschließen.

## Profilverwaltung
\`registry.registerProfile(profile, { consentConfirmed: true })\` verlangt eine explizite Bestätigung. In der produktiven Host-App muss diese Bestätigung an eine sichtbare Einwilligungsoberfläche gebunden werden. Profile müssen einzeln löschbar sein; Widerruf stoppt den Profilabgleich sofort.

## Noch notwendige Integration
- Tatsächliche FRIDAY-Navigation und Mount der Web Component.
- Konkretes, lizenziertes lokales Vision-Modell für macOS/iOS – noch nicht mitgeliefert.
- Native Keychain-Implementierung für macOS/iOS; der WebCrypto-Tresor ist die plattformneutrale Verschlüsselungsvariante.
- RTSP-/ONVIF-/AVFoundation-Hostadapter; hier sind Schnittstellen und Lifecycle-Verwaltung enthalten, keine fertigen Kamera-Treiber.
- Benachrichtigungsadapter, Rechte-/Rollenmodell, Aufbewahrungsfristen und Geräte-Tests.
