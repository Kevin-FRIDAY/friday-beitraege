# FRIDAY – Projektor- und Hologramm-Hardware

**Status:** Integrations- und Beschaffungsgrundlage, keine bereits implementierte Hardwaresteuerung.

## Zielbild

Friday soll per Sprache einen Raumprojektor und einen separaten Hologramm-ähnlichen 3D-Displaykanal bedienen können. Beide Ausgabekanäle werden in der Software getrennt behandelt, können aber dieselbe Szene und denselben Auftrag erhalten.

Beispiele:
- „Friday, zeig mir Berlin an der Wand“ → Projektor-Ausgabe mit 2D-/3D-Szene.
- „Friday, zeig mir das Gebäude als drehbares 3D-Objekt“ → Hologramm-Display, sofern ein kompatibles Gerät angeschlossen ist.
- „Friday, projiziere die Brücke groß auf die Wand“ → Projektionsmapping/Flächenansicht.
- „Friday, zeig mir die Brücke als Explosionsmodell“ → 3D-Objektansicht auf einem kompatiblen 3D-Display.

## Die drei Hardwareklassen

| Klasse | Was sie tatsächlich kann | Friday-Anbindung |
|---|---|---|
| 1. Raumprojektor | Bild auf Wand, Leinwand oder geeignete Fläche projizieren | HDMI/USB-C-Displayausgabe; später Netzwerk-/Hersteller-API für Ein/Aus, Quelle und Status |
| 2. LED-Hologramm-Lüfter / POV-Display | Bewegte LED-Punkte erzeugen einen schwebend wirkenden 3D-/Videoeffekt | Gerätespezifische App, Controller oder unterstützte Datei-/Netzwerkschnittstelle; Modellkompatibilität vorher prüfen |
| 3. Pepper’s-Ghost-/Reflexionsaufbau | 3D-artige Illusion durch reflektierte Anzeige auf transparenter/halbtransparenter Fläche | Projektor oder Display plus exakt definierte Spiegel-/Foliengeometrie und kalibrierte Inhalte |

Ein LED-Hologramm-Lüfter ist kein klassischer Beamer und erzeugt kein echtes frei schwebendes volumetrisches Hologramm. Pepper’s Ghost ist eine optische Illusion. Ein normaler Projektor benötigt eine Projektionsfläche.

## Empfohlener Aufbau

1. **Raumprojektion zuerst:** Ein geeigneter 4K-Projektor wird als externer Bildschirm am Mac betrieben. Friday rendert die Szene im Projection-Lab und gibt sie als Vollbild aus.
2. **Kalibrierung:** Projektionsfläche, Seitenverhältnis, Auflösung, Bildausrichtung, Helligkeit und Keystone/Geometrie werden als eigenes Geräteprofil gespeichert. Für präzises Projection Mapping ist eine Kamera-/Kalibrierungsstufe erforderlich.
3. **Hologrammkanal separat:** Erst nach Auswahl eines konkreten Hologramm-Displays wird ein passender Adapter gebaut. Es gibt keinen universellen Standard, der alle Lüfter/Displays steuert.
4. **Gemeinsame Szenenquelle:** Globe, Stadt, CAD-Modell, Markt und Lagezentrum liefern eine gemeinsame Szenenbeschreibung; jeder Ausgabekanal rendert daraus sein kompatibles Format.
5. **Sicherer Fallback:** Ist das Hologramm-Gerät nicht erreichbar, bleibt die Szene auf dem Projektor oder Mac-Display sichtbar.

## Software-Schnittstellen

Geplante Adapter:
- `ProjectorDisplayAdapter`: erkannte Displays, Auflösung, Seitenverhältnis, Position und Vollbildausgabe.
- `ProjectorControlAdapter`: optionaler Hersteller-/Netzwerkadapter für Gerätestatus, Ein/Aus und Quelle; nur bei dokumentierter API.
- `HologramDisplayAdapter`: gerätespezifische Medien-/Controller-Schnittstelle, Profil für Auflösung, Bildformat, Drehung und Wiedergabesteuerung.
- `ProjectionCalibration`: Testmuster, Eckpunkte, Homographie-/Warp-Parameter und gespeicherte Raumprofile.
- `SceneOutputRouter`: verteilt dieselbe Friday-Szene auf Projektor, Hologramm-Display und internes Display.

## Vor dem Hardwarekauf zu prüfen

- Native Auflösung und Helligkeit des Projektors sowie tatsächlicher Abstand zur Wand.
- Throw Ratio und benötigte Bildbreite; Ultra-Short-Throw nur bei passender Aufstellfläche.
- HDMI-/USB-C-Kompatibilität mit dem konkreten MacBook-Air-Modell.
- Ob das Hologramm-Gerät offene Medienformate oder eine dokumentierte API unterstützt.
- Größe, Betrachtungswinkel, Lautstärke, Schutzabdeckung und sichere Montage eines rotierenden LED-Displays.
- Ob Inhalte lokal und ohne Cloudkonto übertragen werden können.

## Grenzen / Freigabestatus

- Das bestehende Projection-Lab steuert aktuell keine reale Projektorhardware.
- Es gibt noch keinen Hologramm-Display-Treiber und keine Geräteerkennung.
- Die Oberfläche simuliert Projektionsflächen und Kalibrierung nur.
- Ein echter Hologramm-Effekt ist abhängig von der konkreten Hardware und darf nicht als Funktion eines normalen Beamers versprochen werden.
- Vor einer konkreten Einkaufsliste müssen das genaue MacBook-Air-Modell, gewünschte Bildgröße, Raumabstand und Hologramm-Gerät feststehen.

## Quellen und technische Einordnung

- LED-POV-/Hologramm-Lüfter erzeugen das Bild über LEDs auf rotierenden Flügeln; Geräte unterscheiden sich bei App, Medienformat und Synchronisation: https://holofanco.com/resources/what-is-a-hologram-fan
- Pepper’s Ghost ist eine Reflexionsillusion mit transparenter/halbtransparenter Fläche, kein frei schwebendes volumetrisches Hologramm: https://www.uspto.gov/sites/default/files/documents/Ellen-Ochoa-trading-card-lesson-plan_accessible.pdf
