# FRIDAY Überwachung – automatische Flughafen-Analyse

## Sprachbefehl
Beispiele:
- „Friday, zeig mir den Flughafen BER.“
- „Friday, analysiere den Flughafen München.“
- „Friday, vergleiche die verfügbaren Satellitenbilder vom Flughafen Zürich.“

`parseAirportRequest(text)` erkennt Flughafen-/Airport-Anfragen und extrahiert den Suchbegriff bzw. IATA-/ICAO-Code. Der bestehende FRIDAY-Orchestrator soll diese Anfrage vor der allgemeinen Ortssuche erkennen und `buildAirportDossier(query, providers)` starten.

## Automatisch aufgebautes Dossier

1. **Stammdaten:** offizieller Name, IATA-/ICAO-Kennung, Stadt/Land, Betreiber, Höhe und Koordinaten, soweit öffentlich verfügbar.
2. **Start- und Landebahnen:** Bezeichnung, Länge, Breite, Oberfläche, veröffentlichte Ausrichtung und Beleuchtungsangabe. Fehlende Werte bleiben ausdrücklich unbekannt.
3. **Karte und Lage:** Flughafenposition, öffentlich kartierte Infrastruktur und Orientierung im Stadt-/Straßennetz über die bestehende FRIDAY-Karte.
4. **Bilder:** verfügbare Satelliten-, Luft- und Referenzbilder mit Aufnahmezeit, Quelle, Lizenz, Auflösung und ggf. Wolkenabdeckung.
5. **Bildvergleich:** zeitlich sortierte Ansichten gleicher Bildtypen; Vorher/Nachher nebeneinander bzw. als Wischvergleich in der vorhandenen Bildvergleichsfläche.
6. **Öffentliche Einrichtungen:** nur allgemein veröffentlichte Informationen wie Terminals, öffentliche Verkehrsanbindung, Besucher-/Passagierinformationen und Betreiber-Webseite.
7. **Quellenbericht:** Abrufzeit, Datenzeit, Attribution, Datenlücken, Fehler und Aktualitätswarnungen.

## Provider-Vertrag

Der vorhandene Daten-Orchestrator injiziert Provider:
- `searchAirport(query, { signal })` liefert normalisierte oder provider-spezifische Flughafen-Stammdaten und Bahndaten.
- Optional `getAirportImagery(airport, { signal })` liefert lizenzierte Bildmetadaten und Bild-URLs.
- Provider werden durch die App gemäß Nutzungsbedingungen, Cache- und Rate-Limits aufgerufen. API-Schlüssel bleiben serverseitig/lokal.

Der Kern startet selbst keine Netzwerkverbindungen und erfindet keine fehlenden Informationen. Für echte Daten müssen mindestens ein Flughafen-Stammdaten-Provider und ein Bildprovider im Friday-Host registriert sein.

## Oberfläche

Der Dossier-Renderer soll automatisch folgende Bereiche öffnen:
- Kopfbereich mit Name, Kennungen, Standort und Datenstatus.
- Karte mit Marker und öffentlich verfügbaren Kartenebenen.
- Runway-Tabelle mit metrischen Abmessungen und Quellen.
- Bildergalerie mit Zeitstempel/Lizenz und Vergleichsansicht.
- Öffentliche Einrichtungen und Anreiseinformationen.
- Quellen-/Datenqualitätspanel mit „nicht verfügbar“ statt erfundenen Daten.

## Grenzen

- Satellitenbilder sind nicht live; Bilddatum, Auflösung, Wolken und Verzögerung immer anzeigen.
- Keine Umgehung von Zugangsbeschränkungen, keine privaten Feeds oder fremden Kameras.
- Keine Analyse von Sicherheitslücken, Zugangspunkten, Schutzmaßnahmen oder operativen Schwachstellen.
- Keine Identifizierung oder Verfolgung von Personen.
- Nur Daten verwenden, die rechtmäßig öffentlich zugänglich und gemäß Lizenzbedingungen nutzbar sind.
- Dieses Paket stellt Parser, Dossierlogik und Provider-Vertrag bereit. Die Anbindung der tatsächlichen Datenanbieter und die Darstellung im bestehenden Friday-Dashboard erfolgen über den Host-Orchestrator.
