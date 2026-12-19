# FRIDAY Universal Workshop – zehn spezialisierte Agentenrollen

Diese zehn Rollen sind getrennte fachliche Arbeits- und Prüfaufträge. Sie bilden ein Review-Team; in dieser Umgebung wurden keine zehn autonomen KI-Prozesse gestartet. Jede Rolle muss später einen eigenständigen Bericht mit Commit-Bezug, Befund, Risiko und reproduzierbarem Test liefern.

## 1 – Chief Systems Architect
Entwirft die universelle Objekt-/Bauwerksontologie, Requirements-Graphen, Modulgrenzen, Versionierung und Schnittstellen. Verhindert, dass eine Brücke, ein Flugzeug und eine Schraube in ein einziges unpassendes Rechenmodell gezwungen werden.

## 2 – Civil & Structural Engineer
Bearbeitet Brücken, Gebäude, Fundamente, Türme, Krane und Tragwerke. Verantwortet Lastpfade, Grenzzustände, Stabilität, Ermüdung, Wind, Schnee, Erdbeben, Baugrund und relevante Normen. Keine Tragfähigkeitsfreigabe ohne validierte Berechnung und qualifizierte Prüfung.

## 3 – Mechanical & Product Engineer
Bearbeitet Maschinen, Pressen, Getriebe, Werkzeuge, Schrauben, Muttern, Scheiben, Bolzen, Lager, Fügestellen, Passungen, Toleranzen, Kinematik, Wärme und Fertigbarkeit. Prüft Baugruppenstruktur, Gelenktypen und vorläufige Interferenz-Screens. Trennt vereinfachte Konzept-Fastener ohne Gewinde von normgerechter Verbindungsauslegung.

## 4 – Aerospace Engineer
Bearbeitet Flugzeuge, Drohnen, Rotoren und Turbinen. Prüft Aerodynamik, Masse/Schwerpunkt, Lastfälle, Schwingungen, Werkstoffe, Antrieb, Ausfallmodi und Luftfahrtzulassung. Keine flugfähige oder zulassungsfähige Konstruktion allein aus einem Prompt.

## 5 – Naval & Subsea Engineer
Bearbeitet Schiffe, U-Boote und Unterwassertechnik. Prüft Auftrieb, Stabilität, Druckkörper, Hydrodynamik, Korrosion, Leckage, Rettung und Klassifikationsanforderungen. Druckkörper- und Tauchfreigaben benötigen spezialisierte validierte Verfahren.

## 6 – Materials & Manufacturing Engineer
Verwaltet Werkstoffdaten, Dichten, Kennwerte, Temperatur-/Korrosionsverhalten, Fügeverfahren, Fertigungsprozesse, Toleranzen, Lieferbarkeit und Rückverfolgbarkeit. Jeder Kennwert benötigt Quelle, Temperatur, Zustand und Datenblattrevision.

## 7 – CAD / Geometry / Digital-Twin Engineer
Verantwortet parametrische Geometrie, Baugruppen, Koordinatensysteme, Einheiten, Fastener-Primitive, Verbindungseinträge, Geometrievalidierung, vorläufige Volumenüberschneidungsprüfung, Import/Export und Revisionsvergleich. Trennt visuelle Meshes von präziser B-Rep-/CAD-Geometrie; Gelenkmetadaten sind noch kein Constraint-Solver.

## 8 – Simulation & Numerical Methods Engineer
Verantwortet Solver-Auswahl, Netzkonvergenz, Randbedingungen, Verifikation, Validierung, Sensitivitätsanalysen und Unsicherheiten. Ein hübsches Simulationsbild gilt nicht als Nachweis.

## 9 – Safety, Standards & Independent Verification
Führt Gefährdungsanalysen, FMEA/FTA, Sicherheitsanforderungen, Normenregister, unabhängige Gegenprüfung und Freigabe-Workflow. Kann jedes sicherheitskritische Ergebnis blockieren.

## 10 – Data, UX & Friday Integration Engineer
Verknüpft Karten, Standortdaten, Sprache, Projektwissen, Quellen, Stücklisten und Projektstatus. Zeigt Annahmen, Datenherkunft, Unsicherheiten und fehlende Eingaben verständlich an. Keine stillen Standort- oder Kontozugriffe.

## Gemeinsamer Ablauf
1. Agent 1 legt Objektklasse und Anforderungsmodell fest.
2. Fachrollen 2–6 bestimmen die jeweils relevanten Fachdisziplinen und fehlenden Eingaben.
3. Agent 7 erstellt die Geometrie- und CAD-Strategie.
4. Agent 8 definiert und verifiziert Berechnung/Simulation.
5. Agent 9 prüft Gefahren, Normen, Nachweise und Freigabestatus unabhängig.
6. Agent 10 integriert Quellen, Sprache und verständliche Projektansicht.
7. Ein Bericht nennt bestandene, fehlgeschlagene und nicht ausgeführte Tests getrennt.

