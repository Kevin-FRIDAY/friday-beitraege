# Code-Beitrag 005 – Mission Control: echte Werkzeugausführung prüfen

## Befund im Originalcode
Quelle: `server/src/missionen.js` und `server/src/brain.js`, Branch `main`.

Mission Control markiert einen KI-Schritt bisher als fertig, sofern die Antwort nicht mit `GEHT NICHT:` oder `FEHLT:` beginnt und kein `fehler`-Flag gesetzt ist. Das Gehirn liefert aber zusätzlich strukturierte Ausführungsmetadaten unter `res.erledigt`: Status und protokollierte Werkzeugschritte. Mission Control wertet diese Metadaten bislang nicht aus. Eine bloße Textantwort kann deshalb als abgeschlossener Missionsschritt durchgehen, obwohl kein Werkzeuglauf nachgewiesen wurde.

## Änderungsvorschlag
- Neue reine Prüffunktion `missionErgebnisErfolgreich(res)`.
- Nur `erledigt.status` `ok` oder `antwort` mit mindestens einem protokollierten Werkzeugschritt und ausschließlich erfolgreichen Schritten zählt als Erfolg.
- `antwort` bleibt zulässig, weil reine Lese-/Recherchewerkzeuge valide Missionsschritte sein können.
- `fehler`, `wartet`, `nicht_erledigt`, fehlende Metadaten, leere Werkzeuglisten und fehlgeschlagene Teilschritte zählen nicht als Erfolg.
- Lokale Agenten-Schritte (`s.einsatz`) behalten ihren bestehenden Kontroll-Agent-Prüfpfad.

## Tests
Regressionstests für reine Textantwort, erfolgreiche Schreibaktion, erfolgreiche Lese-/Rechercheaktion, Fehler, Freigabe-Warten, nicht erledigte Aufträge und fehlgeschlagene Teilschritte.

## Status und Grenzen
Patch und Testvorschlag liegen im Beitrags-Repository. Das Originalprojekt wurde nicht verändert. Vor Integration müssen Hunk-Anwendung im vollständigen Original-Checkout, die neue Regressionstestdatei und die vollständige `npm test`-Suite im Originalprojekt ausgeführt werden. Die Beitrags-CI prüft nur Struktur und Geheimnisse, nicht die Produktivlogik.
