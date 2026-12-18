# Prüfprotokoll – Universal 3D Werkstatt

**Prüfstand:** 18.12.2026  
**Modul:** `eingang/module/immersive-projection/werkstatt/`  
**Status:** Konzept-Prototyp / keine Bau- oder Fertigungsfreigabe

## Implementierte Funktionen
- Werkstatt-Oberfläche im Friday-Stil
- 11 Objektklassen auswählbar
- 4 Brücken-Schemata auswählbar
- parametrische Maßeingabe
- lokaler GeoJSON-LineString-Import mit WGS84-Plausibilitätsprüfung und geodätischer Längenschätzung
- Übernahme der importierten Linienlänge als Spannweiten-Startwert
- Herkunfts-/Qualitätsmetadaten im JSON-Projektexport (Schema 0.2.0)
- CAD-/Geodaten-Architekturentscheidung für OCCT und IfcOpenShell
- eigenständige WebGL-Vorschau
- Maus-/Touch-Drehung und Zoom
- einfache Geometrie-/Masse-/Flächenlastsummen
- JSON-Projektdatei
- Übernahme eines natürlichen Auftrags aus dem Projection-Befehlsrouter

## Prüfstatus

| Test | Status | Grenze |
|---|---|---|
| JavaScript-Syntaxprüfung | BESTANDEN | Parserprüfung für Werkstatt und Projection-Router |
| Pflicht-IDs im HTML | BESTANDEN | 25 eindeutige UI-Selektoren ohne fehlende HTML-IDs |
| Kategorien und Modellzweige | BESTANDEN | Mock-DOM-Laufzeitprüfung aller 11 Modellzweige |
| Brückenvarianten | BESTANDEN | Vier auswählbare Schemata (Träger als Standard/Fallback, Fachwerk, Hängebrücke, Bogen) |
| Einheiten-/Formel-Sanity-Check | BESTANDEN | Testfall 80 × 12 m: 960 m², 336 m³ bei 0,35 m, 806,4 t bei 2.400 kg/m³, 4.800 kN bei 5 kN/m² |
| URL-Auftragsübergabe | BESTANDEN | „Friday, baue eine Brücke über das Tal“ füllt Auftrag und wählt Brückenklasse im Mock-DOM |
| Projekt-Schema | BESTANDEN (Syntax) | JSON-Schema 0.2.0; Laufzeitvalidierung des Browserexports noch offen |
| GeoJSON-Parser | CODEPFAD IMPLEMENTIERT | WGS84-Linien, Punktgrenzen und geodätische Längenberechnung; Browser-End-to-End-Test offen |
| GeoJSON-Qualität | BEGRENZT | Keine Vermessungs-/Höhenbezug-/Baugrundprüfung; Z-Werte nur als vorhanden markiert |
| CAD-Kernel | ENTSCHEIDUNG DOKUMENTIERT | OCCT vorgesehen, aber noch nicht eingebaut; kein STEP-/B-Rep-Export |
| SVG-Konzeptzeichnung | BESTANDEN (Codepfad) | SVG wird aus Parametern erzeugt; echter Browser-Download noch offen |
| Mock-WebGL-Initialisierung | BESTANDEN | Shader-/Buffer-/Draw-Aufrufpfad mit simuliertem WebGL-Kontext |
| Echter Browser-GPU-Render | OFFEN | Kein Chromium-/Safari-Lauf |
| Geometrie-/CAD-Validierung | OFFEN | Keine B-Rep-/STEP-Validierung |
| Tragwerks-/FEM-/CFD-Berechnung | NICHT IMPLEMENTIERT | Kein Solver angebunden |
| Normen-/Zulassungsprüfung | NICHT IMPLEMENTIERT | Keine Normenbibliothek angebunden |
| Geräte-/Performanceprüfung | OFFEN | Mac/iPhone nicht getestet |
| Fertigungszeichnungen / STEP / IFC | NICHT IMPLEMENTIERT | JSON-Projektexport ist kein CAD-Datensatz |