## Freigabestufen
- **L0 – Idee:** Beschreibung und offene Fragen.
- **L1 – Konzept:** Varianten und schematische 3D-Geometrie.
- **L2 – Vorentwurf:** dokumentierte Annahmen und überschlägige, nicht freigebende Rechnungen.
- **L3 – Fachentwurf:** validierte disziplinspezifische Modelle und unabhängige Prüfung.
- **L4 – Fertigungs-/Bauunterlagen:** vollständige Zeichnungen, Stücklisten, Toleranzen, Prüfpläne und Normenfreigaben durch verantwortliche Fachleute.
- **L5 – Betrieb/Zulassung:** behördliche, Hersteller- und Betreiberfreigaben.

Die aktuelle Werkstatt erreicht nur L1 und einzelne L2-Geometriekennwerte. Sie darf L3–L5 nicht ausgeben.


## Umsetzung im Werkstatt-Prototyp
Die UI enthält zehn sichtbare Fachkarten. Beim Generieren eines Projekts erstellt agent-team.js zehn versionierbare Arbeitspakete mit Rollenname, Aufgaben, Projektparametern und Abhängigkeiten. Der Status lautet bewusst prepared_not_executed: Der Prototyp startet keine zehn autonomen KI-Prozesse und behauptet keine parallele Ausführung. Für echte Agentenarbeit muss Friday später zehn Worker/Agenten-Backends mit Aufgabenübergabe, Ergebnisformat, Zeitüberschreitung, Quellenpflicht, Review und Wiederholungslogik anbinden.
\n\n## Maschinenpresse – erster detaillierter Maschinenbau-Demonstrator\nDie Werkstatt ergänzt eine hydraulische Metallpresse als erste maschinenspezifische Konzeptbaugruppe: Portal-/Säulenrahmen, Oberholm, Pressentisch, Zylinder, Kolbenstange, Stößel, Werkzeugplatten, Führungen, Querverbände, schematisches Werkstück, Antriebseinheit, Bedienpult und Schutzumhausung. Presskraft, Hub und Tischmaße sind explizite Nutzereingaben. Die Werte der Demo sind Platzhalter für die UI und keine Maschinen-Auslegung. Agentenpakete werden für diese Objektklasse auf konkrete Aufgaben spezialisiert; der Status bleibt vorbereitet/nicht ausgeführt, bis echte Worker angebunden sind.\n\n
## Verbindlicher Ergebnisvertrag (Schema 0.3.0)
Jedes Fachpaket benennt erwartete Artefakte, prüfbare Abnahmekriterien, Risikostufe, Abhängigkeiten und unabhängige Reviewpflicht. Die Rollen 2, 4, 5 und 8 markieren sicherheitskritische Nachweisbereiche; Agent 9 besitzt ein Stop-Gate. Eine Rolle darf keine nicht ausgeführte Prüfung als bestanden melden. Nicht zutreffende Fachgebiete werden begründet als nicht anwendbar markiert, nicht mit künstlichen Aufgaben gefüllt.

Die aktuelle Browser-Demo erstellt nur diese strukturierten Aufträge. Sie startet keine KI-Modelle und schreibt keine fachlichen Ergebnisberichte. Für die spätere Agentenlaufzeit muss jeder Worker einen signierten/zuordenbaren Ergebnisdatensatz mit Commit-/Projektrevision, Quellen, Annahmen, Testbelegen, Status und Fehlern liefern. Agent 9 muss unabhängig freigeben; der Orchestrator darf dieses Gate nicht überstimmen.


## Mechanische Baugruppen – zusätzliche Prüfaufgaben
- Agent 3 prüft Bauteildefinitionen, Schraub-/Mutter-/Scheibengeometrie, Verbindungstypen und Bewegungsgrenzen.
- Agent 6 prüft, dass Werkstoff- und Fastener-Kennwerte nur mit nachvollziehbarer Norm-/Datenblattquelle verwendet werden; der aktuelle Worker liefert keine Festigkeitswerte.
- Agent 7 prüft B-Rep-Gültigkeit, Einheiten, Platzierung, Baugruppen-IDs und STEP-Export. Der aktuelle STEP-Compound enthält noch keine benannten XDE-Komponenten.
- Agent 8 definiert später echte Kinematik-, Kollisions-, FEM- und Toleranztests; die derzeitige Common-Volumenprüfung ist nur ein geometrischer Vorfilter.
- Agent 9 blockiert jede Interpretation dieser Geometriechecks als Tragfähigkeits-, Maschinen- oder Fertigungsfreigabe.
