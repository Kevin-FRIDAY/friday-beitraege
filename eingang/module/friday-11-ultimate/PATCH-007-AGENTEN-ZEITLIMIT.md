# PATCH 007 – Agenten-Zeitlimit räumt Timer zuverlässig auf

## Befund im Originalcode
`server/src/agenten-einsatz.js` nutzt `Promise.race()` mit einem `setTimeout()`. Wenn der Agent vor Ablauf des Zeitlimits fertig wird, bleibt der Timeout-Timer trotzdem aktiv. Bei häufigen Agenten- und Team-Aufrufen sammeln sich dadurch unnötige aktive Timer an und können den Prozess unnötig lange wachhalten.

## Änderung
- Neue kleine Hilfsfunktion `mitZeitlimit()` kapselt die Zeitbegrenzung.
- Der Timer wird im `finally`-Block in jedem Ausgang entfernt: Erfolg, Fehler oder Timeout.
- Synchron geworfene Fehler der Arbeit werden ebenfalls korrekt als Promise-Fehler behandelt.
- Der bestehende Zeitlimit-Text und das bisherige Timeout-Verhalten bleiben erhalten.

## Wichtige Abgrenzung
Dieser Patch beendet bei Timeout nicht automatisch die zugrunde liegende Datenabfrage. Die bestehenden Agenten-Funktionen nehmen derzeit keinen gemeinsamen Abbruch-Controller entgegen. Abbruchsignale bis zu den Datenquellen durchzureichen ist ein eigener Integrationsschritt und bleibt offen; dieser Patch behauptet keine Cancellation.

## Validierung
- Isolierte Tests: Erfolg, Quellfehler, Timeout und synchroner Fehler.
- Der Patch ist ein Vorschlag für das Original-Repository, nicht produktiv übernommen.
- Vollständige Original-Test-Suite und Integrationstests bleiben offen.
