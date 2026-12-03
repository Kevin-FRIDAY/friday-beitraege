# Integration: Traden Command Center

## Status quo (Bestandskopie v2.10.0)
- `src/markt.js`: lokale Kronos-Prognose für Gold, Bitcoin und Ethereum.
- `src/marktplus.js`: Marktkatalog, freie Datenquellen, technische Kennzahlen/Prognose und Markt-Wache.
- `src/revolut-x.js`: Zugang, Konten lesen und zweistufige Spot-Auftragsroute; Live-Order ist hier fest gesperrt.
- `src/revolut-x-bot.js`: Budget-/Risikologik und Bot; Live-Modus ist serverseitig konfigurationsabhängig und darf nicht durch dieses Paket aktiviert werden.
- `src/traden.js`: Sprachbefehl zum Öffnen des Fensters.

## Empfohlene Menüstruktur
1. Übersicht – Gesamtwert, Tagesänderung, verfügbare Liquidität, Datenstatus.
2. Markt-Radar – Filter Aktien / ETFs / Indizes / Krypto / FX / Rohstoffe.
3. KI-Analyse – Einzelmeinungen, Quellen/Zeitraum, Konsens und Gegenargumente.
4. Markt-Wache – Preis-, Prozent-, Volumen- und Datenqualitätsregeln.
5. Paper-Depot – virtuelle Orders, offene Positionen, Historie, Gebühren, Export.
6. Strategie-Labor – Backtests, Parametervergleich, Drawdown, Benchmark.
7. Risikomanager – Limits, Exposure, Tagesverlust, Sperrstatus.
8. KI-Trader – Vorschläge und Begründung; niemals selbstständig Echtgeld ausführen.
9. Revolut X – Konten/Positionen/Orders als separater, klar gekennzeichneter Brokerbereich.

## Verdrahtung
- Importiere die Funktionen aus `trading-suite.js` in den Traden-Routen-/Service-Layer.
- Kursanbieter müssen `normalizeQuote` durchlaufen; UI zeigt Quelle, Zeitstempel und `stale`.
- KI-Provider werden als `{ name, analyze({asset, marketData}) }` injiziert. Ollama kann lokal am Mac angebunden werden; Host/Modell kommt aus lokaler Konfiguration, nie aus diesem Beitrag.
- Paper-Depot persistent über den bereits vorhandenen lokalen Storage-/Datenlayer speichern. Die Kernfunktion selbst bleibt zustandsgekapselt.
- Jede Markt-Wache-Regel muss einen eindeutigen ID-Wert und Cooldown/Deduplizierung im Orchestrator bekommen.
- Vor jeder späteren Broker-Order muss `evaluateRisk` serverseitig laufen. Der Benutzer sieht Symbol, Seite, Menge, Limitpreis, Gebühren, Risikoresultat und Ablaufzeit und bestätigt separat.
- `createApprovalDraft` erzeugt bewusst nur einen Entwurf. Keine Ausführungsfunktion ist enthalten.

## Noch notwendige Integration / Abnahme
Dieses PR liefert die getestete Kernlogik und den verbindlichen Einbauplan. Es verdrahtet keine neuen Dashboard-Routen, Datenprovider, Ollama-Verbindung, Push-Kanäle oder persistente Datenbank in der laufenden Friday-Installation. Diese Schritte müssen gegen die konkrete UI-/API-Struktur des Hauptprojekts integriert und dort getestet werden. Die bestehende Live-Handelssperre bleibt unverändert.
