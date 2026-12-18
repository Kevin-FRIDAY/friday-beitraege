# FRIDAY Immersive Projection Lab – technische Ausbaustufen

## Ziel
Eine eigenständige, später in Friday integrierbare Projektionsoberfläche. Das Modul soll Inhalte aus Friday auf eine oder mehrere Projektionsflächen bringen. Der aktuelle Stand ist eine Browser-Demo und verändert keine produktive Friday-Installation.

## Aktueller Stand
- Szenenumschaltung: Globus, Stadt, 3D-Werkstatt, Markt und Lagezentrum.
- Bedien-Demo für Projektionsflächen, Helligkeit, Skalierung und Kalibrierungsablauf.
- Textbefehle als lokale Demo-Routinglogik.
- Responsive Oberfläche im bestehenden Schwarz-/Neonorange-Stil.
- WebGL-3D-Engine ohne externe Laufzeitbibliothek: texturierter rotierbarer Globus sowie prozedurales 3D-Stadtmodell mit Gebäudekörpern und Bodengitter.
- Maus-/Touch-Drehung, Zoom und Reset per Doppelklick.
- Die Erdtextur ist eine stilisierte, lokal erzeugte Illustration; das Stadtmodell bleibt prozedural. Die BER-Ansicht bildet zwei parallele Bahnen und T1/T2 im Midfield schematisch ab. Als überprüfte Betreiber-Fakten werden 3.600 m Nordbahn, 4.000 × 60 m Südbahn und 1.900 m Abstand verwendet (Flughafen Berlin Brandenburg GmbH, Datenstand Juni 2025: https://corporate.berlin-airport.de/content/dam/corporate/de/unternehmen-presse/ber/flughafenanlagen-ber.pdf). Die relative 3D-Geometrie ist eine Visualisierung, keine Vermessung; Taxiwege, Bahnbreiten der Nordbahn und Detailpositionen sind nicht als präzise Geodaten modelliert. Keine Navigations- oder Betriebsdaten.
- Keine Hardwaresteuerung, keine Live-Daten und keine Friday-API-Anbindung.

## Geplante Architektur
1. **Presentation Layer:** Oberfläche, Szenenmenü, Vorschau, Status und Bedienung.
2. **Scene Layer:** austauschbare Szenenadapter für Globus, Stadt, Werkstatt, Markt und Lagezentrum.
3. **Projection Layer:** Projektor-Erkennung, Zieloberflächen, Auflösung, Orientierung, Helligkeit und Kalibrierung. Erst nach Prüfung des konkreten Geräts und seiner unterstützten Schnittstellen.
4. **Command Layer:** Übergabe erkannter Friday-Sprachbefehle an Szenen- und Projektionsaktionen. Die Demo-Eingabe ist kein echtes Spracherkennungssystem.
5. **Integration Layer:** klar definierte Adapter zu Fridays vorhandenen Modulen; keine direkten Änderungen an produktiven Modulen in diesem Beitrag.

## Technische Richtung
- 3D-Globus und Stadt-Prototyp: derzeit natives WebGL ohne externe Pakete. Für echte Geodaten, Gelände, Gebäude und Satellitenebenen wird später CesiumJS oder Three.js anhand von Lizenz-, Leistungs- und Offline-Anforderungen bewertet.
- 3D-Szenen und Modelle: Three.js/WebGL; Importformate und Modellgrößen müssen festgelegt werden.
- Projektorsteuerung: bevorzugt standardisierte Betriebssystem-/Hersteller-Schnittstellen; keine Annahme, dass jeder Projektor fernsteuerbar ist.
- MacBook Air: externe Display-Anzahl und Auflösungen hängen vom exakten Chip-/Modelljahr und der Docking-/Displaytechnik ab. Vor dem Hardwarekauf verifizieren.
- Mehrflächenbetrieb: erst nach Hardwaretest verbindlich planen; keine Zusage für unabhängige Ausgänge auf jedem MacBook-Air-Modell.

## Nächste Umsetzungsschritte
- [ ] Szenenadapter mit einheitlichem Interface einführen.
- [x] Echte WebGL-3D-Globus-Szene als erste Engine-Probe integrieren.
- [x] Prozedurales 3D-Stadtmodell als interaktive Szenenprobe ergänzen.
- [x] Standortprofile für Stadt und Flughafen als getrennte schematische 3D-Szenen ergänzen.
- [ ] Stadt-/Standortansicht mit echten Geodaten und klar gekennzeichneten Datenquellen ergänzen.
- [ ] Projektor-Verbindungsmodell und Gerätefähigkeiten spezifizieren.
- [ ] Sprachschnittstelle an Fridays vorhandenen Befehlsrouter anbinden.
- [ ] Tests für Mobil-/Desktoplayout, Befehlsrouting und Fehlerzustände ergänzen.
- [ ] Erst nach Prüfung der Friday-Hauptarchitektur Integrations-PR vorbereiten.

## Sicherheits- und Betriebsgrenzen
- Keine Zugangsdaten, API-Schlüssel oder personenbezogenen Daten in diesem Modul.
- Keine stillen Netzwerkzugriffe.
- Projektoraktionen benötigen eine explizite Verbindung und einen sichtbaren Status.
- Die Demo darf niemals den Eindruck erwecken, echte Projektoren oder Live-Daten seien bereits verbunden.

## Test
1. `index.html` lokal im aktuellen Browser öffnen.
2. Alle fünf Szenen anwählen.
3. Projektionsflächen umschalten und Regler bedienen.
4. Beispielbefehle testen.
5. Desktop- und schmale Mobilansicht prüfen.
6. Statusmeldungen darauf prüfen, dass Simulation und echte Hardware klar getrennt bleiben.
