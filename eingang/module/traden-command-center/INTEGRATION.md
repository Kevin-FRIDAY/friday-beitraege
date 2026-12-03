# Integration: FRIDAY Traden Command Center

## Bereits verdrahtet
- dashboard/index.html: fünf neue Tabs (Paper-Depot, Strategie-Labor, Risiko, Markt-Wache, KI-Analyse) im bestehenden Traden-Fenster.
- dashboard/trading-suite-ui.js und dashboard/markt.css: Bedienoberfläche und mobile Darstellung.
- server/src/index.js: registriert die geschützte Trading-Suite-API hinter der bestehenden Anmeldung.
- server/src/trading-suite-api.js: Paper-Depot-Speicherung in server/data/trading-suite.json, Regeln/Alarme, Backtest, Risiko-Prüfung und Ollama-Endpunkte.
- server/src/trading-suite.js: reine Kernlogik; trading-suite.test.js enthält Unit-Tests.
- Bestehende Markt- und Revolut-X-Dateien bleiben unverändert.

## Bedienfunktionen
1. Paper-Depot: virtuelle Käufe/Verkäufe, Gebühren, Durchschnittseinstand, realisiertes Ergebnis und serverseitig gespeicherter Verlauf. Standardstart: 10.000 EUR. Kauforders werden vor dem Buchen gegen die virtuellen Limits geprüft.
2. Strategie-Labor: SMA-Crossover-Backtest mit Schlusskursen, die der Benutzer einfügt. Rendite, Tradezahl und maximaler Drawdown werden angezeigt.
3. Risikomanager: prüft einen geplanten Einsatz gegen den Depotstand und gespeicherte Limits. Der Tagesverlust wird in dieser ersten UI manuell eingetragen und noch nicht automatisch aus echten Broker- oder Tagesdaten berechnet.
4. Markt-Wache: Regeln werden gespeichert und können über den manuellen Kurscheck ausgelöst werden. Automatisches Abrufen/Pollen von Kursen, Cooldown und Push-Benachrichtigungen sind noch nicht angeschlossen.
5. KI-Analyse: lädt installierte Ollama-Modelle und vergleicht bis zu vier ausgewählte Modelle mit den vom Benutzer eingefügten Schlusskursen. Ollama muss vom Friday-Server erreichbar sein.

## Ollama konfigurieren
In der lokalen server/.env (niemals committen) eintragen:

    FRIDAY_OLLAMA_URL=http://127.0.0.1:11434

Der Standard ist localhost auf dem Server, auf dem Friday läuft. Wenn Ollama auf einem anderen Gerät (z. B. dem Mac) läuft, muss hier dessen intern erreichbare und abgesicherte URL eingetragen werden. Ollama nicht ungeschützt ins öffentliche Internet stellen. Danach Friday neu starten. Die Modellnamen werden live über /api/tags geladen.

## Bestehende Systeme
- marktplus.js liefert weiterhin den bisherigen Marktkatalog, Chartdaten, technische Analysen und die vorhandene Markt-Wache.
- revolut-x.js und revolut-x-bot.js bleiben getrennt. Dieser Beitrag aktiviert oder verändert keine Echtgeld-Orderfreigabe.
- Das neue Paper-Depot ist strikt virtuell und hat eine eigene Datei.

## Tests und Abnahme
    cd friday-original/server
    npm run test:trading
    npm test

GitHub-Vorprüfung (Dateipfade, Beitrag, Geheimnisse, Binärdateien) war erfolgreich. Sie führt keine Node-Unit-Tests aus. Der vollständige Node-Testlauf sowie ein Lauf in der echten Friday-Installation stehen noch aus.

## Bewusste Grenzen / nächste Integrationsstufe
- Die Markt-Wache im neuen Tab wertet manuell eingegebene Kurse aus; automatische Kursversorgung und Push sind noch offen. Für laufende Kursdaten kann der bestehende marktplus-Dienst nach Freigabe genutzt werden.
- Backtests verwenden manuell eingefügte Schlusskurse; automatischer Datenimport und Benchmark-Vergleich sind noch offen.
- KI-Ergebnisse sind Modellantworten, kein Handelssignal. Providerfehler werden einzeln isoliert.
- Kein autonomer Echtgeldhandel; keine Verbindung des neuen Paper-Depots zu Revolut X.