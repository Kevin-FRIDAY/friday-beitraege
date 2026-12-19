# FRIDAY Universal Workshop – Architektur und Entwicklungsplan

## Vision

Friday soll aus einer natürlichen Beschreibung einen nachvollziehbaren technischen Projektprozess starten können: „Baue eine Brücke über dieses Tal“, „Entwirf eine Turbine“, „Konstruiere einen Akkuschrauber“ oder „Modelliere ein U-Boot“. Die Werkstatt muss unterschiedliche Fachdomänen mit passenden Daten, CAD-Modellen, Rechenverfahren, Simulationen und Prüfungen verbinden.

„Alles bauen können“ ist ein langfristiges Plattformziel, kein einzelnes Modell und keine Garantie, dass jedes Objekt ohne Fachleute oder Spezialsoftware konstruiert werden kann.

## Aktuell implementierter Prototyp

- Neue eigenständige Werkstatt unter `werkstatt/index.html`.
- Verknüpfung aus der Projection-Oberfläche.
- Sprach-/Textbefehle mit Konstruktionsverben und Objektbegriffen werden in die Werkstatt weitergeleitet; der ursprüngliche Auftrag wird über einen URL-Parameter übergeben.
- Objektklassen: Brücke/Bauwerk, Gebäude, Auto, Flugzeug, Schiff, U-Boot, Turbine, Kran/Bagger, Maschine/Presse, Werkzeug und Schraube.
- Parametrische Maße und Materialdichte.
- Eigenständige WebGL-Vorschau mit interaktiver Drehung und Zoom.
- Brückenvarianten: Träger, Fachwerk, Hängebrücke und Bogen als schematische Geometrie.
- Vereinfachte Kenndaten: Plattenfläche, eingegebenes Plattenvolumen, Masse aus eingegebener Dichte sowie Summe einer vom Nutzer eingegebenen Flächenlast.
- JSON-Projektdatei mit Parametern, Annahmen und Sicherheitsstatus.
- Schematische SVG-Konzeptzeichnung mit Seiten-/Draufsicht, Maßangaben und deutlichem Hinweis „nicht für Bau/Fertigung“.

## Grenzen des aktuellen Rechners

Die Flächenlastsumme ist nur Fläche × eingegebene Flächenlast. Das Plattenvolumen ist Länge × Breite × eingegebene Dicke. Die Masse wird aus diesem Volumen und einer vom Nutzer eingegebenen Dichte abgeleitet. Das ist keine Berechnung der Tragfähigkeit, Biegung, Querkraft, Stabilität, Ermüdung, Schwingung, Auftrieb, Aerodynamik, Crashsicherheit, Druckfestigkeit oder Zulassung.

Die Modellkörper sind Konzeptgeometrien, keine maßhaltigen CAD-Körper. Die Exportdatei ist eine Projektbeschreibung im JSON-Format, kein STEP-, IFC-, glTF-Fertigungsmodell oder Bauplan.

## Universelles internes Datenmodell (Ziel)

Jedes Projekt muss mindestens enthalten:

- `project_id`, Revision, Objektklasse, Unterklasse und Entwicklungsstufe
- natürliche Anforderung, Zweck, Einsatzort und Nutzungsbedingungen
- Geometrieparameter mit Einheiten, Koordinatenbezug und Herkunft
- Materialdaten mit Quelle, Datenblatt, Temperatur und Zustand
- Lastfälle und Kombinationen mit nachvollziehbaren Annahmen
- Randbedingungen, Boden-/Umgebungsdaten, Schnittstellen und Toleranzen
- Berechnungsmodell, Solver-/Versionsstand, Netzqualität und Konvergenz
- Sicherheitsfaktoren, Unsicherheiten, Gültigkeitsbereich und Ausschlüsse
- Normenregister nach Land, Branche, Datum und Projektphase
- CAD-/Baugruppenstruktur, Stückliste, Zeichnungen und Prüfplan
- Review- und Freigabestatus mit verantwortlichen Rollen

