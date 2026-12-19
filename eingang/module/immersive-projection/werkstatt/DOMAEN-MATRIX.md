# Domänenmatrix – FRIDAY Universal Workshop

Diese Matrix verhindert, dass Friday für jedes Objekt dieselbe vereinfachte Rechnung verwendet. Jede Domäne erhält eigene Anforderungen, Materialmodelle, Lastfälle, Simulationen, Normen und Prüfrollen.

| Objektklasse | Zu erfassende Anforderungen | Fachmodelle / Prüfungen (spätere Adapter) | Kritische fehlende Daten |
|---|---|---|---|
| Brücke | Spannweite, Breite, Verkehr, Hindernisprofil, Bauphasen, Lebensdauer | Tragwerk, Fundamente, Boden, Wind, Temperatur, Ermüdung, Erdbeben, Bauzustände | Vermessung, Baugrund, Wasser/Hochwasser, Leitungen, Verkehrslasten, Normen |
| Gebäude / Turm | Nutzung, Höhe, Geschosse, Raster, Brandschutz, Erschließung | Tragwerk, Fundamente, Wind, Erdbeben, Brand, Wärme, Fluchtwege | Baugrund, Grundstück, Bauordnung, Brandschutzkonzept, Lastannahmen |
| Auto / Nutzfahrzeug | Nutzlast, Insassen, Reichweite, Geschwindigkeit, Antrieb, Einsatz | Fahrdynamik, Bremsen, Crash, Struktur, Thermik, EMV, Ermüdung | Homologation, Crashlastfälle, Materialdaten, Reifen-/Bremsdaten |
| Flugzeug / Drohne | Nutzlast, Reichweite, Flugprofil, Geschwindigkeit, Start-/Landebedingungen | Aerodynamik, Struktur, Flattern, Antrieb, Stabilität, Steuerung | Luftfahrtvorschriften, Betriebsgrenzen, Werkstoff-/Antriebsdaten, Nachweislastfälle |
| Schiff | Verdrängung, Nutzlast, Geschwindigkeit, Einsatzgebiet, Seegang | Hydrostatik, Stabilität, Hydrodynamik, Struktur, Korrosion, Brand | Rumpflinien, Beladungsfälle, Seegangsdaten, Klassifikationsregeln |
| U-Boot / Unterwassergerät | Einsatztiefe, Dauer, Besatzung/Nutzlast, Auftrieb, Notfallkonzept | Druckkörper, Beulen, Ermüdung, Dichtheit, Auftrieb, Rettungssysteme | Druck-/Tiefenprofil, Werkstoffzertifikate, Sicherheits- und Klassifikationsanforderungen |
| Turbine / Rotor | Medium, Temperatur, Druck, Drehzahl, Leistung, Wirkungsgrad | Strömung, Thermodynamik, Rotordynamik, Schwingung, Ermüdung | Betriebskennfelder, Mediumsdaten, Werkstofftemperaturen, Prüfstandsdaten |
| Kran / Bagger | Traglast, Ausladung, Hubhöhe, Untergrund, Einsatzzyklus | Kippstabilität, Tragwerk, Hydraulik, Ermüdung, Wind, Bodenpressung | Lastdiagramm, Abstützung, Bodenkennwerte, Betriebs-/Prüfvorschriften |
| Maschine / Presse | Prozesskraft, Hub, Takt, Material, Schutzraum | Kinematik, Struktur, Hydraulik/Elektrik, Wärme, Schwingung, Maschinensicherheit | Prozessdaten, Werkstoffkennwerte, Sicherheitsfunktionen, Normen |
| Werkzeug / Akkuschrauber | Drehmoment, Drehzahl, Energie, Ergonomie, Lebensdauer | Antrieb, Getriebe, Wärme, Schwingung, elektrische Sicherheit | Akku-/Zellendaten, Motor-/Getriebedaten, Sicherheits- und EMV-Prüfungen |
| Schraube / Einzelteil | Gewinde, Werkstoff, Festigkeitsklasse, Länge, Beschichtung | Gewindegeometrie, Toleranzen, Vorspannung, Korrosion, Fertigung | Normreihe, Werkstoffzeugnis, Reibwerte, Montageverfahren |

## Standortbasierte Projekte – Talbrücke

Ein Kartenbild kann den Ort als Suchstart liefern, nicht aber die für den Bau notwendigen Mess- und Gutachtendaten.

**Friday muss separat erfassen:**
- Nutzerfreigabe zur Standortabfrage und eindeutige Koordinaten
- Höhenmodell und Vermessungsqualität
- Geländeschnitt, Talbreite und Höhenunterschied
- Gewässer, Hochwasser, Erosion und Schutzgebiete
- Baugrundaufschlüsse und geotechnische Kennwerte
- Leitungsbestand, Zufahrten, Grundstücke und Bauphasen
- lokale Vorschriften, Normen, Genehmigungen und zuständige Stellen

**Variantenvergleich:** Balken-/Plattenbrücke, Fachwerk, Bogen, Schrägseil, Hängebrücke oder andere technisch geeignete Systeme. Friday darf die bevorzugte Variante erst nach dokumentierten Randbedingungen und fachlicher Prüfung auswählen.

## Einheitliche Qualitätsregeln

1. Jede Zahl hat Einheit, Herkunft, Zeitstempel und Status.
2. Materialkennwerte enthalten Werkstoffzustand, Temperatur, Norm und Datenblattrevision.
3. Jede Last ist einem Lastfall und einer Quelle/Annahme zugeordnet.
4. Ein Solverlauf ohne Verifikation und Validierung ist kein Sicherheitsnachweis.
5. CAD-Geometrie, Render-Mesh und Fertigungsgeometrie sind getrennte Artefakte.
6. Zeichnungen benötigen Maßstab, Toleranzen, Oberflächen, Werkstoff und Revision.
7. Kein Objekt erhält eine Fertigungs- oder Bau-Freigabe ohne unabhängige fachliche Prüfung.
