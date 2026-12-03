# FRIDAY Traden Command Center – Ausbaupaket

## Ziel
Der vorhandene Bereich Traden wird im Beitrag um eine zusätzliche Kommandozentrale erweitert. Die bestehende Revolut-X-Ansicht und ihre Sicherheitslogik bleiben getrennt.

## Umgesetzt
- Dashboard-Tabs: Paper-Depot, Strategie-Labor, Risikomanager, Markt-Wache und KI-Analyse.
- Persistentes Paper-Depot mit virtuellen Kauf-/Verkaufsbuchungen, Gebühren, Durchschnittseinstand und realisiertem Ergebnis.
- Server-seitige Risikoprüfung vor virtuellen Käufen: Guthaben, Positionsgröße, Gesamt-Exposure, Tagesverlustgrenze und Positionsanzahl.
- SMA-Crossover-Backtest mit Rendite, Transaktionszahl und maximalem Drawdown.
- Regelverwaltung für Preis- und Tagesveränderungsschwellen; manueller Kurscheck und Alarmhistorie.
- Ollama-Modellliste und paralleler Vergleich von bis zu vier ausgewählten lokalen Modellen über den konfigurierten Ollama-Endpunkt.
- Bestehende Markt- und Revolut-X-Module bleiben unverändert.

## Noch nicht automatisch
- Markt-Wache-Kurse werden im neuen Tab manuell eingegeben; automatisches Polling, Cooldown und Push sind noch nicht angeschlossen.
- Backtest-Kurse werden manuell eingefügt.
- Der Tagesverlust im Risikomanager wird manuell angegeben.
- Ollama funktioniert nur, wenn der Friday-Server den konfigurierten Endpunkt erreichen kann.
- Keine automatische Echtgeld-Orderausführung.

## Sicherheit
- Keine Schlüssel oder Kontodaten im Repository.
- Paper-Daten liegen lokal in server/data/trading-suite.json.
- Bestehende Revolut-X-Live-Sperren werden nicht verändert.
- KI-Konsens ist kein Handelssignal und keine Anlageberatung.

## Tests
Neue Kernlogik-Tests: node --test src/trading-suite.test.js beziehungsweise npm run test:trading.
Die GitHub-Vorprüfung war erfolgreich; sie prüft nicht die Node-Unit-Tests. Der vollständige Node-Testlauf ist noch offen.