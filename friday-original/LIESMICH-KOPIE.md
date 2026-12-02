# Friday original · Kopie zum Bearbeiten (editable copy)

**Stand:** Friday **v2.10.0** (Haupt-Repo `main`, 2026-12-02). Nur die Dateien, ohne Git-Historie.

Das ist eine **Kopie** des Friday-Codes. Hier darfst du direkt ändern und verbessern.
Das **Original** im Haupt-Repo bleibt unberührt: Friday zieht nichts aus diesem Ordner,
Updates kommen weiter nur aus dem Haupt-Repo.

## So reichst du eine Änderung ein
1. Repo forken und die Dateien **hier in `friday-original/`** ändern (z. B. `friday-original/server/src/wetter.js`).
2. Pull Request öffnen und im Text kurz erklären: **Was** ändert sich, **warum**, und **wie** hast du es getestet.
3. Claude prüft (Lizenz, Sicherheit, Schadcode, Passung). Erst mit ausdrücklichem OK des Inhabers wird die
   Änderung per eigenem Pull Request ins Original übernommen.

Die Kopie wird ab und zu auf den neuesten Stand gebracht. Bitte baue deine Änderung auf dem aktuellen Stand auf.

## Ausprobieren
- Server: `cd server && npm install && npm test`. Für einen Start brauchst du eine eigene `server/.env`
  (Vorlage `server/.env.example`), **niemals** echte Schlüssel einchecken.
- Achtung: `UPDATE_REPO` in der Vorlage zeigt aufs Original. Ein laufendes Auto-Update würde deine Änderungen
  überschreiben. Zum Testen Auto-Update in den Einstellungen ausschalten.

## Was hier fehlt (absichtlich)
- Keine `.env`, keine `server/data/` (persönliche Daten, Schlüssel), keine Git-Historie.

## Was ergänzt wurde (Nachtrag zur Kopie)
- `dashboard/vendor/` war in der ersten Kopie nicht dabei (laut `.gitignore` ausgeschlossen) und fehlte
  damit dem Dashboard: three.js, GLTFLoader, RGBELoader, three-extras, qrcode, satellite.js, zxing
  sowie 3D-/HDR-/Klima-Assets. Diese Dateien wurden exakt aus dem Haupt-Repo (v2.10.0) übernommen
  und sind jetzt Teil der Kopie (Lizenzen siehe `dashboard/vendor/LIZENZEN.md`).
  Der Update-Testlabor-Check (`node server/src/testlabor.js .`) läuft damit wieder durch (333 Dateien, 0 Fehler).
- `dashboard/vendor/mediapipe/` und `dashboard/vendor/models/` (EfficientDet-tflite) sind auch im
  Haupt-Repo nicht enthalten; Wache/Vision haben dafür eigene Fallbacks und fragen vorher um Freigabe.
- Hinweis: Die Workflow-Dateien unter `friday-original/.github/workflows/` werden von GitHub an diesem
  Speicherort nicht ausgeführt (nur `.github/workflows/` im Repo-Wurzelverzeichnis zählt). Sie sind Teil
  der Kopie, falls daraus später ein eigenes Repo/Wurzelverzeichnis wird.

## Kompletter Abgleich mit dem Haupt-Repo
- Die gesamte Kopie wurde Datei für Datei gegen das Haupt-Repo abgeglichen (Stand: v2.10.0,
  Commit `0cb3a73` „Geo-Karte im Überwachungs-Modus"). Ergebnis: 596 Dateien verglichen,
  0 fehlen, 0 überzählig (einzig diese LIESMICH-KOPIE.md kommt hinzu), alle übrigen Inhalte
  byte-identisch. Die Kopie enthält damit auch die neuesten Erweiterungen (Haus-Werkstatt,
  Mikrofon, Modi, 3D-Engine, Geo-Karte).
- Bleibende, gewollte Abweichungen von der Vorlage:
  - `server/.env.example`: `USER_NAME=Boss` statt des echten Vornamens (Datenschutz).
  - `anleitungen/52-standort-google-maps.md`: Tailscale-Adresse durch Platzhalter
    `dein-mac.tailXXXX.ts.net` ersetzt (Datenschutz).
  - `.gitignore`: `dashboard/vendor/` wird bewusst mitgeliefert (siehe oben).
- Erneute volle Prüfung nach dem Abgleich: 90/90 Server-Tests, Update-Testlabor 333 Dateien /
  0 Fehler, `node --check` über alle JS-Dateien fehlerfrei, `bash -n` über alle 16 Skripte
  fehlerfrei, `py_compile` über alle Python-CAD-Dateien fehlerfrei.

---

**English:** This folder is an editable **copy** of Friday (v2.10.0, files only, no history). Change files here and
open a pull request explaining what, why and how you tested it. The original repository is never changed from here;
accepted changes are ported by the maintainer through a separate, reviewed pull request after explicit approval.
Never commit real keys. Disable auto-update when testing, since `UPDATE_REPO` points to the original.
