# Beitrag: FRIDAY Zentrale

## Was
Ein Zielbild und ein klickbarer, offlinefähiger UI-Prototyp für vier Hauptbereiche:
1. Lagezentrum – Welt-/Ortslage, Überwachung, Recherche, Dokumente, historische Vergleiche, öffentliche Daten und autorisierte Kameras.
2. Werkstatt – eine universelle Projekt- und Bauumgebung für digitale und physische Produkte.
3. Trading & Markt – ein Marktbereich für Daten, Analyse, Depot, Ausführung, Risiko und Historie.
4. Einstellungen – Verbindungen, Datenquellen, KI-Modelle, API-Konfiguration, Geräte, Berechtigungen und Darstellung.

## Warum
Die Friday-Kopie enthält bereits viele einzelne Module. Die neue Struktur soll diese Fähigkeiten auffindbar machen und über gemeinsame Arbeitsabläufe verbinden, statt parallele Produkte zu schaffen.

## Umfang
- Architektur- und Migrationskonzept.
- Funktionsmatrix und Zuordnung vorhandener Module.
- Klickbarer HTML-Prototyp ohne externe Bibliotheken und ohne Netzwerkzugriff.
- Integrationsverträge und stufenweiser Migrationsplan.

**Wichtig:** Der Prototyp ist eine Bedien- und Navigationsvorschau. Er zeigt keine echten Live-Flugzeuge, Schiffe, Satelliten, Kameras, Kurse oder historischen Bilddaten. Dafür müssen echte Datenadapter verbunden sein. Es werden keine Live-Daten simuliert oder als echt ausgegeben.

## Sicherheit
- Kameras nur für eigene Geräte oder ausdrücklich autorisierte Quellen.
- Keine heimliche Überwachung fremder Personen, kein Zugriff auf fremde Kameras/Konten und keine Identifizierung fremder Personen in Aufnahmen.
- Jede Datenebene zeigt Quelle, Abrufzeit, Lizenz/Verwendung und Aktualitätsstatus.
- Trading-Ausführung bleibt getrennt von Analyse; echte Orders benötigen bestätigte Kontoverbindung, explizite Freigabe und serverseitige Risiko-/Betragsprüfung.
- Technische Konstruktionen bleiben bis zu validierten Fachsolver-, Normen- und unabhängigen Prüfketten als Konzept gekennzeichnet.

## Tests
HTML/JS-Prototyp ohne externe Abhängigkeiten; lokale Interaktionen und Navigation. Browser- und Integrationstests sind nach Übernahme in die Friday-Laufzeit noch erforderlich. Kein produktiver Friday-Code und keine installierte Version werden durch diesen Beitrag verändert.

## Umgesetzte Integration in der Friday-Kopie
Zusätzlich zum isolierten Prototyp enthält dieser Beitrag nun:
- `friday-original/dashboard/command-center.js`: neue Vier-Bereiche-Navigationsschicht mit Lagezentrum, Werkstatt, Trading & Markt und Einstellungen.
- `friday-original/dashboard/index.html`: lädt die neue Navigationsschicht nach den bestehenden Modulen.
- Das bisherige Menü wird in vier Hauptpunkte zusammengefasst. Bestehende Ziele werden als Unterfunktionen in den passenden Bereichen weiter angeboten; ihre Module, IDs und Handler bleiben bestehen.
- Orts-/Bau-/Markt-/Einstellungsaufträge aus der Zentrale werden an Fridays bestehenden Chat-/Auftragsweg übergeben.
- Mobile Layout, Escape-Schließen, Overlay-Schließen und Tastatur-/Touch-taugliche Schaltflächen sind vorgesehen.

## Verifikation
- JavaScript-Syntax der neuen Navigationsschicht mit Parserprüfung erfolgreich.
- HTML lädt `command-center.js`; bestehende Skriptimporte für Lagezentrum, Satelliten, Schiffe, Flugzeuge, Werkstatt, Webseiten, Markt und Einstellungen bleiben vorhanden.
- GitHub-Vorprüfung (Pfad, Beitragsdatei, Dateigrößen, Geheimnissuche) erfolgreich.
- Ein echter Browserlauf, Regressionstest der gesamten Friday-Kopie und Server-Testlauf wurden in dieser Umgebung nicht ausgeführt. Vor Merge in das Original sind diese Tests erforderlich.

## Grenzen
Die Zentrale bündelt Navigation und Auftragsübergabe. Sie schaltet keine nicht verbundenen Datenquellen frei und ersetzt keine Anbieter-/Broker-Schlüssel. Bestehende Fachmodule bleiben für die eigentliche Datenverarbeitung verantwortlich.
