# Code-Beitrag 001 – Auftragskern: Fehlerstatus korrekt priorisieren

## Befund im Originalcode
Quelle: `Kevin-FRIDAY/F.R.Ai.D.A.Y/server/src/auftragskern.js`, Branch `main`, zuletzt geprüfter Stand `9.8.1`.

In `ergebnisStatus()` wurde bisher eine Antwort mit `content`-Array sofort als erfolgreich gewertet. Tool-/MCP-Antworten können zugleich `content` und ein Fehlerkennzeichen (`isError: true`, `error`, `fehler` oder `ok: false`) enthalten. Dadurch konnte ein fehlgeschlagener Auftrag fälschlich als erledigt protokolliert werden.

## Änderung
- Explizite Fehlerkennzeichen werden vor `wartet_auf_freigabe` und vor einem `content`-Array geprüft.
- `isError: true` wird unterstützt.
- Wenn ein MCP-Fehler keinen separaten Fehlertext enthält, wird der erste Textblock aus `content` als Fehlerbeschreibung genutzt.
- Ein Freigabe-Wartezustand bleibt bestehen, sofern kein Fehler gemeldet wurde.
- Erfolgreiche Antworten mit `content` bleiben erfolgreich.

## Einbau
1. Patch `patches/server/src/auftragskern.js.patch` auf die Originaldatei `server/src/auftragskern.js` anwenden.
2. Testdatei `patches/server/src/auftragskern.test.js` nach `server/src/auftragskern.test.js` kopieren.
3. Im Originalprojekt im Ordner `server` ausführen: `npm test`.
4. Erst nach grünen Tests den Patch in einen separaten Code-PR des Originalprojekts übernehmen.

## Regressionstest-Abdeckung
- Fehler plus leeres `content`
- Fehler plus gefülltes `content`
- `ok: false` plus `content`
- `isError: true` und Extraktion des MCP-Fehlertexts
- Fehler gleichzeitig mit Freigabe-Wartezustand
- Freigabe-Wartezustand ohne Fehler
- regulär erfolgreiche Tool-Antwort
- Auftragserfüllung bei fehlgeschlagenem passenden Werkzeug

## Validierung in dieser Bearbeitungsrunde
- Der Patch-Hunk wurde gegen den exakt aus dem Original-Branch abgerufenen Quelltext-Kontext mit `git apply --check` geprüft: bestanden.
- Die Regressionstest-Datei wurde mit `node --check` syntaktisch geprüft: bestanden.
- Die vollständige Testdatei wurde nicht gegen das Originalprojekt ausgeführt, weil das Original-Repository hier nicht lokal ausgecheckt ist.
- Mac-/iPhone- und Laufzeitprüfung bleiben offen.

## Status / Grenzen
Dies ist ein gezielter Quellcode-Patch mit Regressionstests, kein installierbares Friday-Update. Der Patch liegt im Beitrags-Repository; das Original-Repository wurde nicht verändert. Vor Übernahme müssen die Tests im Originalprojekt ausgeführt werden.