Jeder Wert ist als `measured`, `source_verified`, `user_assumption`, `derived` oder `unknown` zu kennzeichnen. Unbekannte Werte dürfen nicht stillschweigend erfunden werden. Das erste versionierte Austauschmodell liegt in `PROJEKTSCHEMA.json`; die fachlichen Mindestanforderungen je Objektklasse stehen in `DOMAEN-MATRIX.md`.

## Domänenarchitektur

| Domäne | Typische Modelle / Nachweise |
|---|---|
| Brücken und Gebäude | Tragwerksmodelle, Boden, Wind, Schnee, Erdbeben, Brand, Ermüdung, Bauphasen |
| Maschinen und Werkzeuge | Kinematik, Antriebe, Lager, Festigkeit, Wärme, Toleranzen, Fertigungsprozess |
| Fahrzeuge | Fahrwerk, Bremsen, Crash, Ermüdung, Thermik, Regelung und Zulassung |
| Flugzeuge / Rotoren | Aerodynamik, Struktur, Flattern, Antrieb, Masse/Schwerpunkt, Zertifizierung |
| Schiffe / U-Boote | Hydrostatik, Stabilität, Hydrodynamik, Druckkörper, Korrosion, Klassifikation |
| Turbinen / Energie | Strömung, Thermodynamik, Rotor-Dynamik, Ermüdung, Netz-/Anlagensicherheit |
| Werkzeuge / Einzelteile | Gewinde, Toleranzen, Werkstoffe, Oberflächen, Montage und Prüfmaße |

## Daten- und Softwareadapter (geplant)

Adapter werden getrennt für Geometrie/CAD, GIS/Standort, Materialdatenbanken, Normenkataloge, FEM, CFD, Mehrkörpersimulation, elektrische Systeme und Fertigungsplanung entwickelt. Vor jeder Integration werden Lizenz, API, Datenqualität, Solver-Gültigkeit, Version und Reproduzierbarkeit geprüft. Kein Solver wird allein aufgrund einer erfolgreichen Ausführung als validiert betrachtet.

## Standortbeispiel: Brücke über ein Tal

1. Standort und Höhenmodell nur nach Nutzerfreigabe aus einer Karten-/Geodatenquelle übernehmen.
2. Talquerschnitt, Ufer, Geologie, Gewässer, Hochwasser, Zugänge und Schutzgebiete erfassen.
3. Fehlende Vermessungs- und Baugrunddaten explizit anfordern.
4. Mehrere Brückentypen konzeptionell vergleichen.
5. Vorentwurf und Lastfallregister erstellen; Verkehrsklassen, Eigengewicht, Wind, Temperatur, Schnee, Erdbeben, Bremsen, Bauzustände und außergewöhnliche Einwirkungen müssen fachlich bestimmt werden.
6. Tragwerks- und Gründungsmodelle mit geeigneten validierten Verfahren rechnen.
7. Unabhängige Prüfung, anwendbare Normen, Genehmigungen und Baugrundgutachten einholen.
8. Erst danach maßhaltige CAD-/BIM-Modelle, Zeichnungen, Stücklisten und Bauphasenunterlagen ausgeben.

Ein Google-Maps-Bild allein liefert weder Vermessung noch Baugrund, Leitungsbestand, Wasserstände oder Genehmigungsdaten.

## Entwicklungsphasen

### Phase A – Konzeptwerkstatt (jetzt)
- Universelle Auftragserfassung
- Domänenwahl
- parametrische Vorschau
- Geometrie-/Lastannahmen und JSON-Projekt
- klare Trennung von Konzept und Freigabe

### Phase B – CAD-Kern
- echte parametrische Feature-Historie und Baugruppen
- Maßketten, Skizzen, Constraints und Einheiten
- STEP/IFC/glTF-Import/Export mit Geometrieprüfung
- Zeichnungsansichten, Bemaßung und Stücklisten

### Phase C – Daten und Standort
- Nutzerfreigegebene Geodaten
- Höhenmodelle, Geländeprofile, Geologie und Infrastruktur
- Material- und Normenregister mit Quellen-/Versionsnachweis

