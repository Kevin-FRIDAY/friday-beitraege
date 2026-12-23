# Friday MAX – Sicherheit und Berechtigungen

## Grundsatz
Friday arbeitet nach minimal notwendigen Rechten. Fähigkeiten erhalten keine pauschalen Administratorrechte. Der Nutzer bleibt Entscheider bei Aktionen mit Außenwirkung oder Risiko.

## Berechtigungsstufen
- Lesen: Daten abrufen, Dateien lesen, Status prüfen.
- Entwurf: Inhalte, Pläne, Nachrichten und Orders vorbereiten.
- Schreiben: Dateien/Projekte ändern; Ziel und Diff vorab zeigen.
- Extern handeln: Nachrichten versenden, veröffentlichen oder Termine verbindlich ändern.
- Kritisch: Echtgeldorders, irreversible Löschungen und Systemänderungen.

Jede Fähigkeit deklariert ihre benötigten Rechte. Rechte werden pro Verbindung und Aktion geprüft.

## Bestätigungspflicht
- Echtgeldorder: jedes Mal mit vollständiger Ordervorschau und expliziter Bestätigung.
- Datei löschen/überschreiben: Ziel, Umfang und Wiederherstellungsmöglichkeit anzeigen.
- Externe Nachricht/Veröffentlichung: Empfänger/Ziel und vollständigen Inhalt anzeigen.
- System-/Sicherheitsänderung: konkrete Änderung, Risiko und Rückfallweg anzeigen.
- Keine stillschweigende Erweiterung einer früheren Freigabe.

## Geheimnisse
- API-Schlüssel, Tokens und private Schlüssel nicht in Git, Logs, UI oder Agentenprompts.
- Serverseitige Secret-Verwaltung oder OS-Keychain verwenden.
- Konfigurationsdateien mit restriktiven Dateirechten.
- Rotation, Widerruf und Ablauf von Tokens unterstützen.
- Secrets in Fehlermeldungen und Test-Fixtures maskieren.

## Daten- und Modellschutz
- Datenklassifizierung: öffentlich, intern, vertraulich und besonders sensibel.
- Externe Modelle nur für freigegebene Datenklassen.
- Nutzerkontext nur aufgabenbezogen abrufen.
- Quellen, Zugriffe und Weitergaben protokollieren.
- Export, Korrektur und Löschung ermöglichen.

## Netzwerk und Integrationen
- TLS und Zertifikatsprüfung.
- Allowlist für externe Ziele, wo möglich.
- SSRF-Schutz, Redirect-Prüfung und Größenlimits.
- Provider-Timeouts, Rate-Limits und Circuit Breaker.
- Keine privaten Kameras, Accounts oder geschützten Systeme ohne Berechtigung.

## Trading-Schutz
- Read-only-Datenzugriff getrennt von Orderrechten.
- Kontostand und Positionen ausschließlich aus verbundenem Echtgeldkonto.
- Vor Orderausführung Konto, Instrument, Menge, Ordertyp, Limit, Gebühren und Risiko anzeigen.
- Maximalbetrag/Positionsgröße und Tagesverlustgrenze konfigurierbar.
- Kill-Switch und Brokerstatus prüfen.
- Doppelte Orders durch Idempotenzschlüssel verhindern.
- Keine garantierten Gewinne und kein automatisches Umgehen von Brokerregeln.

## Werkstatt-Schutz
- Berechnungen mit Einheiten, Eingaben, Annahmen und Modellversion.
- Konstruktionen als Konzept/Simulation markieren.
- Sicherheitskritische Konstruktionen benötigen externe fachliche Prüfung.
- Keine Bau-/Fertigungsfreigabe allein durch generative Ausgabe.

## Agenten-Schutz
- Sandboxed Tools und eng begrenzte Tool-Allowlist.
- Keine Fähigkeit darf eigene Rechte hochstufen.
- Maximaldauer, Aufrufzahl und Kostenbudget pro Mission.
- Menschliche Freigabe an definierten Gateways.
- Auditierbare Agenten- und Tool-Identität.

## Release-Sicherheitsgate
Secret Scan, Dependency-/License-Scan, Authentifizierungs- und Berechtigungstests, Injection-/Pfad-/Uploadtests, Audit-Log-Test, Restore-/Rollback-Test und unabhängige Prüfung kritischer Aktionspfade.
