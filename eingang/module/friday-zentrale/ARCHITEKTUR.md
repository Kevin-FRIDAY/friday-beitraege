# FRIDAY Zentrale – Zielarchitektur

Status: Architekturvorschlag + UI-Prototyp  
Produktname: Friday  
Prinzip: Vier Hauptmenüpunkte, ein gemeinsamer Kontext- und Auftragskern, keine doppelten Werkstätten oder Lagezentren.

## 1. Hauptnavigation

| Hauptpunkt | Aufgabe | Unterbereiche |
|---|---|---|
| Lagezentrum | Welt und konkrete Orte verstehen | Globus/Karte, Überwachung, Recherche, Dokumente, Nachrichten/Ereignisse, Satelliten, Flugzeuge, Schiffe, Kameras, historische Vergleiche |
| Werkstatt | Alles entwickeln und bauen | Digital (Webseiten, Apps, Spiele), 3D/CAD, Maschinen/Anlagen, Fahrzeuge, Luft-/Wasserfahrzeuge, Schienenfahrzeuge, Bauwerke, Simulation, Stückliste, Export |
| Trading & Markt | Märkte beobachten und handeln | Marktübersicht, Instrumente, Analyse, Watchlists/Alarme, Depot/Positionen, Order-Center, Risiko, Performance, Journal |
| Einstellungen | Friday konfigurieren | Verbindungen, Datenquellen/APIs, KI-Modelle, Konten, Geräte, Berechtigungen, Design, Sprache/Anzeige, Speicher/Backups, Diagnose |

Home bleibt eine Start-/Übersichtsseite, kein fünfter Funktionsbereich. Archiv, Logbuch und Dokumentenwissen werden kontextbezogen aus Lagezentrum/Werkstatt/Trading geöffnet und zusätzlich zentral über Suche erreichbar. Sie bleiben erhalten.

## 2. Lagezentrum: ortsbezogener Arbeitsraum

### Einheitlicher Ortskontext
Jede Anfrage wird in einen Orts-/Objektkontext aufgelöst:
- Entität: Ort, Gebäude, Flughafen, Hafen, Infrastruktur, Ereignis oder Region.
- Geometrie: Punkt/Fläche/Route, Koordinatenreferenz, Zoomstufe.
- Zeit: historischer Zeitraum, Aufnahmezeit, Live-Zeit.
- Quellen: Dokumente, Bilder, Kartenlayer, Nachrichten und Datensätze.

Beispiel „Zeig mir Dokumente zum World Trade Center“:
1. Suche in verbundenem Dokumentenwissen und freigegebenen öffentlichen Quellen.
2. Treffer werden nach Relevanz, Datum, Herausgeber und Lizenz sortiert.
3. Karte springt auf den ursprünglichen Standort des World Trade Center in Lower Manhattan.
4. Historische und heutige Ansicht werden als synchronisierte Vergleichsansichten gezeigt; jedes Bild trägt Aufnahme-/Veröffentlichungsdatum und Quelle.
5. Dokumente, Kartenobjekte und Ereignisse sind miteinander verknüpft. Klick auf einen Treffer fokussiert die Karte.
6. Nutzer kann „an Werkstatt übergeben“ oder „Bericht erstellen“ wählen.

### Datenebenen
- Basiskarte/Globus, Gelände und 3D-Gebäude.
- Historische Karten und Bildquellen.
- Satelliten-/Erdbeobachtungsbilder (Quelle und Aufnahmedatum sichtbar).
- Flugverkehr und Schiffsverkehr aus rechtmäßig nutzbaren öffentlichen Datenfeeds.
- Wetter, Naturereignisse, Warnungen und Nachrichten.
- Eigene/ausdrücklich autorisierte Live-Kameras.
- Eigene Geräte-/Systemüberwachung.

Ein Layer ist nur dann LIVE, wenn der Adapter einen erfolgreichen aktuellen Abruf samt Zeitstempel bestätigt. Sonst Status „Letzter Abruf“, „Veraltet“, „Nicht verbunden“ oder „Demo“. Keine künstlich bewegten Symbole als Live-Daten.

### Kamera- und Privatsphärenschutz
Kameraquellen benötigen explizite Konfiguration und Berechtigung. UI kennzeichnet Quelle und Autorisierungsstatus. Keine heimliche Fremdüberwachung, kein Zugriff auf fremde Kameras/Konten, keine Personenidentifizierung auf fremdem Videomaterial.

## 3. Werkstatt: ein universeller Projektkern