### Phase D – Fachsimulationen
- FEM für Festigkeit und Stabilität
- CFD für Strömung
- Thermik, Akustik, Schwingung und Mehrkörperdynamik
- Netzkonvergenz, Benchmarkfälle und unabhängige Validierung

### Phase E – Fertigung und Qualität
- Herstellbarkeit, Toleranzen, Montagefolgen
- CNC-/3D-Druck-/Blech-/Schweißdaten, sofern die jeweilige Prozesskette validiert ist
- Stücklisten, Prüfpläne, Änderungsmanagement und Rückverfolgbarkeit

### Phase F – Fachfreigabe
- unabhängige Ingenieurprüfung
- Normen- und Genehmigungsnachweise
- Zulassungs- und Betreiberunterlagen
- keine automatische Selbstfreigabe durch Friday

## Sicherheit

Die aktuelle Version ist ausschließlich eine Konzept- und Geometrie-Demo. Bei realen Brücken, Gebäuden, Fahrzeugen, Luft-/Wasserfahrzeugen, Hebezeugen, Druckbehältern und Energieanlagen sind reale Auslegung und Bau-/Betriebsfreigabe nur auf Basis qualifizierter Fachplanung, validierter Berechnungen und geltender Vorschriften zulässig. Die Software muss die Freigabe verweigern, wenn Pflichtdaten oder Nachweise fehlen.


## Ergänzung – GeoJSON und CAD-Kern

Der erste lokale Geodatenpfad ist in `geo-import.js` implementiert: GeoJSON-LineString einlesen, WGS84-Koordinaten plausibilisieren, geodätische Linienlänge als Startwert übernehmen und Quellen-/Qualitätsmetadaten exportieren. Die Linienlänge ersetzt keine Vermessung; Z-Werte sind ohne vertikales Datum nicht als Geländehöhen verwendbar. Die technische CAD-Entscheidung und die Integrationsstufen stehen in `CAD-GEODATEN-PIPELINE.md`. OCCT ist als nativer B-Rep-/STEP-Kern vorgesehen, IfcOpenShell als BIM-/IFC-Ergänzung. Beide sind noch nicht eingebunden.


## Video-orientierter Engineering-Workflow
Die Zielansicht folgt dem Referenzvideo: Standort und Tal erfassen → Brückenvarianten → Tragwerk → Pfeiler/Widerlager → Pfahlgründung → Bewehrung/Einbauteile → Gesamtmodell → Visualisierung → Mengen-/Dokumentpaket → unabhängige Freigabe. Die aktuelle UI ergänzt Detailansichten und schematische Bauteile für Tragwerk, Gründung und Bewehrung. Sie erzeugt damit eine reichere Konzeptvisualisierung, aber keine statisch bemessenen oder baureifen Bauteile.

Die zehn Fachrollen erhalten beim Projektstart strukturierte Arbeitspakete. Im Prototyp werden diese nur erzeugt und exportiert; eine echte Agentenlaufzeit, die die Rollen unabhängig parallel ausführt, ist noch nicht angebunden. Ein zukünftiger Orchestrator muss Agentenergebnisse versionieren, Quellen und Rechenprotokolle verlangen, Konflikte auflösen und Agent 9 als unabhängiges Stop-Gate erzwingen.

## CAD-Austauschschicht – aktueller Zwischenstand
Die Werkstatt enthält jetzt einen benannten Maschinenbau-Assembly-Export für die hydraulische Metallpresse. Er erstellt getrennte triangulierte Bauteil-Meshes und exportiert OBJ, binäres STL, CSV-Stückliste und JSON-Baugruppenmanifest. Materialmassen sind grobe Hüllvolumen-Schätzungen aus Eingabedichte und dürfen nicht als reale Bauteilmassen oder Fertigungsdaten verwendet werden. Die Austauschschicht ist bewusst kein B-Rep-Kernel und erzeugt keine STEP-Datei. Der native OCCT-Dienst bleibt ein eigener Integrationsschritt.
