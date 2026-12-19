# Beitrag: FRIDAY Immersive Projection Lab

**Art:** Modul / Code / Design  
**Von:** OpenAI  
**Lizenz:** MIT

## Was macht der Beitrag?
Dieser isolierte Prototyp zeigt eine erste Bedienoberfläche für FRIDAYs immersives Projektionssystem. Er enthält eine Szenenauswahl für Globus, Stadt, 3D-Werkstatt, Markt und Lagezentrum, eine Vorschaufläche, simulierte Projektionsflächen, Helligkeits- und Skalierungsregler sowie eine Befehlszeile.

Der aktuelle Stand enthält eine lokale WebGL-3D-Vorschau für Globus, prozedurales Stadtmodell und eine schematische BER-Flughafenansicht mit zwei parallelen Start-/Landebahnen und T1/T2 im Midfield. Textbefehle wie „Zeig mir Berlin“ und „Zeig mir den Flughafen BER“ wählen unterschiedliche 3D-Szenen. In der BER-Ansicht werden Betreiberangaben (Datenstand Juni 2025) zu Nordbahn (3.600 m), Südbahn (4.000 × 60 m) und Bahnabstand (1.900 m) angezeigt und proportional angenähert. Quelle: Flughafen Berlin Brandenburg GmbH, https://corporate.berlin-airport.de/content/dam/corporate/de/unternehmen-presse/ber/flughafenanlagen-ber.pdf. Das 3D-Modell ist trotzdem nur eine schematische Visualisierung; es ist keine präzise Karte, Vermessung oder Navigationsdarstellung. Ein optionaler Online-Modus lädt nach bewusster Eingabe eines persönlichen Cesium-ion-Tokens CesiumJS 1.148.1, Geländedaten und globale OSM-3D-Gebäude. Das Token wird nur im Arbeitsspeicher der Seite gehalten und nicht in Repository oder localStorage gespeichert. Der Online-Modus wurde noch nicht mit einem echten Token und in einem Browser-End-to-End-Test verifiziert. Es gibt weiterhin keine Projektor-Hardwaresteuerung und keine Friday-API-Anbindung. Weitere geprüfte öffentliche Quellen und ihr Status sind in `DATENQUELLEN.md` dokumentiert. Die neue Universal-Werkstatt liegt unter `werkstatt/index.html` und kann aus der Projection-Oberfläche geöffnet werden. Konstruktionsbefehle wie „Friday, baue eine Brücke“ werden an die Werkstatt übergeben; dort entstehen parametrische Konzeptmodelle für Brücken, Gebäude, Autos, Flugzeuge, Schiffe, U-Boote, Turbinen, Krane/Bagger, Maschinen, Werkzeuge und Schrauben. Die aktuelle Version bietet eine interaktive WebGL-Konzeptvorschau, einfache geometrische Kennwerte einen JSON-Projektexport und eine schematische SVG-Konzeptzeichnung mit Maßangaben und ausdrücklichem Nicht-Baufreigabe-Hinweis. Die Domänenmatrix und das versionierte Projekt-Datenschema liegen in `werkstatt/DOMAEN-MATRIX.md` und `werkstatt/PROJEKTSCHEMA.json`. Neu hinzugekommen ist ein lokaler GeoJSON-LineString-Import: Er prüft WGS84-Koordinaten, schätzt die Linienlänge und übernimmt sie als Spannweiten-Startwert; Herkunft und Qualitätsgrenzen werden mitexportiert. Die CAD-/Geodaten-Roadmap empfiehlt OCCT als nativen B-Rep-/STEP-Kern und IfcOpenShell als BIM-Ergänzung, beide sind noch nicht integriert. Details in `werkstatt/CAD-GEODATEN-PIPELINE.md`. Sie erstellt noch keine zertifizierten CAD-/Bau-/Fertigungsunterlagen und berechnet keine Tragfähigkeit.

