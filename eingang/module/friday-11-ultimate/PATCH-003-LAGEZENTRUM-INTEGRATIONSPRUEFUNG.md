# PATCH-003 – Lagezentrum-Integrationsprüfung

## Prüfgrundlage
- Original-Repository: `Kevin-FRIDAY/F.R.Ai.D.A.Y`
- Branch: `main`
- Geprüfter Quellstand: `80d9e6ac6a10bdd1daa8af87164e3e723b012b42` (der zuvor dokumentierte Prüfstand)
- Geprüfte Bereiche: `server/src/index.js`, `lagezentrum.js`, `satelliten.js`, `flugzeuge.js`, `ships.js`, `livecams.js`, `wayback.js`, `dossier.js`, `globus-fokus.js` sowie die zugehörigen Dashboard-Module.

## Ergebnis: Vieles ist bereits vorhanden – nicht neu daneben bauen
Die vorhandene Friday-Codebasis enthält bereits einen zentralen Globus und eigenständige Datenmodule. Die Module sind in `server/src/index.js` importiert und ihre Routen werden gemeinsam registriert:

| Bereich | Bestehendes Modul / Schnittstelle | Einordnung |
|---|---|---|
| Globus / Weltlage | `dashboard/lagezentrum.js`, `server/src/lagezentrum.js` | Zentrale Weltansicht, Länder, Nachrichten, Ereignisse |
| Flugzeuge | `flugzeuge.js`, `/api/flugzeuge`, `/api/flugzeuge/nah` | Umfangreichere ADS-B-Schicht mit OpenSky/adsb.lol, Notfällen und Steckbriefen |
| Schiffe | `ships.js`, `/api/schiffe` | AIS-Empfang; Schlüssel erforderlich, Empfang auf hoher See lückenhaft |
| Satelliten | `satelliten.js`, `/api/satelliten` | Öffentlicher CelesTrak-Katalog; geheime/nicht veröffentlichte Objekte sind nicht enthalten |
| Öffentliche Kameras | `livecams.js`, `/api/livecams` | Öffentliche Verkehrs-/Umweltkameras; signierter Stream-Proxy mit SSRF-Schutz |
| Orts-Dossier | `dossier.js`, `/api/dossier/*` | Orts-/Objektdaten, Quellen, Qualität und Export |
| Historische Bildstände | `wayback.js`, `/api/wayback` | Esri-Aufnahmedaten und Bildvergleich; Satellitenbilder sind nicht live |
| Akten / Dokumente | `amtsdokumente.js`, `globus-fokus.js` | Öffentliche Dokumente können mit Ortsfokus und Akten-Folgefragen verbunden werden |

Das Dashboard besitzt bereits die Module `dashboard/flugzeuge.js`, `satelliten.js`, `schiffe.js`, `livecams.js` und `globus-fokus.js`. Die Fokussteuerung blendet gezielt Ebenen ein, statt einen zweiten Globus aufzubauen.

## Konkreter Integrationsbefund: zwei Flugzeug-Datenwege
Neben der aktuellen Flugzeug-Schnittstelle existiert in `server/src/lagezentrum.js` noch `getPlanes(lat, lon, distNm)`. Diese ältere Funktion lädt selbstständig ADS-B-Daten und gibt ein anderes, kleineres Datenformat zurück. In `server/src/index.js` hängt sie am Legacy-Endpunkt `/api/lage-flug`.

Parallel dazu stellt `server/src/flugzeuge.js` die umfassendere Schicht bereit:
- `/api/flugzeuge` für den weltweiten Bestand,
- `/api/flugzeuge/nah` für lokale ADS-B-Daten,
- `/api/flugzeuge/notfaelle` und `/api/flugzeuge/ueber-mir`,
- Steckbriefe und Live-Suche.

Das geprüfte aktuelle Dashboard-Modul `dashboard/flugzeuge.js` verwendet `/api/flugzeuge` und `/api/flugzeuge/nah`; in diesem Modul ist kein Aufruf von `/api/lage-flug` vorhanden.

### Entscheidung
Noch **nicht löschen oder blind umleiten**: Der Legacy-Endpunkt könnte von älteren Clients oder externen Integrationen genutzt werden. Vor einer Änderung ist eine vollständige Verbraucherprüfung erforderlich. Danach sollte entweder
1. der alte Endpunkt als dokumentierte Kompatibilitätsschnittstelle bestehen bleiben, oder
2. er kontrolliert auf die aktuelle Flugzeugquelle abgebildet und anschließend mit Vertragstests abgesichert werden.

Eine direkte Umstellung ohne Prüfung könnte bestehende Verbraucher brechen. Deshalb enthält dieser Beitrag bewusst noch keinen riskanten Lösch-/Umbau-Patch.

## Weitere geprüfte Grenzen und Abnahmepunkte
1. **Schiffe:** Ohne `AISSTREAM_API_KEY` ist der Live-Empfang nicht aktiv. AIS deckt nicht alle Schiffe ab.
2. **Satelliten:** Nur öffentlich gelistete Bahndaten; Daten werden zwischengespeichert und sind kein Echtzeitbildsensor.
3. **Kameras:** Nur öffentliche Behörden-/Umweltstreams. Private Kameras und nicht autorisierte Quellen bleiben ausgeschlossen.
4. **Wayback:** Bildstände besitzen Aufnahmedaten, sind aber keine Live-Satellitenbilder.
5. **Dokumente:** Ortsfokus, Dokumentenkatalog und Folgefragen müssen gemeinsam getestet werden; der vorhandene Globus-Fokus-Patch #002 adressiert einen konkreten Lade-Rennfall.
6. **Dashboard:** Die Module sind separat vorhanden; das ist kein Nachweis, dass jede Ebene auf jedem Mac/iPhone und bei jeder Datenquelle stabil läuft.

## Nächste technische Schritte
- Verbraucherprüfung für `/api/lage-flug` über alle Dashboard-, Shortcut- und externen Clients.
- Vertragstests für die Antwortformate von `/api/flugzeuge`, `/api/flugzeuge/nah` und dem Legacy-Endpunkt.
- Ein Ende-zu-Ende-Test: Sprachbefehl → Globus öffnet → genau eine gewünschte Ebene aktiv → Objekt-Steckbrief → Folgefrage.
- Anschließend erst gezielte Codeänderungen. Keine parallelen Ersatzmodule und kein zweiter Globus.

## Test- und Statushinweis
Dies ist eine statische Quellcodeprüfung auf GitHub. In dieser Prüfung wurden keine Originaltests auf einem Mac ausgeführt und keine Live-API-Erreichbarkeit bestätigt. Die Vorprüfungs-CI des Beitrags-PR prüft Dateipfade, Beitragsdatei, Dateigrößen und Geheimnisse; sie führt die Friday-Produktionsmodule nicht aus.
