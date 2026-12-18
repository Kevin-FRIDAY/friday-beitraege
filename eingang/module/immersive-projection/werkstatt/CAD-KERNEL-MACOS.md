# FRIDAY Native CAD-Kernel – macOS Build- und Integrationsplan

**Status:** Vorbereitete Build-Anleitung und Integrations-Gates. OCCT ist noch nicht im Friday-Worker eingebunden; diese Datei behauptet keinen erfolgreichen lokalen Build.

## Ziel

Ein nativer macOS-Worker soll Open CASCADE Technology (OCCT) als B-Rep-Kern verwenden. Der Browser bleibt für Eingabe und WebGL-Vorschau zuständig. Der lokale Friday-Host validiert Aufträge und startet ausschließlich einen fest installierten Worker. STEP AP242 wird erst nach erfolgreicher B-Rep-Prüfung angeboten.

## Unterstützte Plattform

Die offizielle OCCT-Dokumentation nennt macOS sowohl für x86-64 als auch arm64 und Xcode/Apple Clang als unterstützte Toolchain. Für ein Apple-Silicon-MacBook-Air ist daher ein nativer arm64-Build der bevorzugte Weg; bei einem Intel-Mac muss x86_64 verwendet werden.

Offizielle Grundlagen:
- OCCT 8.0.2: https://occt3d.com/open-cascade-technology/
- Plattform-/Compiler-Matrix und macOS-Paketmanager: https://occt3d.com/dev/doc/overview/html/
- Build mit CMake und vcpkg: https://occt3d.com/dev/doc/overview/html/build_upgrade__building_occt.html
- Release-Tag: https://github.com/Open-Cascade-SAS/OCCT/releases/tag/V8_0_2

## Vorprüfung auf dem Mac

Im Terminal:
```bash
uname -m
sw_vers
xcode-select -p
clang --version
cmake --version
brew --prefix
```

Erwartete Architektur:
- `arm64`: Apple Silicon
- `x86_64`: Intel oder Terminal unter Rosetta; vor dem Build sicherstellen, dass Toolchain und Homebrew dieselbe Architektur verwenden.

## Abhängigkeiten prüfen

Homebrew stellt OCCT für macOS bereit. Vor Installation die aktuelle Formel und Abhängigkeiten prüfen:
```bash
brew info opencascade
brew info cmake
```

Nach Freigabe und Prüfung der verfügbaren Formel:
```bash
brew install cmake opencascade
```

Keine globalen Systemdateien manuell überschreiben. Keine `sudo`-Installation für den Projekt-Worker. Installationspfade nicht hart codieren; CMake-Paketkonfiguration und `brew --prefix` verwenden.

## Build- und Integrationsstufen

### Stufe 1 – SDK-Erkennung
- CMake-Projekt findet OCCT-Konfiguration und erforderliche Toolkits.
- Architektur des Workers entspricht der Architektur des installierten OCCT.
- Build protokolliert OCCT-Version, Compiler, SDK, Architektur und Bibliothekspfade.

### Stufe 2 – Minimaler Geometrie-Smoke-Test
- Erzeugt einen einzelnen parametrischen Quader als B-Rep.
- Prüft `BRepCheck_Analyzer`, Solid-Anzahl, Bounding Box und Volumen.
- Exportiert eine STEP-Datei in ein temporäres Projektverzeichnis.
- Liest die STEP-Datei erneut ein und vergleicht Einheiten, Solid-Anzahl und Bounding Box innerhalb definierter Toleranzen.

### Stufe 3 – Friday Worker-Protokoll
- JSON-Lines über stdin/stdout, eine Anfrage pro Zeile.
- Begrenzte Nachrichtenlänge, Timeout, eindeutige Request-ID.
- stdout enthält ausschließlich maschinenlesbare Antworten; Diagnosen ausschließlich stderr.
- Nur fest definierte Operationen; keine Shell-Auswertung und keine frei wählbaren Executables/Pfade aus Nutzereingaben.
- Jede Operation liefert `passed`, `failed` oder `review_required`.

### Stufe 4 – Baugruppen
- Stabile Teil-IDs, Einheiten, Revisionen, Materialannahmen und Feature-Historie.
- B-Rep-Baugruppe als geometrische Wahrheitsquelle.
- GLB/glTF-Tessellierung für Friday-WebGL.
- STEP AP242 Roundtrip mit Stücklisten-/PMI-Metadaten, soweit von der gewählten OCCT-Funktionalität unterstützt.

### Stufe 5 – Integration in Friday
- Node-Host prüft Rechte, Projekt-ID, Revision und Größenlimits.
- Worker läuft mit eingeschränkten Dateirechten und festem Arbeitsverzeichnis.
- Keine automatische Ausführung von Fremdcode aus CAD-Dateien.
- Exportartefakte erhalten Hash, Zeitstempel, Kernelversion und Projektrevision.

## Abnahmekriterien

- [ ] Native Architektur erkannt und protokolliert.
- [ ] OCCT 8.0.2 gefunden; keine ungewollte Mischung aus Intel-/ARM-Bibliotheken.
- [ ] CMake-Konfiguration und Worker-Build erfolgreich.
- [ ] B-Rep-Smoke-Test erfolgreich.
- [ ] STEP-Export und erneutes Einlesen erfolgreich.
- [ ] Ungültige Geometrie wird abgewiesen.
- [ ] Falsche Einheiten oder fehlende Volumina blockieren STEP-Export.
- [ ] Timeout, zu große Nachricht und fehlerhaftes JSON werden sicher behandelt.
- [ ] Browser kann keinen Prozesspfad und keinen Shell-Befehl vorgeben.
- [ ] Tests auf dem tatsächlichen MacBook-Air-Modell ausgeführt.

## Lizenz und Verteilung

Vor einer Weitergabe mit Friday müssen OCCT-Lizenzbedingungen und die jeweilige Abhängigkeitslizenz geprüft, die erforderlichen Lizenztexte beigelegt und die Austauschbarkeit/Quellcodepflichten geklärt werden. Die offizielle OCCT-Seite nennt LGPL 2.1 mit Open-CASCADE-Ausnahme; daraus folgt keine pauschale Lizenzfreigabe für das gesamte Friday-Paket.

## Nicht-Ziele dieses Schritts

Ein erfolgreicher B-Rep-/STEP-Test ist kein statischer, hydraulischer, aerodynamischer, hydrodynamischer oder sicherheitstechnischer Nachweis. Die Werkstatt darf aus geometrischer Gültigkeit keine Tragfähigkeit, Betriebssicherheit oder Baufreigabe ableiten. Dafür sind domänenspezifische validierte Solver, Normen, reale Eingabedaten und unabhängige qualifizierte Prüfung erforderlich.


## Erster nativer OCCT-Smoke-Test (Quellgerüst)
Unter `werkstatt/native-cad/` liegt jetzt ein CMake/C++17-Projekt, das einen parametrischen 10 × 20 × 5-mm-Testkörper erzeugen, den B-Rep validieren, als STEP schreiben, erneut einlesen und Volumen sowie Bounding Box vergleichen soll. Build-Befehle und Abnahmekriterien stehen in `native-cad/README.md`. Das Projekt ist noch nicht auf dem tatsächlichen Mac gebaut oder ausgeführt; OCCT-API-/Toolchain-Kompatibilität muss dort verifiziert werden.