## Wie wird er benutzt / getestet?
1. Die Datei index.html in einem aktuellen Browser öffnen.
2. Zwischen den Szenen wechseln.
3. Projektionsflächen aktivieren/deaktivieren.
4. Helligkeit und Ansichtsgröße verändern.
5. Beispielbefehle wie „Zeig mir Berlin“, „Zeig mir den Flughafen BER“ oder „Öffne mein Markt-Radar“ ausprobieren; Berlin und BER müssen unterschiedliche schematische 3D-Layouts anzeigen.
6. Prüfen, dass die Oberfläche auch auf schmalen Mobilbildschirmen nutzbar bleibt.
7. Optional den Online-Geodatenmodus mit einem eigenen Cesium-ion-Token testen. Niemals Token in GitHub oder Screenshots einfügen.
8. Agentenrollen und Testgates gemäß `AGENTEN.md` anwenden.
9. Universal-Werkstatt über `werkstatt/index.html` öffnen oder im Befehlsfeld einen Konstruktionsauftrag wie „Friday, baue eine Brücke“ eingeben.
10. Objektklasse, Maße, Materialdichte und Flächenlastannahme anpassen; Modell drehen/zoomen und JSON-Projektdatei exportieren.
11. Die zehn Werkstatt-Prüfrollen und die Sicherheitsgrenzen in `werkstatt/AGENTEN-WERKSTATT.md` und `werkstatt/ARCHITEKTUR-WERKSTATT.md` beachten.

## Braucht er etwas?
- Externe Dienste / APIs: optional Cesium ion (Terrain und OSM Buildings); persönliche Token-Eingabe erforderlich
- Neue Pakete: keine npm-Pakete; CesiumJS 1.148.1 wird nur nach Klick dynamisch vom offiziellen CDN geladen
- Netzwerkzugriffe: ausschließlich nach bewusster Aktivierung des Online-Geodatenmodus; lokale Vorschau bleibt offline nutzbar
- Hardware: keine; Hardwarestatus wird nur simuliert

## Sonstiges
Der Prototyp ist als eigenständiger Beitrag im Modul-Eingang zur Prüfung gedacht. Vor einer Integration müssen die tatsächliche Friday-Modularchitektur, Integrationsfreigaben, vorhandene 3D-Engine und die Display-Grenzen des konkreten MacBook-Air-Modells geprüft werden. Keine Änderungen am produktiven Friday erfolgen durch diesen Beitrag.

## Video-orientierte Werkstatt-Erweiterung
Die Werkstatt zeigt nun zehn sichtbare Fachrollen und erstellt beim Generieren zehn strukturierte, voneinander abhängige Arbeitspakete. Diese sind im Prototyp vorbereitet, nicht von autonomen Agenten ausgeführt. Die Brücken-3D-Vorschau enthält zusätzliche schematische Details für Längs-/Querträger, Geländer, Lager, Pfeiler, Pfahlgruppen und Bewehrungsstäbe. Über eine Detailauswahl können Gesamtmodell, Tragwerk, Gründung, Bewehrung oder einfaches Konzept betrachtet werden. Diese Details sind visuelle Konzeptgeometrie, keine statische Bemessung.

 
## CAD- und Agenten-Erweiterung
Die Werkstatt bietet einen benannten Mesh-Baugruppenexport für die hydraulische Metallpresse (OBJ/STL), Stückliste (CSV), Baugruppenmanifest (JSON) sowie zehn strukturierte Fachpakete mit erwarteten Artefakten und Abnahmekriterien (Projekt-Schema 0.3.0). Das sind Konzept-/Austauschdaten, keine nativen B-Rep-/STEP-Konstruktionen oder geprüften Fertigungsunterlagen. Eine native OCCT-Integration und echte Agentenlaufzeit bleiben ausdrücklich offen.


## Projektor-/Hologramm-Hardware und nativer CAD-Kern
Die Hardware-Roadmap für Raumprojektor, LED-POV-/Hologramm-Display und Pepper’s-Ghost-Aufbau ist in `PROJEKTOR-HOLOGRAMM-HARDWARE.md` dokumentiert. Sie trennt reale Gerätefähigkeiten, erforderliche Adapter und offene Hardwaretests; es wird ausdrücklich keine bereits vorhandene Projektor- oder Hologrammsteuerung behauptet. Der native OCCT-Pfad für macOS/Apple Silicon und Intel ist in `werkstatt/CAD-KERNEL-MACOS.md` als reproduzierbarer Installations-, Build-, STEP-Roundtrip- und Abnahmeplan beschrieben. Ein begrenzter nativer Worker-Quellcode und Host-Protokolladapter liegen inzwischen vor; beide müssen auf dem Ziel-Mac mit OCCT gebaut und getestet werden.


