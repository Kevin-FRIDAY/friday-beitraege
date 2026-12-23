# Friday MAX – Performance und Stabilität

## Messbare Ziele statt Marketingwerte
Konkrete Zielwerte müssen auf tatsächlicher Mac-/Server-/iPhone-Hardware gemessen werden. Die folgenden Werte sind Startziele für die Abnahme, keine bereits erreichten Benchmarks.

| Messgröße | Startziel |
|---|---:|
| UI-Reaktion auf Eingabe | p95 unter 150 ms |
| lokale API im Normalbetrieb | p95 unter 300 ms |
| erster Streaming-Text bei lokalem Kurzauftrag | p95 unter 2,5 s |
| ungefangene UI-Fehler im 30-Minuten-Test | 0 |
| doppelte Ausführung idempotenter Jobs | 0 |
| offene Timer/Listener nach Navigation | 0 |
| Blockierung des Hauptprozesses durch optionalen Adapter | 0 |

## 1. Frontend
- Große Module bei Bedarf laden.
- Kartenmarker bündeln und Animationen auf sichtbare Bereiche begrenzen.
- Häufig aktualisierte Daten von statischen Metadaten trennen.
- Rendering im Hintergrund drosseln.
- Event-Listener, Observer und Timer beim Schließen eines Moduls aufräumen.
- Lade-, Leer-, Fehler- und Offlinezustände darstellen.
- Keine parallelen Polling-Schleifen, wenn ein gemeinsamer Datenstrom genügt.

## 2. Backend
- Timeouts für jeden externen Adapter.
- Abbruchsignal bis zum Provider durchreichen.
- Begrenzte Retries mit Backoff und Jitter.
- Circuit Breaker für wiederholt fehlerhafte Quellen.
- Rate-Limits und Queue-Limits gegen Überlast.
- I/O parallelisieren, CPU-intensive Aufgaben begrenzen.
- Große Ergebnisse paginieren/streamen und Speicher messen.

## 3. KI- und Agentenleistung
- Modell nach Aufgabe auswählen.
- Kontext verdichten und nur relevante Projektteile laden.
- Nicht-sensitive Resultate cachen.
- Tool-Aufrufe strukturiert validieren.
- Agenten parallel nur bei unabhängigen Aufgaben einsetzen.
- Maximale Agentenzahl, Tokenbudget, Laufzeit und Tool-Aufrufe pro Mission.
- Ergebnisse vor Ausgabe prüfen.

## 4. Daten und Karten
- Cache-TTL pro Quelle definieren und anzeigen.
- Zeitstempel und Quelle mit jedem Datenpunkt führen.
- Deduplizierung und räumliche Aggregation.
- Aktualisierung nur bei sichtbarer/benötigter Ebene.
- Bei Datenlücken keine erfundenen Punkte zeichnen.
- Historische Daten klar von Live-Daten trennen.

## 5. Datenbank und Dateien
- Indizes für häufige Suchfelder.
- Große Dateien nicht vollständig in den Arbeitsspeicher laden.
- Uploads/Exports begrenzen und Dateityp/Größe prüfen.
- Backups und Restore regelmäßig testen.
- Schreiboperationen atomar und nachvollziehbar gestalten.

## 6. Beobachtbarkeit
Strukturierte Logs mit Korrelations-ID, Latenz, Fehlerrate, Queue-Länge, RAM/CPU, Providerstatus und Kosten pro Mission. Keine Secrets oder unnötigen persönlichen Inhalte in Logs.

## 7. Testmethoden
- Microbenchmarks für Hotspots.
- Lasttests mit realistischen Auftragsmustern.
- Soak-Test mindestens 30 Minuten, für Release möglichst 2 Stunden.
- Offline-/Timeout-/Providerfehler-Simulation.
- iPhone- und Mac-UI-Test.
- Vorher-/Nachher-Vergleich auf identischer Hardware und Datenbasis.

## Freigaberegel
Keine Performanceverbesserung behaupten ohne Vorher-/Nachher-Messung, Hardwareangabe, Testdaten und reproduzierbares Verfahren. Geschwindigkeit darf Genauigkeit, Sicherheit und Quellenqualität nicht verschlechtern.
