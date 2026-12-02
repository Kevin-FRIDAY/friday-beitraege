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

---

**English:** This folder is an editable **copy** of Friday (v2.10.0, files only, no history). Change files here and
open a pull request explaining what, why and how you tested it. The original repository is never changed from here;
accepted changes are ported by the maintainer through a separate, reviewed pull request after explicit approval.
Never commit real keys. Disable auto-update when testing, since `UPDATE_REPO` points to the original.
