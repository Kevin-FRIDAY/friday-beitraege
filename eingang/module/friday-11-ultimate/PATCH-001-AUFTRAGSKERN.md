# Code-Beitrag 001 – Auftragskern: Fehlerstatus korrekt priorisieren

## Befund im Originalcode
Quelle: `Kevin-FRIDAY/F.R.Ai.D.A.Y/server/src/auftragskern.js`, Branch `main`.

In `ergebnisStatus()` wurde bisher eine Antwort mit `content`-Array sofort als erfolgreich gewertet. Einige Tool-/MCP-Antworten können zugleich `content` und ein Fehlerkennzeichen (`isError: true`, `error`, `fehler` oder `ok: false`) enthalten. In diesem Fall hat der bisherige Ablauf den Fehler übergangen. Das kann dazu führen, dass der Auftragskern einen nicht ausgeführten Auftrag als erledigt protokolliert.

## Änderung
Die Prüfung auf Fehler wird vor die Prüfung auf ein `content`-Array verschoben. Das MCP-Fehlerkennzeichen `isError: true` wird ebenfalls ausgewertet; die zugehörige Textmeldung wird für die ehrliche Fehlerantwort übernommen. Ein expliziter Freigabe-Wartezustand bleibt vorrangig. Erfolgreiche Antworten mit `content` bleiben unverändert erfolgreich.

## Einbau
1. Patch `patches/server/src/auftragskern.js.patch` auf die Originaldatei `server/src/auftragskern.js` anwenden.
2. Testdatei `patches/server/src/auftragskern.test.js` nach `server/src/auftragskern.test.js` kopieren.
3. Im Originalprojekt im Ordner `server` ausführen: `npm test`.
4. Erst nach grünen Tests den Patch in einen separaten Code-PR des Originalprojekts übernehmen.

## Testabdeckung
- Fehler plus leeres `content`
- Fehler plus gefülltes `content`
- `ok: false` plus `content`
- Freigabe-Wartezustand
- regulär erfolgreiche Tool-Antwort
- Auftragserfüllung bei fehlgeschlagenem passenden Werkzeug

## Status / Grenzen
Dies ist ein gezielter Quellcode-Patch mit Regressionstests, kein installierbares Friday-Update. Die Vorprüfung des Beitrags-Repositories führt aus Sicherheitsgründen keinen eingereichten Code aus. Die Tests müssen deshalb im Originalprojekt nach Einbau ausgeführt werden. Das Original-Repository wurde durch diesen Beitrag nicht verändert.
