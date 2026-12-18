# FRIDAY Universal Workshop – CAD- und Geodaten-Ausbaustufe

**Status:** Architekturentscheidung und Integrationsvertrag, kein bereits eingebauter CAD-Kernel.

## 1. Geodaten – erster nutzbarer Import

Die Werkstatt erhält einen lokalen GeoJSON-LineString-Import für eine geplante Brückenachse. Er prüft WGS84-Koordinaten, ermittelt die geodätische Linienlänge mit einer Haversine-Näherung und übernimmt diese Länge als vorläufigen Spannweiten-Startwert. Der Import dokumentiert Herkunft, Zeitstempel, CRS, Punktzahl und Qualitätsstatus.

Grenzen:
- Eine Linie ist keine Vermessung.
- GeoJSON-Z-Werte werden nur als vorhanden erkannt; vertikaler Bezug, Genauigkeit und Höhenmodell werden nicht automatisch verifiziert.
- Aus der Länge wird keine optimale Brückengeometrie, Tragfähigkeit, Gründung oder Baugrundbeschaffenheit abgeleitet.
- Google Maps wird nicht ausgelesen. Nutzer können GeoJSON aus einem geeigneten GIS-/Vermessungswerkzeug exportieren.
- Für echte Geländehöhen künftig Höhenraster/DEM (z. B. Copernicus DEM oder amtliche Landesdaten) mit Auflösung, vertikalem Datum, NoData-Maske und Datenstand einlesen. Nicht interpolierte oder fehlende Werte müssen sichtbar bleiben.

## 2. CAD-Kernel-Entscheidung

### Primärer Kandidat: Open CASCADE Technology (OCCT)

Einsatz als lokale native CAD-Engine auf dem Mac, nicht als ad-hoc Browser-Skript:
- B-Rep-Volumenkörper und topologische Modellierung.
- Parametrische Features und Baugruppen als eigene FRIDAY-Projektstruktur.
- STEP AP242 als neutrales Austauschformat; zusätzlich STL/3MF nur für tessellierte Fertigungs-/Druckvorschau.
- Kernel-Ausgaben müssen auf Shape-Gültigkeit, Einheiten, Orientierung, Toleranzen und geschlossene Volumina geprüft werden.
- Browser/WebGL bleibt Visualisierungsschicht; er erhält GLB/glTF-Meshes aus dem CAD-Backend, nicht die Rolle des geometrischen Wahrheitsmodells.

Lizenz: OCCT wird unter LGPL 2.1 mit Open-CASCADE-Ausnahme bereitgestellt. Vor Distribution sind die konkreten Pflichten (u. a. Hinweise, Lizenztext, Bereitstellung/Modifizierbarkeit der Bibliothek) für die tatsächliche Friday-Verpackung zu prüfen. Keine Binärdateien oder vorkompilierten WASM-Artefakte ungeprüft in dieses Repository kopieren.

### BIM-Ergänzung: IfcOpenShell

- IFC2x3 und IFC4-Geometrie-/Datenworkflows.
- IFC-Import/-Export, Property Sets, räumliche Struktur und IDS-Prüfung.
- Für Hochbau-/Infrastrukturmodelle zusätzlich zu OCCT einsetzen, nicht als universeller Ersatz für mechanisches CAD.
- IfcOpenShell-Kernbibliothek: LGPL-3.0-or-later; einzelne Begleitprojekte können abweichende Lizenzen haben. Jede Komponente einzeln prüfen.

### Nicht als erster Kern

- Blender/Bonsai: starke freie Modellierungs-/BIM-Oberfläche, aber nicht der geometrische Wahrheitskernel für alle Maschinenbau- und Fertigungsteile.
- Three.js: Visualisierung, kein B-Rep-CAD-Kernel.
- Ein reiner OpenCascade.js-Browserbuild: als späterer optionaler Viewer/Editor-Prototyp prüfbar, aber Größe, WASM-Build, Browser-Speicher und Lizenz-/Source-Distribution erst nach reproduzierbarem Build prüfen.

## 3. Backend-Vertrag

Der CAD-Dienst erhält ein versioniertes Projekt und gibt ausschließlich Artefakte mit Status und Prüfergebnis zurück.

Eingabe:
- Projekt-ID, Revision, Objektklasse, Einheiten (SI), Koordinatenreferenz, Material- und Featureparameter.
- Referenzen auf Eingabedaten inkl. Lizenz, Quelle, Datenstand und Qualitätsklasse.
- Randbedingungen und Lastfälle als explizite Annahmen, nicht als stillschweigende Defaults.

Ausgabe:
- native Feature-/Assembly-Definition und Kernel-/Build-Version.
- STEP AP242, optional IFC4, GLB/glTF-Preview und technische Zeichnung.
- Validierungsbericht (B-Rep gültig/ungültig, offene Kanten, Volumen, Einheiten, Bounding Box).
- Herkunftskette für jedes importierte Gelände-/Bauteilobjekt.
- not_run, failed, passed und review_required getrennt; ein erfolgreicher CAD-Export ist kein Statiknachweis.

## 4. Domänenadapter

| Domäne | Modellkern / Austausch | zusätzliche Prüfungen |
|---|---|---|
| Brücke / Hochbau | OCCT + IFC4 | Tragwerks-FEM, Baugrund, Ermüdung, Wind, Erdbeben, Normen |
| Maschinen / Werkzeuge | OCCT + STEP AP242 | Toleranzen, Kollision, Festigkeit, Fertigbarkeit |
| Auto / Schiene | OCCT + STEP AP242 | Crash, Ermüdung, Dynamik, Zulassung |
| Flugzeug | OCCT + STEP AP242 | Aerodynamik, Struktur, Ermüdung, Flugzulassung |
| Schiff / U-Boot | OCCT + STEP AP242 | Hydrostatik, Hydrodynamik, Druckkörper, Korrosion |
| Turbine / Rotor | OCCT + STEP AP242 | Rotordynamik, CFD, Ermüdung, Overspeed |
| Kran / Bagger | OCCT + STEP AP242 | Stabilität, Lastkollektive, Hubwerksnormen |

Ein CAD-Kernel ersetzt keine domänenspezifischen Solver oder verantwortlichen Ingenieure.

## 5. Integrationsstufen

1. **G0 – Import:** GeoJSON, KML und CSV-Profile mit CRS/Einheitenprüfung.
2. **G1 – Gelände:** DEM-Kacheln, Höhenprofil, vertikales Datum und Datenlücken.
3. **C0 – CAD-Dienst:** OCCT-Build reproduzierbar auf macOS, Feature-API, STEP-Export.
4. **C1 – Vorschau:** GLB-Meshes aus geprüften B-Rep-Modellen in Friday rendern.
5. **C2 – BIM:** IfcOpenShell-Adapter und IFC4-Roundtrip.
6. **S0 – Simulation:** Solver je Domäne, Verifikations-/Validierungsfälle und dokumentierte Normenbasis.
7. **R0 – Freigabe:** unabhängiger Review, Fachverantwortlicher und revisionssicherer Bericht.

Kein Übergang zu Bau/Fertigung/Flugbetrieb/Seebetrieb allein aufgrund einer erfolgreichen Modellgenerierung.