## Native CAD-Kern – erster Build-Schritt
Die Werkstatt enthält jetzt `werkstatt/native-cad/` mit CMake/C++17-Quellgerüst für OCCT: Testkörper, B-Rep-Validierung, STEP-Export/-Import und Roundtrip-Prüfung. Das ist die erste ausführbare Build-Stufe, aber noch nicht auf dem Mac kompiliert. Der tatsächliche Build erfordert OCCT passend zur Mac-Architektur.


## Nativer CAD-Baugruppen-Schritt
Der native OCCT-JSONL-Worker unterstützt jetzt neben Quader, Zylinder und Platte mit Durchgangsbohrung auch Mehrteil-Baugruppen mit bis zu 100 Teilen. Jedes Bauteil erhält eine eindeutige ID, eine Position in mm und optional XYZ-Drehwinkel. Der Worker erstellt und prüft die Einzel-B-Reps, platziert sie und fügt sie zu einem OCCT-Compound zusammen. Die Operationen `validate_assembly` und `export_assembly_step_ap242` ergänzen die Einzelkörperoperationen. Der Hostadapter prüft IDs, Geometrieparameter und Transformationsvektoren; die aktuelle erweiterte Testsuite muss noch mit Node.js ausgeführt werden. Das ist noch keine vollständige parametrische Baugruppe: Passungen, Kollisionen, Constraints, Feature-Historie und benannte STEP-Komponenten sind offen. Der native C++-Build und STEP-Roundtrip müssen auf dem Mac mit OCCT geprüft werden. Keine FEM-/Sicherheitsfreigabe und keine Friday-Serverintegration.


## Mechanische Baugruppen-Erweiterung (aktueller Arbeitsschritt)
- Native OCCT-Grundkörper zusätzlich: vereinfachter Sechskantbolzen, Sechskantmutter und Unterlegscheibe. Gewinde sind ausdrücklich nicht modelliert; keine Festigkeits-, Vorspannungs- oder Drehmomentberechnung.
- Baugruppen können bis zu 300 Verbindungseinträge vom Typ `fixed`, `revolute` oder `slider` enthalten. IDs, Endpunkte, Achsen und optionale Bewegungsgrenzen werden validiert. Es sind Verbindungsmetadaten, kein kinematischer Constraint-Solver.
- Optionale OCCT-Volumenüberschneidungsprüfung mit Bounding-Box-Vorauswahl und BRep-Common-Abfrage. Das ist nur ein vorläufiger Interferenz-Screen und keine zertifizierte Kollisions-/Spiel-/Toleranzanalyse.
- `native-cad/examples/hydraulic-press-assembly.json`: Beispiel einer 16-teiligen Pressenrahmen-Baugruppe mit Bolzen, Muttern, Scheiben und Gelenkmetadaten.
- Die Werkstatt bietet einen zusätzlichen Export `NATIVER OCCT-AUFTRAG JSON`. Er übersetzt die bestehende Pressen-Mesh-Baugruppe in 23 einfache Box-/Zylinder-Hüllkörper. Bohrungen, komplexe Konturen, Schweißnähte und Detailflächen werden dabei nicht rekonstruiert. Der Export ist eine vorbereitete Worker-Anfrage, keine laufende Serververbindung.
- Hosttests decken Primitive, Fastener, Baugruppen, Gelenke, Grenzwerte, Exportpfade und Job-Service ab. Aktueller Node-Lauf: 28/28 bestanden; der native OCCT-Build ist weiterhin offen.


## Native CAD-Auftragskonverter
- `native-cad/press-mesh-converter.js` ist ein wiederverwendbarer Browser-/Node-Konverter für die aktuelle hydraulische Pressen-Mesh-Baugruppe.
- 16 benannte Mesh-Bauteilpositionen werden in 23 primitive Box-/Zylinder-Instanzen für `friday.cad/1` übersetzt; Positionen, Abmessungen, IDs und Request-Metadaten werden begrenzt und validiert.
- Der Werkstattbutton exportiert diese JSON-Anfrage. Er startet den Worker nicht und stellt keine Friday-Serververbindung her.
- `press-mesh-converter.test.js` enthält vier Konvertertests; zusammen mit 15 Hostadaptertests sind 19 Node-Testfälle vorhanden. Syntax-/V8-Smoke-Prüfungen bestanden; vollständiger Node-Testlauf steht aus.


