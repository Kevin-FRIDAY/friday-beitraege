# FRIDAY Native CAD-Kernel Bridge – Integrationsvertrag

**Status:** Begrenzter nativer OCCT-Worker-Quellcode und Node-Hostadapter sind vorhanden. Der Worker ist noch nicht auf dem Ziel-Mac gebaut und nicht an Friday-Server oder Browser-UI angeschlossen.

## Zielarchitektur
- Friday Web-UI sendet ausschließlich typisierte Projektbefehle an eine authentifizierte Friday-Host-API.
- Der Node-Host prüft Benutzerrechte, Projekt-ID, Revision, Eingabegrößen und Einheiten.
- Der Host startet einen fest installierten nativen OCCT-Worker als Kindprozess ohne Shell-Auswertung. Keine vom Browser frei wählbaren Executables, Dateipfade oder Befehle.
- Worker-Kommunikation: JSON Lines über stdin/stdout; stderr nur für Diagnose. Ein Auftrag pro Prozess, begrenzte Payloadgröße und Timeout.
- OCCT ist die geometrische Wahrheitsquelle. WebGL erhält später nur validierte Tessellierung (GLB/glTF) als Vorschau.

## Tatsächlich implementierte JSONL-Operationen
- `validate_shape`
- `export_step_ap242`
- `validate_assembly`
- `export_assembly_step_ap242`

Protokoll: `friday.cad/1`; Einheiten: `mm`. Die oberste Request-Ebene erlaubt nur `protocol`, `requestId`, `projectId`, `revision`, `operation`, `units` und `model`. Der Hostadapter prüft diese Felder vor dem Prozessstart.

### Primitive
- `box`: `widthMm`, `depthMm`, `heightMm`.
- `cylinder`: `radiusMm`, `heightMm`.
- `plate_with_hole`: `widthMm`, `depthMm`, `heightMm`, `holeRadiusMm`.
- `hex_bolt`: `acrossFlatsMm`, `headHeightMm`, `shaftDiameterMm`, `shaftLengthMm`.
- `hex_nut`: `acrossFlatsMm`, `heightMm`, `boreDiameterMm`.
- `washer`: `outerDiameterMm`, `innerDiameterMm`, `thicknessMm`.

Bolt/Nut/Washer sind vereinfachte Volumenkörper: Gewinde, Gewindeeingriff, Festigkeitsklasse, Vorspannung, Anzugsmoment und Normkonformität werden nicht modelliert oder berechnet.

### Baugruppen
Ein Baugruppenmodell enthält 1–100 Teile. Jedes Teil hat eine eindeutige ID, einen Primitive-Request, `positionMm: [x,y,z]` und optional `rotationDeg: [x,y,z]`. Drehungen erfolgen um den Teileursprung in X/Y/Z-Reihenfolge; anschließend wird verschoben. Jedes erzeugte B-Rep wird geprüft und in einen OCCT-Compound eingefügt.

Optional kann `joints` bis zu 300 Verbindungseinträge enthalten. Unterstützt werden `fixed`, `revolute` und `slider`. Jede Verbindung referenziert zwei verschiedene vorhandene Teil-IDs und enthält `originMm` sowie eine nicht-null `axis`. Revolute-Verbindungen können `limitsDeg: [min,max]`, Slider-Verbindungen `limitsMm: [min,max]` angeben. Diese Daten werden geprüft und zurückgegeben, aber **nicht gelöst**: Sie bewegen keine Teile und erzwingen keine kinematischen Constraints.

Optionales `collisionCheck: true` führt nach einer Bounding-Box-Vorauswahl OCCT-Common-Volumenprüfungen durch. Gemeldet werden positive Volumenüberschneidungen. Das ist nur ein vorläufiger Interferenz-Screen: Kontaktflächen, Spiel, Toleranzen, Gewinde, Bewegungsräume und beabsichtigte Überdeckungen werden nicht fachlich klassifiziert. Die Prüfung kann bei großen Baugruppen rechenintensiv sein.

