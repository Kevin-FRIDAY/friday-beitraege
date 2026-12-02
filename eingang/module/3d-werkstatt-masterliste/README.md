# FRIDAY 3D-Werkstatt · Master-Integrationsliste v1.0

Beitrag zur Master-Integrationsliste (70 Software- und Technologieintegrationen, Zielplattform macOS):
eine **zentrale Integrationsschicht** als eigenständiges Node.js-Modul – ohne neue Pakete, ohne
Netzwerkzugriffe, ohne Cloudpflicht.

## Was ist drin?

| Datei | Inhalt |
|---|---|
| `integrations-katalog.js` | Alle **70 Einträge** der Masterliste als Daten: Bereich, Aufgabe, echte Schnittstelle (Integration), Lizenz, Kosten, macOS-Verfügbarkeit, ehrlicher Friday-Status, Dateiformate, lokale Erkennungsmuster und – wo kostenlos – ein geprüfter Installationsweg. |
| `werkstatt3d.js` | Die zentrale Schicht (Abschnitt A der Masterliste): automatische Erkennung installierter Software, Statusermittlung, automatische Programmauswahl, 20 Konstruktionsbereiche (Abschnitt C), Projektverwaltung mit Versionshistorie (Abschnitt B) und nachvollziehbarer Simulations-Dokumentation (Abschnitt E). |
| `werkstatt3d.test.js` | **13 Tests** (`node --test werkstatt3d.test.js`) zu Katalogvollständigkeit, ehrlichen Statuswerten, lokaler Erkennung, Programmauswahl, Projektverwaltung und der Ehrlichkeitsregel bei Simulationen. |

## Wie wird es benutzt / getestet?

```bash
cd eingang/module/3d-werkstatt-masterliste
node --test werkstatt3d.test.js     # alle 13 Tests, ohne Installation
node -e 'import("./werkstatt3d.js").then(async (w) => console.log(JSON.stringify(await w.scanne(), null, 2).slice(0, 1200)))'
```

In Friday (Vorschlag für die Übernahme): Modul nach `server/src/` legen und wie `engine3d.js`
an `/api/engine3d*`-artige Routen anbinden. Das Modul schreibt ausschließlich in seinen eigenen
Ordner (`FRIDAY_WERKSTATT_DIR` oder `~/Friday-Werkstatt-Beitrag`) und berührt nichts Bestehendes
(Entwicklungsregel 1).

## Ehrlichkeitsprinzip (Abschnitt E, Entwicklungsregeln 4 und 9)

- Ein Programm gilt erst als **installiert**, wenn es lokal gefunden wurde (App-Bundle, PATH-Befehl
  oder Python-Paket). Der Katalog meldet nichts als verfügbar, was nicht geprüft wurde.
- Die 70 Einträge sind **Integrationsziele**, keine fertigen Integrationen. Programme, die Friday
  noch nicht selbst ansteuert, stehen ehrlich mit `oeffnen` (erkennen + öffnen), `eingeschraenkt`
  (Docker/Wine/Selbstbau), `konto` (Cloud/API-Schlüssel) oder `nicht_mac` in der Liste.
- `vermerkeSimulation()` **lehnt** Ergebnisse ohne echten Programmlauf ab (Programmname + Exit-Code
  nötig). Ohne Berechnung bleibt das Projekt bei „Nein – es wurde noch keine echte Berechnung
  durchgeführt". Friday stellt kein Ergebnis als erfolgreich validiert dar, das nicht gerechnet wurde.
- Installationsfreigaben (`install`) gibt es nur für **freie oder gratis** Software mit geprüften
  Homebrew-Cask-/Conda-Paketen (u. a. Blender, FreeCAD, OpenSCAD, KiCad, PrusaSlicer, ParaView,
  CloudCompare). Proprietäre Programme mit Kontopflicht (Onshape, SimScale, Meshy, Speckle, …) sind
  als `konto` markiert und brauchen ausdrückliche Benutzerfreigabe plus eigenen API-Schlüssel.

## Abdeckung der Masterliste

| Abschnitt | Umsetzung |
|---|---|
| A · Zentrale Steuerung | `erkenneInstallierte()`, `programmStatus()`, `uebersicht()`, `scanne()` – Erkennung, Status, Zähler, rein lokal |
| B · Projektdateien | `PROJEKT_FORMATE` (STEP, STL, OBJ, 3MF, FBX, GLB/GLTF, PLY, DXF, SVG, IGES, IFC, G-Code, natives CAD, JSON) |
| C · Konstruktionsbereiche | 20 Bereiche (Maschinenbau … individuelle Erfindungen) mit Worterkennung in `ARTEN` |
| D · Konstruktionsfunktionen | Projektstruktur mit `modell/`, `zeichnungen/`, `export/`, `simulation/`, `versionen/` |
| E · Simulation und Prüfung | `vermerkeSimulation()`, `zusammenfassung()` – nur echte Läufe werden protokolliert |
| F · KI-Konstruktionsassistent | `analysiere()` (Wunsch → Programmplan mit echtem Status) und `quickAntwort()` (Sprachbefehle) |
| G · Benutzeroberfläche | Datenlayout für ein Dashboard (Bereiche, Programme, Zähler, Projekte) – UI-Anbindung erfolgt im Haupt-Repo |
| H · Lokale Speicherung | Standardordner auf dem Mac, keine Cloud, keine Netzwerkzugriffe im Modul |

## Braucht der Beitrag etwas?

- Externe Dienste / APIs: **keine** (Cloud-Dienste sind nur als `konto`-Ziele dokumentiert)
- Neue Pakete: **keine** (nur Node.js-Kernmodule, Node ≥ 18)
- Netzwerkzugriffe: **keine**

## Lizenz

MIT – eigener Werksstand dieses Beitrags. Die beschriebenen Programme gehören ihren jeweiligen
Herstellern; alle Angaben (Lizenzen, Kosten, macOS-Verfügbarkeit, Schnittstellen) sind im Katalog
mit Quelle (Hersteller-URL) hinterlegt und vor jedem echten Einsatz erneut zu prüfen.
