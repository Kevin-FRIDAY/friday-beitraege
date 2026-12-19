# Prüfprotokoll – FRIDAY Immersive Projection

**Prüfstand:** 18.12.2026  
**Branch:** feature/immersive-projection-webgl  
**PR:** #22 (Draft)  
**Prüfumfang:** isoliertes Modul eingang/module/immersive-projection/

## Kurzurteil

Die lokale WebGL-Demo und der optionale Cesium-Verbindungsablauf bestehen Parser- und simulierte Laufzeitprüfungen. Der Fehlerpfad bei fehlendem Token und CDN-Ausfall lässt die lokale Vorschau aktiv. Ein echter Browser-Render, ein echtes Cesium-ion-Konto, Live-Datenquellen, Mobilgeräte und Projektor-Hardware wurden in dieser Umgebung nicht getestet. Der Beitrag ist deshalb weiterhin ein geprüfter Prototyp, kein produktionsreifes oder fehlerfrei garantiertes System.

## Automatisierte / reproduzierte Prüfungen

| Prüfung | Ergebnis | Hinweis |
|---|---|---|
| JavaScript-Parser (new Function) | BESTANDEN | Kein Syntaxfehler im aktuellen Script |
| HTML-Pflicht-IDs | BESTANDEN | Alle vom Script benötigten Kern-IDs im HTML vorhanden |
| Szenenwechsel | BESTANDEN (Mock-DOM) | Globus, Stadt, Werkstatt, Markt und Lagezentrum |
| BER-Befehl | BESTANDEN (Mock-DOM) | Nord-/Südbahn-Fakten und Schemamodus korrekt angezeigt |
| Leeres Cesium-Token | BESTANDEN (Mock-DOM) | Kein Online-Aufruf; verständliche Eingabeaufforderung |
| Cesium-Erfolgspfad | BESTANDEN (Mock-DOM) | Token wird aus Eingabefeld geleert, Gebäude-Layer hinzugefügt, Karte sichtbar |
| Wechsel zurück zu Offline | BESTANDEN (Mock-DOM) | Online-Container ausgeblendet, lokale Vorschau wieder sichtbar |
| CDN-Fehlerpfad | BESTANDEN (Mock-DOM) | Fehlerstatus, Button wird reaktiviert, Offline-Vorschau bleibt verfügbar |
| Geheimnisse im Code | BESTANDEN (statische Prüfung) | Kein fest codiertes API-Token erkannt |
| GitHub Actions Vorprüfung | BESTANDEN | Geänderte Dateien, Ablagepfad, BEITRAG.md, Dateigrößen und Geheimnissuche erfolgreich; Run 50306744603 |
| Echtes Browser-Rendering | OFFEN | Kein echter Chromium-/Safari-Renderlauf durchgeführt |
| Reale Cesium-Daten | OFFEN | Kein gültiges persönliches Token verwendet |
| iPhone / MacBook Air | OFFEN | Reale Geräte- und GPU-Prüfung fehlt |
| Projektor-Hardware | OFFEN | Keine Geräteverbindung vorhanden |

**Wichtig:** Mock-DOM-Tests simulieren Browserobjekte und den Cesium-Anbieter. Sie ersetzen keine echten Browser-, Netzwerk-, Lizenz-, Konto- oder Hardwaretests.

## Zehn Fachprüfrollen

