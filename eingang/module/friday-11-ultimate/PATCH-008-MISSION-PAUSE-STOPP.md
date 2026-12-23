# PATCH 008 – Missionen: Pause und Stopp während laufender Schritte

## Befund im Originalcode
Mission Control erlaubt `steuern(id, "pause")` und `steuern(id, "stopp")`, auch wenn `schrittAusfuehren()` gerade eine asynchrone Agenten-/Werkzeugaktion ausführt. Der laufende Schritt liest nach seiner Rückkehr den gespeicherten Missionsstatus neu, setzt ihn aber anschließend pauschal wieder auf `wartet` oder `fertig`. Dadurch kann ein während der Ausführung gesetzter Pause-/Stoppstatus überschrieben werden; eine Mission läuft dann trotz Pause weiter oder erscheint trotz Stopp wieder aktiv.

## Änderung
- Ein Stopp wird während eines nicht sicher abbrechbaren laufenden Schritts abgelehnt. Die Meldung erklärt, dass zuerst pausiert und nach Abschluss des laufenden Schritts erneut gestoppt werden muss.
- Wird eine Mission während des laufenden Schritts pausiert, bleibt sie nach dessen Abschluss pausiert und startet nicht automatisch den nächsten Schritt.
- Einzelschritte, die von Hand gestartet wurden, bleiben weiterhin pausiert.
- Die Statusentscheidung liegt in einer kleinen, isoliert testbaren Hilfsfunktion.

## Sicherheitsgrenze
Dieser Patch behauptet keine Abbruchfähigkeit für bereits laufende externe Werkzeugaufrufe. Er verhindert ausdrücklich, dass Friday einen Stopp bestätigt, obwohl die laufende Aktion nicht zuverlässig beendet werden kann.

## Validierung
- Isolierte Regressionstests prüfen Stopp-Sperre, Pausenerhalt, manuelle Einzelschritte und normalen Missionsfortgang.
- Vollständige Tests gegen das Originalprojekt und End-to-End-Abnahme bleiben offen.
