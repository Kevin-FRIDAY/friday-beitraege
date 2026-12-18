# FRIDAY Agent Runtime – Adaptervertrag

## Implementierter Umfang

`agent-runtime.js` stellt eine lokale Orchestrierungsschicht bereit:
- zehn fest definierte Fachrollen, explizite Registrierung je Rolle
- parallele Ausführung unabhängiger Arbeitspakete mit Abhängigkeitsreihenfolge
- begrenzte Parallelität und Adapter-Timeout
- strukturierte Ergebnisprüfung (`status`, `summary`, `findings`, `artifacts`)
- Vorabprüfung auf doppelte Rollen, ungültige Abhängigkeiten und Abhängigkeitszyklen
- Fehlerfortpflanzung: abhängige Pakete werden blockiert, wenn eine Voraussetzung fehlschlägt
- Sicherheits-Gate bleibt zwingend `review_required`; automatische Freigabe ist ausgeschlossen
- Ereignisse für Statusanzeige und Fehler
- gesondertes Sicherheits-Gate der Rolle 9; diese Rolle darf keine Freigabe erteilen
- bei fehlenden Adaptern wird der Lauf blockiert und ausdrücklich kein Agent als ausgeführt dargestellt

## Adapter registrieren

Ein Adapter ist eine vom Betreiber bereitgestellte asynchrone Funktion. Er erhält Rolle, Aufgaben, Projekt, erwartete Artefakte, Abnahmekriterien, Risikostufe und Ergebnisse der Abhängigkeiten. Er muss ein strukturiertes Objekt zurückgeben.

```js
FridayAgentRuntime.register(1, async task => ({
  status: "completed",
  summary: "Anforderungen strukturiert",
  findings: [{ title: "Baugrunddaten fehlen", status: "open" }],
  artifacts: [{ name: "requirements-register.json", kind: "json" }]
}));
```

Die Beispielregistrierung ist ein Schnittstellenbeispiel, kein eingebauter KI-Agent. Es sind derzeit keine Provider-Adapter vorkonfiguriert. Für echte Ausführung muss Friday serverseitige, authentifizierte Modell-/Tool-Adapter bereitstellen; Geheimnisse dürfen nicht im Browser hinterlegt werden.

## Sicherheitsregeln

- Adapterausgaben gelten als nicht vertrauenswürdig und werden als Daten behandelt.
- Ergebnisse können unvollständig, fehlerhaft oder erfunden sein; Quellen- und Solverbelege müssen separat geprüft werden.
- Ein erfolgreiches Agentenergebnis ist kein technischer Nachweis.
- Die Sicherheitsrolle darf nur `review_required` zurückgeben. Eine unabhängige qualifizierte Person bleibt für Freigaben verantwortlich.
- Bei fehlendem Adapter, Timeout, fehlerhaftem JSON oder fehlender Abhängigkeit wird der Vorgang als blockiert/fehlgeschlagen markiert.
- Der Runtime-Status lautet nach erfolgreichem Lauf weiterhin `completed_review_required`; es gibt keinen automatischen Bau-/Fertigungsfreigabestatus.

## Tests

`agent-runtime.test.js` prüft fehlende Adapter, zehn registrierte Mock-Adapter, Abhängigkeitslauf, Sicherheitsgate und ungültige Antworten. Die Mock-Adapter sind ausschließlich Test-Doubles und keine echten KI-Aufrufe.