## Fachrollen

Die zehn Rollen aus `AGENTEN-WERKSTATT.md` sind als getrennte Fach- und Review-Aufträge definiert. Sie sind keine zehn separat laufenden Agentenprozesse. Der aktuelle Code wurde durch eine kombinierte statische und Mock-Laufzeitprüfung kontrolliert; echte disziplinspezifische Ingenieurreviews sind weiterhin offen. Fachprüfungen, die ohne validierte Solver, reale Daten oder verantwortliche Ingenieure nicht durchgeführt werden konnten, sind ausdrücklich offen.

## Rechenformeln dieser Version

- Fläche: (A = L \times B)
- Plattenvolumen: (V = A \times t)
- Materialmasse: (m = V \times \rho)
- Summe angenommener Flächenlast: (F = A \times q)

Die Formeln beschreiben nur die eingegebenen geometrischen Annahmen. Es erfolgt keine Tragfähigkeits- oder Sicherheitsbemessung.

## Freigabeentscheidung

**L1 – Konzeptgeometrie. Keine Produktions-, Bau-, Flug-, See-, Betriebs- oder Fertigungsfreigabe.**

Vor jeder realen Konstruktion sind Standort-/Messdaten, Materialdaten, Lastfälle, Randbedingungen, passende Fachsimulationen, anwendbare Normen, unabhängige Prüfung und verantwortliche Fachfreigaben erforderlich.


## Video-orientierte Werkstatt-Erweiterung
- Detailansicht für Brücken: Gesamtmodell, Tragwerk, Fundamente/Pfähle, Bewehrung/Einbauteile und einfaches Konzept.
- Detaillierte WebGL-Konzeptbauteile: Längsträger, Querträger, Geländer, Widerlager, Pfeiler, schematische Pfahlgruppen, Lager und schematische Bewehrungsstäbe.
- Zehn Fachrollen werden als sichtbare Karten dargestellt; Projektgenerierung erzeugt zehn vorbereitete Arbeitspakete mit Rollen-/Aufgaben-/Abhängigkeitsmetadaten.
- Der Status bleibt prepared_not_executed; es laufen keine autonomen KI-Agenten.
- Keine echte FEM-/Statik-/Bewehrungsbemessung; die zusätzliche Geometrie ist eine illustrative Konzeptdarstellung.


## Ergänzende statische Prüfung – Video-Workflow
- JavaScript-Parserprüfung für Werkstatt und Agentenplaner: BESTANDEN.
- HTML: 10 Fachkarten, Detailansicht und Agentenplaner-Script eingebunden: BESTANDEN.
- Agentenplaner-Mock: exakt 10 eindeutige Rollen/Arbeitspakete erstellt: BESTANDEN.
- Alle zehn Pakete behalten Status prepared_not_executed: BESTANDEN; es wird keine autonome Ausführung vorgetäuscht.
- Brücken-Detailzweige für Fundamente/Pfähle und Bewehrung: Codepfad vorhanden; visueller Browser-/GPU-Test OFFEN.
- JSON-Schema erweitert um Detailansicht, Entwurfsstufe und Agentenpakete; Laufzeitvalidierung des gesamten Exportartefakts noch OFFEN.
- Keine Statik-, FEM-, Bewehrungsbemessung oder technische Freigabe implementiert.
\n\n## Metallpresse-Demonstrator\n- Maschinenklasse ist als Standardbeispiel in der Werkstatt vorausgewählt; Auftragsrouting erkennt „Metallpresse“ und „Presse“.\n- Parametereingaben: Presskraft (kN), Hub (mm), Tischbreite/-tiefe (mm) sowie Maschinenhülle (m). Alle Werte werden als Nutzereingaben gekennzeichnet.\n- Konzeptgeometrie: Portalrahmen, vier Säulen, Oberholm, Pressentisch, Hydraulikzylinder, Kolbenstange, Stößel, Werkzeugplatten, Führungen, Querverbände, schematisches Werkstück, Schutzumhausung, Bedienpult und Antriebseinheit.\n- Detailansichten nutzen die bestehenden Modi Gesamtmodell, Tragwerk, Fundamente und Konzept; Maschinenbauteile sind illustrative Mesh-Geometrie.\n- Zehn Fachrollen erhalten maschinenbezogene Aufgaben; Status bleibt prepared_not_executed.\n- Keine Hydraulikdimensionierung, Rahmen-/Werkzeugfestigkeit, Knick-/Ermüdungs-/Dynamikberechnung, Sicherheitsvalidierung oder CE-Freigabe.\n- Browser-/GPU-Visualprüfung und echte CAD-/STEP-Prüfung bleiben offen.\n

