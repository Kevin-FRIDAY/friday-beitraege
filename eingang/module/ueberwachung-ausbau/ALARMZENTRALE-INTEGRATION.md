# Integration: Gebiets-Wache und Alarmzentrale

## Enthaltene Kernlogik

- `watch-engine.js`: validiert benannte Gebiete, wertet Ereignisse räumlich aus, filtert optionale Kategorien, unterdrückt bereits bekannte IDs und erstellt Alarmobjekte nur nach explizitem Benachrichtigungs-Opt-in.
- `createWatchStore(adapter)`: speichert Watchlisten über einen injizierten Adapter. In der Friday-App einen lokalen, versionierten Speicheradapter verwenden; keine Cloud-Synchronisierung ohne gesonderte Zustimmung.
- `watch-engine.test.js`: prüft Treffer, Filter, Deduplizierung, Opt-in und Speicherung.

## Ablauf in Friday

1. Nutzer zeichnet auf der bestehenden Geo-Karte ein Polygon oder MultiPolygon und vergibt Namen.
2. Friday validiert die Geometrie und speichert das Gebiet lokal.
3. Der vorhandene Datenquellen-Orchestrator ruft nur ausdrücklich aktivierte öffentliche Adapter ab.
4. Adapter normalisieren Datensätze in das vereinbarte Ereignisschema und liefern Abrufzeit, Quellzeit, Quelle, Lizenz/Attribution und Status.
5. Friday ruft `evaluateWatch(watch, events, knownIds)` auf.
6. Neue Treffer werden in der Ereignis-Timeline abgelegt. Bei aktiviertem Opt-in erstellt `buildWatchAlerts` deduplizierte Alarmobjekte.
7. Nutzer kann einzelne Gebiete pausieren, Alarme deaktivieren, Verlauf löschen oder Daten exportieren.

## Alarmzentrale – UI-Anforderungen

- Status pro Gebiet: aktiv / pausiert / Quelle gestört / zuletzt geprüft.
- Timeline mit neu, geändert und nicht mehr im Feed enthalten; „nicht mehr im Feed“ nicht als bestätigtes Verschwinden darstellen.
- Alarm zeigt Titel, Kategorie, Quelle, Quellzeit, Abrufzeit und Link zur Originalquelle.
- Filter nach Gebiet, Quelle, Kategorie und Zeitraum.
- Aktionen: als gelesen markieren, Gebiet pausieren, Benachrichtigungen ausschalten, Export.
- Mobilansicht: Kartenansicht und Alarm-Liste getrennt umschaltbar; keine überfüllte Startseite.

## Polling und Zuverlässigkeit

Polling wird durch den bestehenden Friday-Orchestrator gesteuert, nicht durch dieses Modul. Intervall pro Anbieter gemäß dessen Nutzungsbedingungen; Backoff bei Fehlern/429, Timeout, Cache und Abbruch bei Offline-Status. Kein aggressives Dauer-Polling. Jede Ausführung protokolliert Start, Ende, Ergebnisanzahl und Fehler.

## Datenschutz

Nur vom Nutzer selbst definierte Gebiete und rechtmäßig verfügbare, öffentliche Ereignisdaten. Keine Personenüberwachung, keine Identifizierung, keine fremden Kameras oder privaten Konten. Benachrichtigungen bleiben aus, bis der Nutzer sie ausdrücklich einschaltet.
