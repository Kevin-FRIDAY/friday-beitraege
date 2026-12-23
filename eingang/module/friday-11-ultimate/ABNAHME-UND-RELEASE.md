# Friday – Abnahme, Release und Rollback

## 1. Zielumgebung
Der Server verlangt laut `server/package.json` Node.js >=20. Die Abnahme muss zusätzlich auf dem tatsächlichen Mac und iPhone des Nutzers erfolgen. CI unter Linux deckt native Mac-/iPhone-Funktionen nicht ab.

## 2. Reproduzierbare Serverprüfungen
Im Originalprojekt-Checkout ausführen:

```bash
cd server
npm ci
npm run test:mark13
npm run test:news
npm run test:trading
npm test
```

Danach Syntax-/Startprüfung gemäß vorhandenem Projektworkflow. Bei einem Fehler: Release stoppen, Fehler dokumentieren und keine Freigabe erteilen.

## 3. Native CAD / Mac-Agent
- Native CAD-Tests aus dem vorhandenen `mac-agent/native-cad/`-Projekt gemäß dessen tatsächlichen Skripten ausführen.
- Worker-Host, Worker-Service, Mesh-Konverter und Integration separat prüfen.
- Tests auf Ziel-Mac wiederholen; Linux-CI ist kein Ersatz für macOS-/Apple-Silicon-Nachweis.
- Import/Export mit repräsentativen Dateien testen; beschädigte/zu große Dateien und Abbruchfälle einschließen.

## 4. Funktionale End-to-End-Abnahme

### Lagezentrum
- Ortsname, Adresse und Koordinaten führen zum selben Fokusobjekt.
- Dokumentensuche erhält Ort und Dokumentkontext.
- Quelle, Veröffentlichungszeit und Abrufzeit werden angezeigt.
- Historische und aktuelle Medien sind getrennt.
- Ausfall einer Datenquelle wird sichtbar, keine Fake-Live-Anzeige.

### Werkstatt
- Maßeinheiten bleiben beim Wechsel zwischen UI, Backend und CAD gleich.
- Projekt- und Revisions-ID bleiben erhalten.
- Export/Import-Rundlauf erfolgreich.
- Ungültige Geometrie, fehlende Parameter und Solver-Ausfall werden erkannt.
- Ergebnisstatus bleibt korrekt „Konzept“, „vorläufig geprüft“ oder „fachlich validiert“.

### Trading
- Echtkontoquelle und Aktualitätszeit sind sichtbar.
- Veraltete oder fehlende Daten blockieren Orders.
- Risikolimits blockieren Grenzverletzungen.
- Ordervorschau zeigt alle Parameter.
- Ohne ausdrückliche Bestätigung keine Order.
- Timeout/unklarer Brokerstatus führt nicht zu automatischer Doppelorder.
- Testdaten können nicht als Echtgeld angezeigt werden.

### Agenten / Mission Control
- Abhängigkeiten, Abbruch und Wiederaufnahme testen.
- Zeit-/Kostenlimit testen.
- Fehlerhafte, leere und manipulierte Agentenantworten werden verworfen.
- Teilresultate werden als Teilresultate markiert.
- Jeder Schritt besitzt nachvollziehbare Quelle und Status.

### Mac / iPhone / Beamer / Kamera
- Login, Dashboard, Sprach-/Textauftrag, responsives Layout und Sitzung prüfen.
- Rechteverweigerung und Widerruf testen.
- Beamerverbindung und Projektionsfläche auf echter Hardware prüfen.
- Kameras nur mit autorisierten Quellen prüfen.
- Energiesparmodus, Netzwerkverlust und Wiederverbindung testen.

## 5. CI und Status
- CI muss auf dem tatsächlichen PR-Head laufen, nicht nur auf einem älteren Commit.
- Alle erforderlichen Jobs müssen grün sein.
- Fehlende oder übersprungene Tests bleiben offen.
- Ein grüner Linux-Job ist kein Nachweis für Mac, iPhone, Brokerkonto, Kamera oder Beamer.

## 6. Release-Gates
Ein Release ist nur zulässig, wenn:
1. alle relevanten Tests bestanden sind;
2. keine offenen kritischen oder hohen Sicherheitsbefunde bestehen;
3. keine Secrets in Diff oder Artefakten liegen;
4. Update und Rollback erfolgreich getestet sind;
5. Mac-/iPhone-Abnahme protokolliert ist;
6. der Projektinhaber die Freigabe erteilt.

## 7. Backup und Rollback
- Vor jedem Update ein vollständiges Backup von Konfiguration und Nutzerdaten anlegen.
- Keine Nutzerdatenbank durch Schemaänderung ohne Migration und Rückwärtsplan verändern.
- Bei fehlgeschlagener Abnahme auf die letzte bekannte stabile Version zurückrollen.
- Nach Rollback Serverstart, Login, Datenintegrität und Statusroute prüfen.
- Release-Notiz dokumentiert Commit, Version, Änderungen, Testergebnisse und bekannte Einschränkungen.

## 8. Ehrlicher Abschlussstatus
Dieses Beitrags-Paket ist vollständig als Analyse-, Architektur-, Sicherheits- und Abnahmepaket. Es ist kein ausführbares Friday-Update. Der Status der produktiven Umsetzung bleibt offen, bis konkrete Codeänderungen im Originalprojekt auf Zielhardware getestet und freigegeben wurden.