Es gibt exakt eine Werkstatt. Fachmodule sind Werkzeuge innerhalb desselben Projektraums, keine separaten Werkstatt-Produkte.

Gemeinsamer Ablauf: Auftrag → Anforderungen → Recherche/Quellen → Entwurf → Konstruktion/Implementierung → Simulation/Tests → Review → Export/Übergabe.

### Projektfamilien
- Digital: Webseiten, Web-Apps, iOS/macOS-Apps, Spiele, Automationen und Schnittstellen.
- CAD/Mechanik: Maschinen, Pressen, Turbinen, Werkzeuge, Roboter, Baugruppen, Teile und Befestigungselemente.
- Mobilität: Autos, Züge, Flugzeuge, Schiffe und U-Boote.
- Bauwerke: Brücken, Gebäude, Tragwerke, Gelände-/Infrastrukturkonzepte.
- Medien/Visualisierung: 3D-Szenen, Animationen, Projektionen und Renderings.

### Einheitliches Projektdatenmodell
Jedes Projekt speichert:
- id, name, domain, status, createdAt, updatedAt
- request (Originalauftrag unverändert)
- requirements[], assumptions[], sources[]
- artifacts[] (CAD, STEP, IFC, GLB, STL, OBJ, SVG, Code, Builds, Dokumente)
- simulations[], tests[], reviews[], risks[]
- handoffs[], exports[]

Jedes Ergebnis erhält Herkunfts-, Einheiten-, Qualitäts- und Versionsmetadaten. Vorhandene native CAD-/STEP-Arbeit bleibt als Fachadapter angebunden; sie wird nicht durch eine parallele Werkstatt ersetzt.

### Engineering-Grenzen
Konzeptgeometrie, Schätzwerte und Simulationen sind getrennt zu kennzeichnen. Last-, Flug-, Schiffs-, Druck-, Crash- und Sicherheitsnachweise dürfen nur behauptet werden, wenn ein validierter Solver mit vollständigen Eingangsdaten und nachvollziehbarem Prüfbericht verwendet wurde. Zertifizierte Fertigungs-/Bauunterlagen benötigen unabhängige fachliche Freigabe.

## 4. Trading & Markt: eine Oberfläche
Funktionsgruppen: Marktübersicht/Watchlists; Instrument-Detail mit Chart, Fundamentaldaten, technischen Indikatoren und Quellen; Signale/Prognosen (Modellschätzung, keine Gewissheit); Depot und reale Kontostände (nur bestätigte Brokerverbindung); Order-Center; Risiko; Journal/Performance/Audit-Trail.

Kein Spielgeld-/Paper-Depot als echtes Kapital darstellen. Paper-Trading darf nur als ausdrücklich gewählter, deutlich markierter Simulationsmodus existieren. Reale Orders sind standardmäßig gesperrt, bis Kontoverbindung, Berechtigungen, Nutzerfreigabe und serverseitige Risikoprüfung erfolgreich sind.

## 5. Einstellungen: einzige Konfigurationsstelle
- Verbindungen: Broker, Karten, Geodaten, News, Satelliten, Flug-/Schiffsfeeds, Kameras, Speicher, Smart Home.
- API-Schlüssel: sichere lokale/serverseitige Geheimnisverwaltung; nie in Git, Logs, UI-HTML oder Exporten.
- KI-Modelle: Anbieter, Modell, Priorität, lokale/Cloud-Ausführung, Kostenlimit und Fallback.
- Geräte: Mac, iPhone, Projektor, Kameras und lokale Worker.
- Berechtigungen: Kamera, Standort, Dateien, Netzwerk, Trading und externe Aktionen.
- Design: Theme, Akzentfarbe, Dichte, Karten-/Globusdarstellung, Layout.
- Daten & Datenschutz: Aufbewahrung, Quellen, Export, Backups, Löschregeln.
- System: Updates, Diagnose, Protokolle, Status und Ressourcen.

Module dürfen Einstellungen nicht in eigenen Schatten-Menüs duplizieren. Sie lesen und schreiben über einen gemeinsamen Settings-Service mit Schema, Validierung und Änderungsprotokoll.

## 6. Gemeinsame Plattformdienste
Global Search/Entity Resolver; Event Bus für Lageereignisse, Werkstattjobs und Marktalarme; Quellenregister mit Lizenz, Herkunft, Abrufzeit und Vertrauensstatus; Aufgaben-/Agentensteuerung mit sichtbarem Status (geplant, wartet, läuft, Review, fertig, Fehler); Benachrichtigungen/Freigaben; Rollen-/Berechtigungsprüfung; Audit-Log und nachvollziehbare Exporte.

