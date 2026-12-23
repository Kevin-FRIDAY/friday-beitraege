# Code-Beitrag 002 – Lagezentrum: Akten-Folgefrage bei noch ladendem Orts-Dossier

## Originalbefund
Geprüfte Datei: `Kevin-FRIDAY/F.R.Ai.D.A.Y/server/src/globus-fokus.js`, Branch `main`.

Wenn Friday einen Ort gefunden hat, das Orts-Dossier aber nach dem kurzen Wartefenster noch lädt, speichert der Globus `jobId` und zunächst `ort: null`. Die Folgefrage für den Bildvergleich löst diesen Job bereits auf. Die Folgefrage „Zeig mir die Akten“ prüfte dagegen nur `st.akten` und `st.ort.name`. Kam die Aktenfrage schnell hinterher, konnte Friday fälschlich behaupten, es gebe keine Akten, obwohl das Dossier noch lief.

## Änderung
- Gemeinsame asynchrone Auflösung des laufenden Dossier-Jobs.
- Bildvergleich und Akten-Folgefrage verwenden denselben Resolver.
- Bei Erfolg werden Ort, Koordinaten und Dossier-ID in den Sitzungszustand übernommen.
- Bei fehlendem Job, Jobfehler oder Timeout wird kein Ort erfunden; die bisherige sichere Antwort bleibt bestehen.
- Bereits gespeicherte Akten werden weiterverwendet.

## Regressionstests
`patches/server/src/globus-fokus.regression.test.js` deckt erfolgreiches Auflösen, fehlende/fehlgeschlagene Jobs und Timeout ab.

## Einbau
1. Patch `patches/server/src/globus-fokus.js.patch` auf `server/src/globus-fokus.js` anwenden.
2. Testdatei nach `server/src/globus-fokus.regression.test.js` kopieren.
3. Im Originalprojekt im Ordner `server` ausführen:
   `node --test src/globus-fokus.regression.test.js`
4. Danach die vollständige Suite `npm test` ausführen.

## Validierung in dieser Bearbeitungsrunde
- Die drei Unified-Diff-Hunks wurden auf korrekte Zeilenzähler und den tatsächlichen Original-Kontext abgeglichen.
- `git apply --check` bestand gegen eine lokale Prüffassung mit den exakt abgerufenen Original-Hunk-Kontexten.
- Das ist eine Hunk-/Kontextprüfung, kein vollständiger Apply auf den vollständigen Originaldatei-Checkout.
- Die Regressionstest-Datei wurde noch nicht gegen das Originalprojekt ausgeführt.
- Mac-/iPhone- und Laufzeitprüfung bleiben offen.

## Status
Gezielter Quellcode-Patch-Vorschlag. Nicht in das Original-Repository übernommen. Vor produktiver Freigabe müssen Patch-Anwendung im vollständigen Original-Checkout, Originaltests und Mac-/iPhone-Abnahme erfolgreich sein.