## Ergänzende CAD-Härtung (18.12.2026)
- Der native OCCT-Worker und der deterministische STEP-Smoke-Test konfigurieren jetzt Quell-/Zieleinheiten ausdrücklich auf MM und das Schema auf AP242DIS; nach Setzen der STEP-Parameter wird das Transfermodell neu erstellt.
- Der Hostadapter verweigert STEP-Exporte ohne vertrauenswürdiges absolutes per-job-Arbeitsverzeichnis. Der Worker erhält keinen vom Browser kontrollierbaren Pfad.
- Der Mesh-Konverter begrenzt Maße auf die nativen Worker-Grenzen.
- Vollständige Node-Testdateien lokal mit Node.js 22 ausgeführt: **28/28 bestanden**. Die Tests verwenden für Prozessaufrufe einen Mock und validieren nicht den OCCT-Kernel.
- Native C++-Kompilierung, tatsächlicher AP242-Export/Import-Roundtrip und Browser-End-to-End bleiben ausstehend, weil in dieser Arbeitsumgebung OCCT und Zugriff auf den Ziel-Mac fehlen.


## CAD-Job-Service-Erweiterung
- `native-cad/worker-service.js` erstellt private pro-Job-Verzeichnisse mit Modus 0700, prüft den konfigurierten Workspace gegen Symlinks und begrenzt die Parallelität auf maximal acht Jobs.
- STEP-Ausgaben werden nur als reguläre Dateien mit sicherem Dateinamen und innerhalb des jeweiligen Job-Verzeichnisses akzeptiert; die Größe ist konfigurierbar begrenzt. Die Datei-Bytes werden dem Callback übergeben; das temporäre Verzeichnis wird anschließend auch bei Fehlern aufgeräumt.
- `worker-service.test.js`: sieben Tests für Verzeichnisrechte, Export-Bytes, Path-Traversal, fehlende/zu große Artefakte, Symlink-Ablehnung, Concurrency und Fehlerpfade.
- Gesamt-Node-Testlauf über drei Testdateien: **28/28 bestanden** mit Node.js 22.
- Noch keine Friday-HTTP-Route, Benutzer-/Projekt-Autorisierung, Rate-Limits, dauerhafte Artefaktablage oder OS-Sandbox. Diese Integration bleibt Aufgabe des Friday-Servers.


## Native CAD – reproduzierbarer Mac-Abnahmelauf (neu)
- `werkstatt/native-cad/verify-macos.sh` prüft die lokalen Voraussetzungen, konfiguriert CMake mit den installierten Homebrew-Präfixen, baut beide C++-Programme und startet den CTest-STEP-Roundtrip.
- `werkstatt/native-cad/native-worker.integration.test.js` führt gegen das echte kompilierte Worker-Binary sechs Grundkörper, eine positionierte Mehrteil-Baugruppe samt Verbindungsmetadaten und einen STEP-AP242-Export in einem privaten Job-Verzeichnis aus.
- Start: im Verzeichnis `werkstatt/native-cad/` `chmod +x verify-macos.sh && ./verify-macos.sh`. Fehlende Pakete werden nicht automatisch installiert; die einmalige Installationsanweisung steht in `native-cad/README.md`.
- CMake registriert den STEP-Schreib-/Lese-Roundtrip als CTest. Der native Teststatus ist erst dann bestanden, wenn das Skript auf dem Ziel-Mac erfolgreich durchläuft. Er wurde in dieser Entwicklungsumgebung nicht ausgeführt, da Open CASCADE hier nicht installiert ist und kein Zugriff auf den Ziel-Mac besteht.
- Der Beitrag enthält weiterhin keine produktive Friday-Serverroute oder Authentifizierungs-/Projektberechtigungsintegration. Diese muss nach Sichtung der tatsächlichen Friday-Serverarchitektur erfolgen; der PR verändert ausschließlich den Modul-Eingang.