## 7. Zuordnung bestehender Friday-Module

| Bestehendes Modul (Auswahl) | Neuer Platz |
|---|---|
| lagezentrum.js, lagebild.js, lageplus.js | Lagezentrum / Übersicht |
| satelliten.js, flugzeuge.js, schiffe.js, wache.js, vision.js | Lagezentrum / Datenebenen |
| dokumente.js, dokwissen.js, archiv.js, logbuch.js, lernrecherche.js | Lagezentrum / Recherche & Quellen; kontextbezogen auch in anderen Bereichen |
| werkstatt.js, konstruktion.js, engine3d.js, autostudio.js | Werkstatt / CAD & Konstruktion |
| spiele.js, webseiten.js, videostudio.js | Werkstatt / Digital & Medien |
| markt.js, marktplus.js, traden.js, revolut-x.js, revolut-x-bot.js | Trading & Markt |
| einstellungen.js, verbindungen.js, modelle.js, designs.js, konten.js | Einstellungen |

Die Zuordnung ist eine Navigations-/Verantwortungszuordnung. Vorhandene Funktionen und API-Routen werden nicht gelöscht oder umbenannt, bevor ihre Aufrufer migriert und getestet sind.

## 8. Migrationsplan ohne Funktionsverlust
1. Inventar: Menüeinträge, IDs, Event-Handler, API-Routen, Datenmodelle, Einstellungen und Tests erfassen.
2. Shell: vier Hauptpunkte und gemeinsamer Kontext-/Suchrahmen hinzufügen; bestehende Module zunächst unverändert einbetten.
3. Lagezentrum: vorhandene Karte/Globus- und Recherchemodule zusammenführen; Ortssuche und Dokumentenverknüpfung ergänzen.
4. Werkstatt: bestehende Werkstatt, Spiele, Webseiten, CAD und Medien als Projektfamilien in einem Arbeitsraum anzeigen; keine zweite Werkstatt erzeugen.
5. Trading: Marktanalyse, Depot, Revolut-X-Anbindung und Risiko in einer Oberfläche bündeln; keine virtuellen Werte als reales Kapital.
6. Einstellungen: Verbindungen, Anbieter, API-Konfiguration und Design in eine zentrale Einstellungsoberfläche migrieren.
7. Bereinigung: alte Menüeinträge erst entfernen, wenn Funktionsparität und Tests nachgewiesen sind. Bestehende Funktionen, Daten und Direktlinks bleiben erhalten.
8. Abnahme: Desktop/Mac und iPhone, Tastatur/Touch, Offline-Fallback, Rechte, API-Ausfälle und Regressionstests.

## 9. Definition of Done
- Genau vier Hauptmenüpunkte plus Home.
- Keine doppelten Lagezentren, Werkstätten oder Markt-Einstellungsseiten.
- Jede Alt-Funktion ist zugeordnet, erreichbar und durch Regressionstest abgedeckt.
- Live-/historische-/Demo-Daten sind visuell eindeutig unterscheidbar.
- Jede Datenquelle zeigt Herkunft und Aktualität.
- Trading- und Kameraaktionen prüfen Berechtigungen.
- Mobile und Desktop funktionieren.
- Kein produktiver Umbau, bevor Integration und Tests erfolgreich sind.

## Implementierungsstand in der Friday-Kopie
Die Vier-Bereiche-Navigation ist als `friday-original/dashboard/command-center.js` eingebunden. Sie gruppiert vorhandene Menüaktionen, ohne Fachmodule zu löschen oder deren Handler umzubenennen. Das vorhandene Lagezentrum behält seine integrierten Satelliten-, Flugzeug- und Schiffs-Layer; eigene Kameras bleiben über Kamera-Wache/Vision erreichbar. Die Werkstatt bündelt die bestehenden 3D-, Webseiten-, Spiele-/App- und Konstruktionswerkzeuge als gemeinsame Einstiegsfläche. Trading und Einstellungen verlinken auf die vorhandenen Markt- und Konfigurationsfenster.

Diese Schicht ist eine reversible Navigationsmigration, noch keine vollständige Zusammenführung aller Fachmodule in eine einzige interne Code-Engine. Die eigentlichen APIs und Module bleiben zunächst separat, damit Daten und bestehende Funktionen erhalten bleiben.
