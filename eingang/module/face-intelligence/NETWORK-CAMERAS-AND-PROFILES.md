# Lokaler Profilabgleich und Netzwerkkameras

## Freiwilliger Profilabgleich
`local-profile-matcher.js` ergänzt die lokale Vision-Pipeline um Profilregistrierung und Ähnlichkeitsabgleich. Das FRIDAY-Hostmodell muss `describeFace(frame, { localOnly: true })` bereitstellen und einen stabilen Merkmalsvektor liefern. Rohbilder werden nicht gespeichert. Die Merkmalsvektoren sind biometrische Daten und werden ausschließlich über den verschlüsselten Tresor gespeichert.

- Registrierung nur nach expliziter Einwilligung der betroffenen Person.
- Matching nur gegen aktive Profil-IDs, die der Host ausdrücklich freigibt.
- Mehrdeutige Treffer werden nicht zugeordnet.
- Widerruf/Löschung entfernt das Profil aus dem lokalen Vergleich.
- Keine Cloud-Verarbeitung, keine Emotionen oder sensiblen Eigenschaften.
- Zugang zum Tresor benötigt ein Benutzerpasswort; Passwörter nie im Code hinterlegen.

Beispiel:
```js
const matcher = createLocalProfileMatcher({ vision: localModel, vault });
await matcher.unlock(userPassphrase);
await matcher.enroll({ profileId, frame, consentConfirmed: true, passphrase: userPassphrase });
const result = await matcher.match(frame, { activeProfileIds: registry.listProfiles().filter(p => p.active).map(p => p.id) });
```

## ONVIF / RTSP auf dem Mac-Host
`network-camera-host.js` enthält:
- WS-Discovery im lokalen Netz für ONVIF-Geräte.
- ONVIF-Medienabfrage und Anforderung der RTSP-Stream-Adresse mit WS-Security UsernameToken.
- RTSP-Transport über einen lokalen FFmpeg-Prozess (TCP) mit JPEG-Frame-Ausgabe.
- Abbruch der Sitzung über `session.stop()`.

Voraussetzungen:
1. Node.js-Host mit UDP-Multicast-Unterstützung im selben LAN wie die Kameras.
2. FFmpeg lokal installiert und für FRIDAY erreichbar (`ffmpeg -version`).
3. Kamera muss ONVIF aktivieren und einen Benutzer mit minimalen Leserechten bereitstellen.
4. RTSP/ONVIF nur für Kameras verwenden, die dem Betreiber gehören oder ausdrücklich freigegeben wurden.
5. Das FRIDAY-Frontend erhält nur Geräte-ID und Status; URLs/Passwörter bleiben im lokalen Host.

**Wichtige Grenzen:** Netzwerksegmentierung, Kamera-Firmware und ONVIF-Varianten unterscheiden sich. Manche Hersteller verlangen Digest-Authentifizierung oder zusätzliche SOAP-Namespaces; diese Geräte benötigen einen angepassten Hostadapter. RTSP-URLs können Zugangsdaten enthalten und dürfen weder geloggt noch an Browser/Cloud gesendet werden. FFmpeg-Prozessargumente können auf dem lokalen Betriebssystem für privilegierte lokale Benutzer sichtbar sein. Vor produktivem Betrieb Xcode-/Node-Integration, Berechtigungen und Gerätekompatibilität testen.