## Ergänzende Prüfung Metallpresse – 18.12.2026
- `werkstatt.js`: V8-Parserprüfung nach der Metallpressen-Erweiterung BESTANDEN.
- `agent-team.js`: V8-Parserprüfung nach Spezialisierung der zehn Maschinen-Arbeitspakete BESTANDEN.
- `PROJEKTSCHEMA.json`: JSON-Syntaxprüfung BESTANDEN; bestehende Parameterliste nimmt die zusätzlichen Maschinenparameter als Nutzerannahmen auf.
- HTML-IDs für Presskraft, Hub, Tischbreite/-tiefe, Maschinenparameterbereich und Kennwertanzeigen vorhanden.
- Maschinenmodell-Funktion, Auswahlrouting und eigener SVG-Zeichnungspfad statisch vorhanden.
- Nicht durchgeführt: echter Browser-/GPU-Render, visuelle Geometrieprüfung, hydraulische/festigkeitsbezogene Berechnung, CAD-/STEP-Validierung und CE-/Normenprüfung.

## CAD-Austausch und Ergebnisvertrag – Zusatzprüfung
- Neue CAD-Datei erzeugt benannte Pressenkomponenten mit Parametern in mm und trennt Komponenten-Meshes.
- OBJ, binäres STL, CSV-Stückliste und JSON-Baugruppenmanifest sind als Exportpfade implementiert.
- Massenkennwert wird als Brutto-Hüllvolumen-Schätzung ausgewiesen, nicht als reale Masse.
- Agentenpakete enthalten jetzt erwartete Artefakte, Abnahmekriterien, Risikostufe und Reviewpflicht (Schema 0.3.0).
- Keine native B-Rep-/STEP-Engine integriert; kein FEM-/CFD-Solver; keine sicherheitsbezogene Freigabe.
- V8-Parserprüfung für `cad-model.js`, `agent-team.js` und `werkstatt.js`: BESTANDEN.
- Mock-DOM-Lauf des CAD-Moduls: 16 benannte Teilpositionen, 23 physische Instanzen und 508 Dreiecke erzeugt.
- OBJ-Export: 508 Face-Einträge vorhanden.
- Binärer STL-Export: 25.484 Bytes; Größenformel 84 + 50 × Dreieckzahl erfüllt.
- Plausibilitätsprüfung: übergroßer Pressentisch (50.000 mm) wird abgewiesen.
- Zehn Fachpakete: 10 eindeutige IDs, Status überall `prepared_not_executed`, erwartete Artefakte/Abnahmekriterien/Reviewpflicht vorhanden.
- Projekt-Schema 0.3.0: JSON parsebar; neue Agentenfelder im Schema vorhanden.
- HTML/CSS: CAD-Panel, Exportbuttons und Script-Einbindung vorhanden.
- Nicht durchgeführt: echter Safari-/Chromium-Render, GPU-Visualprüfung, nativer OCCT-Build, STEP-Roundtrip, FEM-/Hydraulik-/Sicherheitsnachweise.

- GitHub Actions Vorprüfung für Head `b2323720ac229b41f58aa2bdcb63a9e4653a5a38`: BESTANDEN, Run `50397951587`, alle 7 Prüfschritte erfolgreich (Pfadregeln, BEITRAG.md, Dateigröße/Binärdateien, Secret-Scan).
