# FRIDAY Traden Command Center – Ausbaupaket

## Ziel
Erweitert den vorhandenen Bereich **Traden** zu einer modularen Kommandozentrale. Diese Einreichung baut auf den bereits vorhandenen Dateien `markt.js`, `marktplus.js`, `revolut-x.js` und `revolut-x-bot.js` auf. Sie behauptet nicht, diese vorhandenen Funktionen neu zu implementieren.

## Funktionsumfang
1. **Markt-Radar:** bestehende Marktkataloge, Kursquellen und Charts weiterverwenden; neue Normalisierung kennzeichnet Datenalter, Quelle und ungültige Kurse.
2. **KI-Analyse:** Adapter-Schnittstelle für lokale Ollama-Modelle und externe Modelle. Mehrere Analysen werden getrennt angezeigt und als Konsens zusammengefasst; Ausfälle einzelner Anbieter stoppen nicht die anderen.
3. **Markt-Wache:** zusätzliche regelbasierte Schwellen für Kurs und Tagesveränderung; veraltete Kurse lösen keine Alarme aus.
4. **Paper-Trading:** eigenständiges virtuelles Depot mit Kauf/Verkauf, Gebühren, Durchschnittseinstand, realisiertem/unrealisiertem Ergebnis und Export-Snapshot.
5. **Strategie-Labor:** SMA-Crossover-Backtest mit Rendite, maximalem Drawdown, Transaktionszahl und klarer Warnung vor Rückschaufehlern.
6. **Risikomanager:** Positionslimit, Gesamt-Exposure, Tagesverlustgrenze, Guthabenprüfung und maximale Positionsanzahl.
7. **KI-Trader:** liefert nur erklärbare Analysen/Entwürfe. Automatische Orderausführung ist nicht Bestandteil.
8. **Revolut X:** vorhandene Konten-/Order-Schnittstellen bleiben getrennt. Dieser Beitrag fügt keine Live-Orderfreigabe hinzu und schaltet keine Sperre um.

## Sicherheitsgrenzen
- Keine API-Schlüssel, privaten Schlüssel oder Kontodaten im Repository.
- Kein autonomer Echtgeldhandel. Kein verstecktes Umgehen der bestehenden Live-Sperre.
- Jede echte Order benötigt später eine separate Sicherheitsprüfung, explizite Benutzerbestätigung und serverseitige Risikoprüfung.
- KI-Konsens ist kein Kauf-/Verkaufssignal.
- Nur Kursdaten mit Quelle und Zeitstempel anzeigen; veraltete Daten sichtbar kennzeichnen.

## Dateien
- `trading-suite.js`: reine, provider-neutrale Logik ohne Netzwerkzugriff.
- `trading-suite.test.js`: automatisierte Tests der Kernfunktionen.
- `INTEGRATION.md`: Einbauplan für den bestehenden Traden-Bereich.

## Testen
Im Ordner `friday-original/server`:
```bash
node --test src/trading-suite.test.js
npm test
```
