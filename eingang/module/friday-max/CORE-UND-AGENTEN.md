# Friday MAX – Core und Agenten

## Zielarchitektur
Der gemeinsame Friday Core ist die einzige Steuerzentrale. Fachmodule bleiben für ihre Domäne verantwortlich; der Core koordiniert, protokolliert und prüft.

## A. Auftragskern
1. Eingabe normalisieren und Gesprächskontext laden.
2. Absicht, Ziel, Einschränkungen und Risikostufe bestimmen.
3. Fehlende Pflichtangaben erkennen.
4. Plan und passende Fähigkeiten bestimmen.
5. Rechte, Datenquellen und Abhängigkeiten prüfen.
6. Bei riskanten Aktionen Freigabe einholen.
7. Auftrag ausführen, Status streamen und Ergebnisse prüfen.
8. Ergebnis, Quellen, Änderungen und offene Punkte protokollieren.

Auftragsstatus: angenommen, plant, wartet auf Freigabe, läuft, teilweise, erfolgreich, fehlgeschlagen oder abgebrochen.

## B. Capability Registry
Jeder Adapter meldet ID, Version, Fähigkeiten, Ein-/Ausgabe-Schema, Verfügbarkeit, Healthcheck, Berechtigungen, Datenklassifizierung, Timeout, Retry, Idempotenz, Abbruch, Kosten und Kompatibilität.

Der Router wählt nur verfügbare, kompatible und autorisierte Fähigkeiten. Fällt ein Adapter aus, wird eine passende Alternative gewählt oder der Auftrag sauber als blockiert gemeldet.

## C. Modell-Router
- Lokale Modelle (z. B. Ollama) zuerst, sofern Qualität, Kontextlänge und Geschwindigkeit genügen.
- Externe Anbieter nur bei aktiver Verbindung, erlaubter Datenklasse und passender Aufgabe.
- Sensible Inhalte nicht ohne Freigabe extern verarbeiten.
- Aufgabenklassen: schnell/leicht, Recherche, Code, Planung, Vision und strukturierte Analyse.
- Fallback mit maximaler Versuchszahl und sichtbarem Anbieterwechsel.
- Keine Endlosschleifen zwischen Modellen.

## D. Agentenleitung und Mission Control
Rollen: Recherche, Planung, Code, Test, Datenanalyse, CAD, Sicherheit, Review, Dokumentation und Release.

Jeder Agent erhält enges Ziel, Kontextpaket, erlaubte Tools und Ressourcenbudget. Agenten dürfen keine Rechte erweitern. Parallelität nur für unabhängige Aufgaben; Datei-Konflikte werden serialisiert. Ergebnisse werden an vorher definierten Kriterien gemessen. Ein Supervisor beendet redundante, festgefahrene oder kostenüberschreitende Jobs.

## E. Projektgedächtnis
Projekt-ID, Ziel, Status, Entscheidungen, Quellen, Artefakte, Versionen und offene Punkte. Dauerhaftes Projektwissen von flüchtigem Auftragskontext trennen. Herkunft und Zeitpunkt speichern. Korrektur, Löschung und Export unterstützen.

## F. Ereignis- und Aktionsbus
- Stabile, versionierte Eventnamen und Payload-Schemata.
- Handler müssen wiederholte Events sicher abfangen.
- Handler registrieren/entfernen und Timer aufräumen.
- Fehler in einem Modul dürfen andere Module nicht blockieren.
- Vertragstests für bestehende Events.

## G. Audit und Ergebnisprüfung
Jeder Auftrag speichert Auftrag/Plan, verwendete Fähigkeiten und Modelle, Quellen/Zeitstempel, Aktionen/Freigaben, Tests, Ergebnis und Fehler.

Ein erfolgreich zurückgekehrtes Tool-Ergebnis gilt nicht automatisch als fachlich korrekt. Kritische Resultate brauchen Schema-, Plausibilitäts- und ggf. unabhängige Prüfungen.

## Nicht-Ziele
Keine autonome Selbständerung des Produktionscodes, keine grenzenlosen Agenten, keine Rechteausweitung und keine unbestätigten Echtgeld-, Veröffentlichungs- oder Löschaktionen.
