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
- Keine Hardwaresteuerung und keine Friday-API-Anbindung. Ein ausdrücklich aktivierter Online-Modus lädt optional CesiumJS 1.148.1, Cesium World Terrain und Cesium OSM Buildings nach Eingabe eines persönlichen Cesium-ion-Tokens. Ohne Token bleibt die lokale Offline-Vorschau aktiv.
- Das Online-Geodaten-Setup ist implementiert, aber noch nicht mit einem echten Token und im Browser-End-to-End getestet. Deshalb wird der Verbindungsstatus erst nach erfolgreichem Laden von Gelände-/Gebäudedaten als verbunden angezeigt.

## Geplante Architektur
1. **Presentation Layer:** Oberfläche, Szenenmenü, Vorschau, Status und Bedienung.
2. **Scene Layer:** austauschbare Szenenadapter für Globus, Stadt, Werkstatt, Markt und Lagezentrum.
3. **Projection Layer:** Projektor-Erkennung, Zieloberflächen, Auflösung, Orientierung, Helligkeit und Kalibrierung. Erst nach Prüfung des konkreten Geräts und seiner unterstützten Schnittstellen.
4. **Command Layer:** Übergabe erkannter Friday-Sprachbefehle an Szenen- und Projektionsaktionen. Die Demo-Eingabe ist kein echtes Spracherkennungssystem.
5. **Integration Layer:** klar definierte Adapter zu Fridays vorhandenen Modulen; keine direkten Änderungen an produktiven Modulen in diesem Beitrag.

## Technische Richtung
- Lokale 3D-Vorschau: natives WebGL ohne externe Pakete. Optionaler Online-Geodatenmodus: CesiumJS 1.148.1 über CDN, Cesium World Terrain und Cesium OSM Buildings über Cesium ion. Das persönliche Token wird nicht in Dateien oder localStorage geschrieben.
- Weitere öffentliche Datenquellen und ihr Integrationsstatus stehen in `DATENQUELLEN.md`. Öffentlich auffindbar bedeutet nicht automatisch frei weiterverwendbar; Lizenz, Attribution, Authentifizierung, Quoten und Aktualität werden je Datensatz geprüft.
- 3D-Szenen und Modelle: Three.js/WebGL; Importformate und Modellgrößen müssen festgelegt werden.
- Projektorsteuerung: bevorzugt standardisierte Betriebssystem-/Hersteller-Schnittstellen; keine Annahme, dass jeder Projektor fernsteuerbar ist.
- MacBook Air: externe Display-Anzahl und Auflösungen hängen vom exakten Chip-/Modelljahr und der Docking-/Displaytechnik ab. Vor dem Hardwarekauf verifizieren.
- Mehrflächenbetrieb: erst nach Hardwaretest verbindlich planen; keine Zusage für unabhängige Ausgänge auf jedem MacBook-Air-Modell.

## Nächste Umsetzungsschritte
- [x] Eigenständige Universal-Werkstatt als erste Konzeptstufe anbinden (keine zertifizierten CAD-/Fertigungsdaten).
- [ ] Szenenadapter mit einheitlichem Interface einführen.
- [x] Echte WebGL-3D-Globus-Szene als erste Engine-Probe integrieren.
- [x] Prozedurales 3D-Stadtmodell als interaktive Szenenprobe ergänzen.
- [x] Standortprofile für Stadt und Flughafen als getrennte schematische 3D-Szenen ergänzen.
- [x] Optionalen Cesium-Adapter für Gelände und globale OSM-3D-Gebäude ergänzen (Browser-/Token-Test noch offen).
- [x] Öffentliche Datenquellen, Lizenz- und Qualitätsanforderungen dokumentieren.
- [ ] Berlin FIS-Broker WMS/WFS-Layer und Copernicus-STAC-Satellitenebenen implementieren.
- [ ] Projektor-Verbindungsmodell und Gerätefähigkeiten spezifizieren.
- [ ] Sprachschnittstelle an Fridays vorhandenen Befehlsrouter anbinden.
- [ ] Tests für Mobil-/Desktoplayout, Befehlsrouting und Fehlerzustände ergänzen.
- [ ] Erst nach Prüfung der Friday-Hauptarchitektur Integrations-PR vorbereiten.

## Universal Engineering Workshop
- Details, Objektklassen, internes Datenmodell, Entwicklungsphasen und Grenzen stehen in `werkstatt/ARCHITEKTUR-WERKSTATT.md`.
- Zehn Fachrollen und ihre Prüfaufträge stehen in `werkstatt/AGENTEN-WERKSTATT.md`.
- Rechenumfang und Testergebnisse stehen in `werkstatt/PRUEFPROTOKOLL-WERKSTATT.md`.
- Der aktuelle Prototyp erreicht nur Konzeptgeometrie (L1) und einfache, explizit angenommene Geometriekennwerte (einzelne L2-Daten). Er ist keine Bemessungssoftware.

## Sicherheits- und Betriebsgrenzen
- Keine Zugangsdaten, API-Schlüssel oder personenbezogenen Daten in diesem Modul.
- Keine stillen Netzwerkzugriffe.
- Projektoraktionen benötigen eine explizite Verbindung und einen sichtbaren Status.
- Die Demo darf niemals den Eindruck erwecken, echte Projektoren oder Live-Daten seien bereits verbunden.

## Test
1. `index.html` lokal im aktuellen Browser öffnen. Die lokale Vorschau muss ohne Internet und Token funktionieren.
2. Alle fünf Szenen anwählen.
3. Projektionsflächen umschalten und Regler bedienen.
4. Beispielbefehle testen.
5. Desktop- und schmale Mobilansicht prüfen.
6. Statusmeldungen darauf prüfen, dass Simulation, Online-Geodaten und echte Hardware klar getrennt bleiben.
7. Optional einen Cesium-ion-Token mit Terrain-/OSM-Berechtigungen eingeben und den Online-Modus testen; Token nicht in Dateien oder Screenshots übernehmen.
8. Fehlerfälle (ungültiger Token, CDN-Ausfall, fehlende OSM-Gebäude) prüfen; die lokale Vorschau muss verfügbar bleiben.
9. Zehn Fachprüfrollen aus `AGENTEN.md` anwenden und Ergebnisse in `PRUEFPROTOKOLL.md` festhalten.
