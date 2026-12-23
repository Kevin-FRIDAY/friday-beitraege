# PATCH 006 – Team-Lagebericht zählt nur geprüfte Agenten

## Befund im Originalcode
In `server/src/agenten-einsatz.js` ruft `teamEinsatz()` fünf Agenten parallel ab. Die Einzelberichte durchlaufen bereits `agentenleitung.js` und erhalten dort `pruefung.status` mit `bestanden` oder `fehler`. Der Team-Bericht filterte bisher jedoch nur nach `b.ok`.

Ein Agent kann deshalb `ok: true` liefern, obwohl der Kontroll-Agent den Inhalt als fehlerhaft bewertet hat. Dieser Bericht floss dann in den Team-Lagebericht ein und konnte das Gesamtergebnis auf Erfolg setzen.

## Änderung
- Neue reine Hilfsfunktion `teamBerichtErfolgreich()`.
- Erfolg erfordert sowohl `bericht.ok === true` als auch `bericht.pruefung.status === "bestanden"`.
- Fehlende Prüfdaten werden bewusst abgelehnt (fail closed).
- Der Team-Text nennt die Zahl der tatsächlich bestandenen Agenten; bei null bestandenen Agenten wird kein erfolgreicher Lagebericht behauptet.

## Geänderte Dateien im Patch
- `server/src/agenten-team-ergebnis.js` (neue reine Prüffunktion)
- `server/src/agenten-team-ergebnis.test.js` (Regressionstests)
- `server/src/agenten-einsatz.js` (Import und Filterkorrektur)

## Validierung
- Die isolierten Regressionstests prüfen gültige Berichte, inhaltlich fehlgeschlagene Berichte, fehlende Prüfdaten, Abruffehler und beschäftigte Agenten.
- Dieser Beitrag ist ein Patch-Vorschlag für das Original-Repository. Er ist nicht in den Originalcode übernommen.
- Der vollständige Friday-Testlauf und die Integration in einer echten Original-Checkout-Umgebung stehen weiterhin aus.
