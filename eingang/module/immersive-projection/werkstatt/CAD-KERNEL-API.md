# FRIDAY Native CAD-Kernel Bridge – Integrationsvertrag

**Status:** Schnittstellenvertrag plus begrenzter nativer OCCT-Worker-Quellcode unter `native-cad/`; noch kein in Friday eingebauter OCCT-Prozess. Der Browser-Mesh-Exporter ist separat implementiert.

## Zielarchitektur
- Friday Web-UI sendet nur typisierte Projektbefehle an die vorhandene Friday-Host-API.
- Der Node-Host prüft Benutzerrechte, Projekt-ID, Revision, Eingabegrößen und Einheiten.
- Der Host startet einen fest installierten nativen OCCT-Worker als Kindprozess ohne Shell-Auswertung. Keine vom Browser frei wählbaren Executables, Dateipfade oder Befehle.
- Worker-Kommunikation: JSON Lines über stdin/stdout; stderr nur für Diagnose. Ein Auftrag pro Zeile, maximale Payloadgröße und Timeout sind Host-Konfiguration.
- OCCT ist die geometrische Wahrheitsquelle. WebGL erhält nur validierte Tessellierung (GLB/glTF) als Vorschau.

## Request envelope
```json
{
  "protocol": "friday.cad/1",
  "requestId": "uuid",
  "projectId": "stable-project-id",
  "revision": 1,
  "operation": "build_assembly",
  "units": "mm",
  "model": {
    "objectClass": "machine",
    "subClass": "hydraulic_press",
    "parameters": {},
    "features": []
  }
}
```

Erlaubte Operationen:
- `build_assembly`: parametrische Feature-/Baugruppenstruktur aus freigegebenen Featuretypen erzeugen.
- `validate_shape`: B-Rep-/Topologieprüfung, Solid-Zählung, geschlossene Volumina, Einheiten, Bounding Box und Volumen prüfen.
- `export_step_ap242`: nur nach erfolgreicher Shape-Prüfung; AP242-Export.
- `tessellate_glb`: validierte B-Rep-Teile mit stabilen IDs und Materialzuordnung als GLB ausgeben.

## Response envelope
```json
{
  "protocol": "friday.cad/1",
  "requestId": "same-request-id",
  "status": "passed | failed | review_required",
  "kernel": {"name": "Open CASCADE Technology", "version": "runtime-version"},
  "units": "mm",
  "parts": [],
  "validation": {
    "brepValid": false,
    "solidCount": 0,
    "closedSolidCount": 0,
    "volume_mm3": null,
    "boundingBox_mm": null,
    "checks": []
  },
  "artifacts": [],
  "errors": []
}
```

## Verbindliche Regeln
1. Kein STEP-Export, wenn B-Rep-Prüfung fehlschlägt oder Volumina/Einheiten fehlen.
2. Keine automatische Sicherheits-/Tragfähigkeitsfreigabe aus geometrischer Gültigkeit ableiten.
3. Jede Feature-Instanz hat stabile ID, Typ, Parameter, Materialannahme, Revision und Herkunft.
4. Einheitenkonvertierung ist explizit und wird in jedem Request/Response wiederholt.
5. Fehler, nicht ausgeführte Prüfungen und Reviewpflichten sind eigene Statuswerte; nie zu PASS umdeuten.
6. Keine Shell-Strings, keine beliebigen Pfade, keine beliebigen Plugin-Ladevorgänge aus Prompts.
7. STEP-Dateien werden nach Export erneut eingelesen und auf Teileanzahl, Einheiten und Geometrieabweichung geprüft.
8. Der unabhängige Sicherheitsreview bleibt ein separates Freigabe-Gate.

## OCCT-Version und Lizenz
Die aktuelle offizielle Produktseite listet OCCT 8.0.2. OCCT bietet B-Rep-Modellierung und STEP-Datenaustausch, einschließlich AP242. Offizielle Lizenzangabe: LGPL 2.1 mit Open-CASCADE-Ausnahme. Vor einer Friday-Distribution sind Lizenztexte, Quellcodezugang und Austauschbarkeit der Bibliothek zu erfüllen und rechtlich zu prüfen.

Quellen:
- https://occt3d.com/open-cascade-technology/
- https://occt3d.com/dev/doc/overview/html/
- https://github.com/Open-Cascade-SAS/OCCT/blob/master/dox/user_guides/step/step.md
- https://github.com/Open-Cascade-SAS/OCCT/blob/master/OCCT_LGPL_EXCEPTION.txt

## Noch nicht implementiert
Der native Worker-Quellcode und der Node-Host-Protokolladapter liegen unter `native-cad/`. Noch nicht implementiert sind eine reproduzierbare macOS-Buildpipeline, Friday-Server-Endpunkte, sichere Job-Verzeichnisverwaltung, GLB-Tessellierung und ein nativer STEP-Import-/Roundtrip-Test. Die bestehende OBJ-/STL-Schicht ist weiterhin ausschließlich ein triangulierter Konzept-Mesh-Exporter.


## Implementierter Zwischenstand – nativer OCCT-Worker

Der Quellcode unter `native-cad/` enthält inzwischen einen begrenzten nativen JSONL-Worker. Er unterstützt:
- Einzelkörper: `box`, `cylinder`, `plate_with_hole`.
- Einzelkörper-Operationen: `validate_shape`, `export_step_ap242`.
- Baugruppen-Operationen: `validate_assembly`, `export_assembly_step_ap242`.
- Baugruppen mit 1–100 eindeutig identifizierten Teilen. Jedes Teil besitzt einen Grundkörper, `positionMm: [x,y,z]` und optional `rotationDeg: [x,y,z]`.
- OCCT erstellt die Einzel-B-Reps, wendet die Platzierung an, prüft jedes platzierte Teil und fügt die Geometrien in einen Compound ein.
- Die Antwort führt Teile-IDs, primitive Typen, Maße, Platzierung und Einzelvolumen auf. Das Summenvolumen ist eine Summe der Einzelvolumina; überlappende Volumina werden nicht abgezogen.

Der Hostadapter validiert die gleiche Baugruppenstruktur, begrenzt die Teileanzahl und weist doppelte IDs, unbekannte Felder und ungültige Transformationsvektoren zurück. Hosttests verwenden weiterhin einen gemockten Kindprozess.

**Nicht implementiert:** Feature-Historie, Baugruppenabhängigkeiten/Constraints, Kollisions- und Passungsprüfung, benannte STEP-Komponentenmetadaten, STEP-Import-/Roundtrip für den Worker, GLB-Tessellierung und Friday-Serverintegration. Der C++-Worker ist noch nicht auf dem Ziel-Mac mit OCCT kompiliert. Der Compound-Export muss dort auf Teilezahl, Platzierung und Geometrie-Roundtrip geprüft werden.