Ein ausführbares Beispiel liegt in `native-cad/examples/hydraulic-press-assembly.json`. Die Werkstatt kann außerdem über den Button **NATIVER OCCT-AUFTRAG JSON** die aktuelle Pressen-Mesh-Baugruppe in 23 primitive Box-/Zylinder-Hüllkörper umwandeln. Die Konvertierung ist als wiederverwendbares Modul `native-cad/press-mesh-converter.js` isoliert und hat eine eigene Node-Testdatei. Das ist nur eine grobe Konvertierung: Bohrungen, komplexe Konturen, Schweißnähte und Detailflächen werden nicht rekonstruiert; es erfolgt kein Worker-Aufruf aus dem Browser.

## Beispiel-Request
```json
{
  "protocol": "friday.cad/1",
  "requestId": "press-frame-01",
  "projectId": "press-demo",
  "revision": 1,
  "operation": "validate_assembly",
  "units": "mm",
  "model": {
    "parts": [
      {"id":"base","model":{"shape":"box","widthMm":1000,"depthMm":800,"heightMm":100},"positionMm":[0,0,0]},
      {"id":"bolt-01","model":{"shape":"hex_bolt","acrossFlatsMm":17,"headHeightMm":7,"shaftDiameterMm":10,"shaftLengthMm":60},"positionMm":[20,20,100]},
      {"id":"nut-01","model":{"shape":"hex_nut","acrossFlatsMm":17,"heightMm":8,"boreDiameterMm":10},"positionMm":[20,20,160]},
      {"id":"washer-01","model":{"shape":"washer","outerDiameterMm":24,"innerDiameterMm":10,"thicknessMm":2},"positionMm":[16,16,158]}
    ],
    "joints": [
      {"id":"fix-bolt","type":"fixed","partA":"base","partB":"bolt-01","originMm":[28,28,100],"axis":[0,0,1]}
    ],
    "collisionCheck": false
  }
}
```

## Verbindliche Integrationsregeln
1. Kein STEP-Export, wenn B-Rep-Prüfung fehlschlägt oder Einheiten/Volumina fehlen.
2. Keine automatische Sicherheits-/Tragfähigkeitsfreigabe aus geometrischer Gültigkeit ableiten.
3. Jede Feature-Instanz erhält stabile ID, Typ, Parameter, Materialannahme, Revision und Herkunft.
4. Einheitenkonvertierung ist explizit und wird in jedem Request/Response wiederholt.
5. Fehler, nicht ausgeführte Prüfungen und Reviewpflichten sind eigene Statuswerte; nie zu PASS umdeuten.
6. Keine Shell-Strings, keine beliebigen Pfade, keine beliebigen Plugin-Ladevorgänge aus Prompts.
7. STEP-Dateien müssen später erneut eingelesen und auf Teileanzahl, Einheiten und Geometrieabweichung geprüft werden.
8. Der unabhängige Sicherheitsreview bleibt ein separates Freigabe-Gate.

## Noch nicht implementiert
- Friday-Server-Endpunkte, Authentifizierung/Autorisierung, sichere Job-Verzeichnisse und Cleanup, Rate-Limits, Concurrency-Limits und Produktions-Prozessisolation.
- Native OCCT-Buildpipeline und echter Mac-Build.
- STEP AP242 Import-/Roundtrip-Verifikation und benannte XDE-Komponenten-/Baugruppenmetadaten.
- Feature-Historie, Baugruppen-Constraint-Solver, kinematische Bewegung, echte Gewinde, Passungs-/Toleranzanalyse und umfassende Kollisions-/Freiraumprüfung.
- GLB-Tessellierung und Rückführung validierter B-Rep-Daten in die WebGL-Vorschau.
- FEM/CFD, Werkstofffestigkeit, Ermüdung, Tragfähigkeitsnachweis, Normen- und Zulassungsprüfung.

## OCCT-Version und Lizenz
Die offizielle Produktseite listet OCCT 8.0.2. OCCT bietet B-Rep-Modellierung und STEP-Datenaustausch, einschließlich AP242. Offizielle Lizenzangabe: LGPL 2.1 mit Open-CASCADE-Ausnahme. Vor einer Friday-Distribution sind Lizenztexte, Quellcodezugang und Austauschbarkeit der Bibliothek zu erfüllen und rechtlich zu prüfen.

Quellen:
- https://occt3d.com/open-cascade-technology/
- https://occt3d.com/dev/doc/overview/html/
- https://github.com/Open-Cascade-SAS/OCCT/blob/master/dox/user_guides/step/step.md
- https://github.com/Open-Cascade-SAS/OCCT/blob/master/OCCT_LGPL_EXCEPTION.txt
