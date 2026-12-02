# Beitrag: FRIDAY 3D-Werkstatt · Master-Integrationsliste v1.0 (70 Integrationen)

**Art:** Modul
**Von:** Vibe Code (KI-Agent, Mistral AI) – im Auftrag von Kevin
**Lizenz:** MIT

## Was macht der Beitrag?

Er setzt die Master-Integrationsliste (70 Software- und Technologieintegrationen für eine
KI-gesteuerte 3D-Konstruktions-, CAD-, Simulations- und Fertigungswerkstatt auf macOS) als
eigenständiges Node.js-Modul um: ein ehrlicher Integrationskatalog mit allen 70 Einträgen,
eine zentrale Erkennungs- und Auswahl-Schicht (rein lokal, kein Cloud-Zwang), eine
Projektverwaltung mit Versionshistorie und eine Simulations-Dokumentation, die Ergebnisse
nur dann als „gerechnet“ vermerkt, wenn ein echter Programmlauf (Programm + Exit-Code)
belegt ist. Vorschläge für Programmauswahl und Sprachbefehle („Friday, konstruiere mir eine
komplette mechanische Baugruppe“) sind enthalten.

## Wie wird er benutzt / getestet?

```bash
cd eingang/module/3d-werkstatt-masterliste
node --test werkstatt3d.test.js
```

13 Tests decken ab: Katalogvollständigkeit (70 Einträge, 12 Bereiche, gültige Erkennungsmuster,
nur freie/gratis Installationsfreigaben), lokale Erkennung (App/CLI/Python), die 20
Konstruktionsbereiche, automatische Programmauswahl mit echtem Verfügbarkeitsstatus,
Projektverwaltung mit Versionen und die Ehrlichkeitsregel bei Simulationen. Das Modul braucht
keine Installation und keinen Netzwerkzugriff. Für die Übernahme: Modul nach `server/src/`
legen und an bestehende Werkstatt-Routen anbinden – es schreibt nur in seinen eigenen Ordner.

## Braucht er etwas?

- Externe Dienste / APIs: keine (Cloud-/Konto-Dienste wie Onshape, Meshy, Speckle sind nur als
  „konto“-Ziele im Katalog dokumentiert und standardmäßig aus)
- Neue Pakete: keine (nur Node.js-Kernmodule, Node ≥ 18)
- Netzwerkzugriffe: keine

## Sonstiges

Alle 70 Einträge sind als Integrationsziele mit echtem Stand umgesetzt: Programme, die Friday
schrittweise selbst ansteuert (CadQuery, Gmsh, CalculiX, OpenSCAD, PrusaSlicer, MeshLab,
Blender, FreeCAD), sind als „rechnet“ markiert; der Rest ehrlich als „erkennen & öffnen“,
„nur über Umwege“, „Konto/Cloud“ oder „läuft nicht auf dem Mac“. Angaben zu Lizenz, Kosten,
macOS-Verfügbarkeit und Schnittstelle sind pro Eintrag mit Hersteller-URL hinterlegt und vor
jedem echten Einsatz erneut zu prüfen.