| Rolle | Ergebnis | Befund |
|---|---|---|
| 1 – Systemarchitekt | TEILWEISE | Modul ist isoliert; echte Friday-API-Verträge noch nicht vorhanden |
| 2 – 3D/WebGL | TEILWEISE | Parser und Szenenlogik geprüft; echter GPU-Render und Kontextverlust offen |
| 3 – GIS/Geodaten | TEILWEISE | Cesium-Adapter und BER-Standortprofile vorhanden; FIS-Broker-Layer und CRS-/Höhenprüfung offen |
| 4 – Open-Data/API | BESTANDEN (Recherche) | Öffentliche Quellen und Grenzen dokumentiert; nur Cesium-Adapter implementiert |
| 5 – Datenqualität/Provenienz | TEILWEISE | BER-Quelle und OSM-Attribution dokumentiert; Zeitstempel je Layer und Quellenstatus-UI fehlen |
| 6 – Security/Datenschutz | TEILWEISE | Kein fest codiertes Token, kein localStorage; echtes Token-/Netzwerk-Audit offen |
| 7 – Performance/Geräte | OFFEN | MacBook-Air- und iPhone-Lasttest nicht ausgeführt |
| 8 – UX/Barrierefreiheit | TEILWEISE | Status- und Fallback-Meldungen vorhanden; Screenreader-/Tastaturtest offen |
| 9 – Test/Fehleranalyse | TEILWEISE | Parser und Mock-Laufzeitpfade geprüft; echter Browser-Test fehlt |
| 10 – Friday-Integration/Hardware | OFFEN | Sprachrouter, Projektorprotokolle, Kalibrierung und Mehrflächenbetrieb nicht integriert |

## Noch notwendige Freigabeschritte

1. Im aktuellen Safari und Chromium öffnen und alle fünf Szenen visuell prüfen.
2. Mit eigenem Cesium-ion-Token Gelände und OSM-Gebäude tatsächlich laden; Token danach widerrufen/erneuern, falls es in einem Testsystem sichtbar geworden ist.
3. Berlin und BER in echter Geodatenansicht prüfen; Lage, Maßstab, Datenabdeckung und Attribution kontrollieren.
4. Ungültiges Token, fehlende Berechtigung, CDN-Ausfall und langsame Verbindung prüfen.
5. iPhone und konkretes MacBook Air auf FPS, Speicher und thermische Dauerlast prüfen.
6. FIS-Broker-, Copernicus-, DWD-, VIZ- und GovData-Adapter einzeln implementieren und mit Quellen-/Lizenz-/Zeitstempeltests versehen.
7. Friday-Sprachrouter und Projektorhardware erst nach Prüfung ihrer echten Schnittstellen anbinden.

## Release-Entscheidung

**Status: WEITERENTWICKLUNG / NICHT PRODUKTIONSFREIGEGEBEN.**

Der Draft bleibt offen. Keine Änderung an der installierten Friday-Version. Nutzeraktion erforderlich: später eigenes Cesium-ion-Token bereitstellen und Browser-/Hardwaretests ausführen. Kein Token in GitHub einchecken.


## Nachtrag: Universal Engineering Workshop (18.12.2026)

- Werkstatt-Unterseite und Verknüpfung aus dem Projection-Lab ergänzt.
- 11 Objektklassen, vier schematische Brückentypen, parametrische WebGL-Konzeptgeometrie und JSON-Projektexport.
- Zehn Fachrollen dokumentiert; keine zehn autonomen Agentenprozesse gestartet.
- Parserprüfungen für Werkstatt und Projection-Router bestanden.
- 25 UI-Selektoren ohne fehlende HTML-IDs.
- Mock-DOM-/WebGL-Prüfung aller elf Objektklassen bestanden.
- Auftragsübergabe „Friday, baue eine Brücke über das Tal“ im Mock-DOM geprüft.
- Geometrie-/Lastsummen-Testfall: 960 m², 336 m³, 806,4 t und 4.800 kN bei den dokumentierten Eingabeannahmen.
- Ungültige Maße werden abgefangen.
- GitHub Actions Vorprüfung für Commit `e1100cb9d56b14e55eb736ed350da84b9f196589` erfolgreich (Run 50308614764).

Die Werkstatt bleibt auf Konzeptstufe L1. Es gibt keine Tragfähigkeits-/Sicherheitsbemessung, keine validierten FEM-/CFD-Solver, keine normgerechten Bau-/Fertigungszeichnungen und keine CAD-Fertigungsfreigabe. Echter Browser-/GPU-Render, iPhone-/Mac-Test und fachliche Ingenieurfreigabe sind offen.
