# Beitrag: FRIDAY Universal Visual Intelligence – Funktionsausbau ohne UI-Änderung

**Art:** Modul  
**Von:** FRIDAY-Projektbeitrag  
**Lizenz:** MIT (eigener Konzept- und Integrationsbeitrag)

## Was macht der Beitrag?

Dieser Beitrag erweitert FRIDAY um eine gemeinsame, aufgabenabhängige Informations- und Medienlogik. **Das bestehende FRIDAY-Design bleibt unverändert**: keine neue Farbgebung, keine neuen Menüs, keine geänderten Abstände, Karten, Typografie, Animationen oder Layouts. Die vorhandenen Oberflächen und Bedienelemente werden weiterverwendet. Neu sind ausschließlich Datenbeschaffung, Auswahl, Aktualisierung, Verknüpfung und Bedienlogik hinter der bestehenden Oberfläche.

Wenn der Nutzer ein Land, einen Ort, ein Fahrzeug, ein technisches Objekt, einen Markt, ein Smart-Home-Gerät oder ein anderes Thema nennt, erkennt FRIDAY den Themenbereich und befüllt die bereits vorhandenen Ansichten mit passenden Informationen. Eine zentrale Themen-Orchestrierung kann mehrere vorhandene Module koordinieren, ohne sie durch parallele Systeme zu ersetzen.

## Funktionsumfang

### 1. Universelle Themen-Erkennung und Aufgaben-Routing
- Ermittelt aus Spracheingabe oder Texteingabe das Hauptthema, Unterthema und gewünschte Aktion.
- Ordnet die Anfrage vorhandenen FRIDAY-Modulen zu (z. B. Welt-/Lagezentrum, Recherche, Medien, Markt, Werkstatt, Fahrzeuge, Smart Home, Kamera-Wache).
- Nutzt vorhandene Module und APIs statt neue parallele Datenpipelines aufzubauen.
- Erkennt Mehrfachaufträge und führt sie als nachvollziehbare Teilaufgaben aus.
- Fragt nur dann nach, wenn eine wesentliche Angabe fehlt oder eine Aktion riskant/mehrdeutig ist.

### 2. Automatische Informations-Zusammenstellung
- Sammelt zum Thema passende Fakten, Schlagzeilen, Bilder, Videos, Karten, Diagramme, technische Daten und Statusinformationen.
- Priorisiert Relevanz, Aktualität, Quellenqualität und Nutzerauftrag.
- Verknüpft Inhalte mit Quelle, Herausgeber, Abrufzeit, Lizenz-/Nutzungsinformation soweit verfügbar und Vertrauens-/Unsicherheitshinweis.
- Dedupliziert gleiche Meldungen und ähnliche Medien.
- Trennt bestätigte Fakten, Schätzungen, Prognosen und ungeprüfte Hinweise sichtbar über vorhandene Statusdarstellungen.
- Zeigt bei fehlenden oder veralteten Daten einen klaren Zustand statt Inhalte als aktuell auszugeben.

### 3. Automatischer Medien- und Informationswechsel
- Kann ausgewählte Inhalte in einer vom Nutzer festgelegten Reihenfolge automatisch weiterblättern.
- Einstellbare Verweildauer, Pause, Fortsetzen, Zurück, Weiter und manuelle Auswahl.
- Aktualisiert Inhalte nur nach konfigurierbaren Intervallen und bei relevanten Ereignissen.
- Pausiert den Wechsel, sobald der Nutzer ein Element öffnet, bearbeitet, vergleicht oder mit Sprache damit interagiert.
- Setzt nach Ende der Interaktion auf Wunsch fort.
- Keine endlosen Hintergrundabfragen: zentrale Aktualisierungsintervalle, Cache, Timeouts, Backoff und Kosten-/Datenlimits.

### 4. Kontextabhängige Datenprofile

**Länder und Orte**
- Länderprofil mit Hauptstadt, Regionen, Bevölkerung, Fläche, Zeitzonen, Währung und weiteren verfügbaren Basisdaten.
- Orte, Kartenebenen, Satelliten-/Luftbilder aus rechtmäßig verfügbaren Quellen, Sehenswürdigkeiten, Infrastruktur und öffentliche Meldungen.
- Nachrichten, Wetter, Verkehr und öffentliche Ereignisdaten mit Zeitstempel und Quellenangabe.
- Vergleich von Ländern, Städten oder Regionen anhand ausgewählter Kriterien.

**Finanzen und Märkte**
- Marktübersichten, Kursverläufe, Unternehmensmeldungen, Kennzahlen und Watchlists.
- Datenalter und Anbieter deutlich anzeigen; keine erfundenen Live-Kurse.
- Prognosen stets als Schätzungen kennzeichnen.
- Bestehende Echtgeld-Sperren und Freigabegrenzen bleiben vollständig bestehen; keine neuen Order- oder Transferrechte.

**3D-Werkstatt und Technik**
- Verknüpft vorhandene CAD-/3D-Generierung, Bauteilbibliothek, technische Recherche und Simulation.
- Stellt technische Daten, Zeichnungen, Explosionsansichten, Stücklisten und Quellen zusammen, soweit verfügbar.
- Kennzeichnet generierte Modelle als Entwurf und unterscheidet sie von geprüften Originaldaten.
- Vor Fertigungs- oder sicherheitskritischen Aussagen sind Maße, Werkstoffe, Toleranzen und Berechnungen zu prüfen.

**Fahrzeuge**
- Verknüpft Fahrzeugprofil, Diagnose, Wartungsinformationen, Ersatzteilsuche, technische Daten und Anleitungen.
- Fahrzeug- und Teilekompatibilität muss anhand belastbarer Kennungen/Herstellerquellen geprüft werden.
- Keine erfundenen Teilenummern oder behaupteten Diagnosen.

**Smart Home und Apps**
- Zeigt vorhandene, tatsächlich verbundene Geräte und Dienste mit Verbindungsstatus.
- Automationen werden nur innerhalb bereits eingerichteter Berechtigungen ausgeführt.
- Änderungen an Schlössern, Alarmanlagen, Heizung, Strom, Käufen oder Konten benötigen die bestehende ausdrückliche Freigabe.

**Überwachung und öffentliche Lageinformationen**
- Eigene, ausdrücklich autorisierte Kameras und Geräte sowie öffentliche Datenquellen.
- Ereignisübersicht, Kartenbezug, Zeitlinie, Quellenstatus und nachvollziehbare Alarmregeln.
- Keine heimliche Überwachung fremder Personen, kein Zugriff auf fremde Kameras/Konten, keine Identifizierung von Personen auf Drittaufnahmen und keine biometrische Wiedererkennung.
- Bestehende Kamera-Freigaben, lokaler Datenschutz und globaler Kamera-Stopp bleiben zwingend.

### 5. Vergleichen und Vertiefen
- Nutzer kann zwei oder mehr Länder, Orte, Fahrzeuge, Bauteile, Produkte oder Datenstände vergleichen.
- Vergleichskriterien werden aus der Aufgabe abgeleitet und vor umfangreichen Vergleichen sichtbar gemacht.
- Einzelne Inhalte lassen sich in der vorhandenen Oberfläche zur Detailansicht öffnen.
- Rücksprung zum ursprünglichen Thema erhält den bisherigen Kontext.
- Export/Teilen nur über vorhandene Funktionen und nach Nutzeraktion.

### 6. Sprachsteuerung
Beispielbefehle:
- „FRIDAY, zeig mir Japan.“
- „Vergleiche Japan und Deutschland.“
- „Zeig mir nur die neuesten Nachrichten zu diesem Thema.“
- „Wechsle automatisch alle 20 Sekunden.“
- „Stopp, bleib bei diesem Bild.“
- „Vergleiche diese beiden Motoren.“
- „Zeig mir die Quellen und das Datum.“
- „Aktualisiere die Daten.“

Die Sprachsteuerung muss dieselben Berechtigungen und Sicherheitsprüfungen verwenden wie die normale Bedienung.

## Technische Integrationsregeln

- Bestehende FRIDAY-Module zuerst inventarisieren und wiederverwenden.
- Kein neues Dashboard und keine Änderung am bestehenden Design.
- Keine zweite unabhängige Scheduler-, Cache-, Kamera-, Missions- oder Agentenverwaltung.
- Gemeinsamer, versionierter Datenvertrag für Themen, Inhalte und Quellen.
- Adapter pro Datenquelle mit Timeout, begrenzten Wiederholungen, Cache-TTL und sauberem Fehlerstatus.
- Abrufzeit, Datenalter, Quelle und Lizenz-/Nutzungsstatus mit jedem externen Inhalt transportieren.
- Medien nur aus erlaubten Quellen einbinden; Urheberrecht und Nutzungsbedingungen beachten.
- Lokale Daten bleiben lokal, sofern keine ausdrücklich konfigurierte externe Verarbeitung erforderlich und freigegeben ist.
- Keine Zugangsdaten, API-Schlüssel oder personenbezogenen Daten in diesem Beitrag.

## Wie wird er benutzt / getestet?

1. Beitrag prüfen und vorhandene Module/Endpunkte zuordnen.
2. Zunächst Routing und Datenvertrag mit Mock-Daten testen.
3. Je Themenprofil mindestens einen Integrationstest durchführen.
4. Medienrotation testen: Start, Pause bei Interaktion, manuelle Auswahl, Fortsetzen, Fehler und veraltete Daten.
5. Quellenkennzeichnung, Duplikaterkennung, Cache, Timeout und Offline-Fallback testen.
6. Regressionstest bestätigen: vorhandenes Dashboard sieht unverändert aus und alle bisherigen Bedienelemente funktionieren weiter.
7. Sicherheitsregressionen durchführen: Kamera ohne Freigabe blockiert; fremde Kamera-/Personenidentifikation bleibt ausgeschlossen; Echtgeld- und kritische Aktionen bleiben gesperrt.
8. Erst nach bestandenen Tests schrittweise in die Hauptanwendung übernehmen.

## Braucht er etwas?
- **Externe Dienste / APIs:** Nur bereits vorhandene und vom Nutzer aktivierte FRIDAY-Datenquellen; zusätzliche Quellen optional und einzeln konfigurierbar.
- **Neue Pakete:** Keine zwingend vorgesehen.
- **Netzwerkzugriffe:** Nur über bestehende, dokumentierte Datenquellen-Adapter.
- **Kosten:** Cache und Abfragegrenzen; kostenlose/offline verfügbare Quellen bevorzugen.

## Abnahmekriterien
- [ ] Bestehendes Design unverändert (visueller Regressionstest).
- [ ] Alle sechs Themenprofile nutzen vorhandene Module.
- [ ] Automatischer Medienwechsel ist pausierbar und respektiert Nutzerinteraktionen.
- [ ] Quellen, Abrufzeit und Datenqualität sind nachvollziehbar.
- [ ] Veraltete/fehlende Daten werden ehrlich gekennzeichnet.
- [ ] Keine doppelten Scheduler oder parallelen Kernsysteme.
- [ ] Kamera-, Datenschutz-, Freigabe- und Echtgeld-Sperren bleiben aktiv.
- [ ] Tests laufen erfolgreich; offene Punkte werden dokumentiert.

## Sonstiges

Dies ist ein Funktions- und Integrationsvorschlag im Beitrags-Eingang. Er verändert oder installiert die Hauptanwendung nicht automatisch. Die konkrete Umsetzung erfolgt nach Prüfung durch den Maintainer in einem separaten, getesteten Pull Request.


## Umsetzungsstand im Beitrags-Branch

Der erste technische Kern ist inzwischen im Verzeichnis `friday-original/server/src/` ergänzt:

- `visual-intelligence.js`: Themenklassifizierung für sechs Profile, strukturierter Aufgabenplan, sichere URL-Normalisierung, Dublettenfilter, Datenalter-Markierung und zyklischer Rotationsindex.
- `visual-intelligence.test.js`: fünf automatisierte Unit-Tests.
- `index.js`: authentifizierte API-Endpunkte `POST /api/visual-intelligence/plan` und `POST /api/visual-intelligence/curate`.

### API-Vertrag

Plan anfordern:
```json
{ "prompt": "Zeig mir Japan mit Karte und Nachrichten", "rotation": true, "wechselSekunden": 15 }
```

Inhalte kuratieren:
```json
{ "limit": 30, "items": [{ "title": "Beispielmeldung", "source": "Quelle", "link": "https://example.org", "date": "2026-12-04T10:00:00Z" }] }
```

### Ehrliche Abgrenzung

Für das neue Kernmodul liegen fünf Unit-Tests als Testdatei vor. Ihre tatsächliche Ausführung wurde in dieser Arbeitsrunde nicht verifiziert. Ein vollständiger Server-/Dashboard-Test auf Mac und iPhone steht ebenfalls noch aus. Der Kern erstellt derzeit den Themen- und Darstellungsplan; er ruft die aufgelisteten Fachmodule noch nicht automatisch selbst ab und bindet die Inhalte noch nicht in vorhandene Dashboard-Komponenten ein. Die automatische Rotation ist als Steuervertrag und Index-Hilfe vorbereitet, aber noch nicht als laufender Dashboard-Timer integriert. Es wurden keine vorhandenen Farben, CSS-Regeln, Menüs oder Layouts geändert.


## Länder-Datenabruf über vorhandene Quellen

Neu ist ein authentifizierter Endpunkt `POST /api/visual-intelligence/collect`. Er verwendet ausschließlich bereits vorhandene Lagezentrum-Funktionen und deren bestehende Cache-/Timeout-Logik:

- Länder-Schlagzeilen aus dem vorhandenen Google-News-RSS-Abruf.
- Nachrichtenbilder aus dem vorhandenen GDELT-Abruf.
- Fotos aus dem bestehenden Openverse-Abruf.
- Video-IDs aus der vorhandenen YouTube-Suche, als normale Links (kein Autoplay).
- Falls vom bestehenden Modul geliefert: Link/Bild einer öffentlich erreichbaren Webcam; es wird keine Kamera übernommen oder gesteuert.
- Länder-Steckbriefdaten aus `getCountryInfo`.

Der Aufruf benötigt ein eindeutig genanntes Land im Feld `country` oder im Feld `prompt`. Die Antwort enthält ein gemeinsames Inhaltsformat, Quellenstatus, Abrufzeit, vorhandene Veröffentlichungszeit und einen Hinweis, wenn Nachrichten nur aus einem veralteten Cache stammen. Einzelne Quellfehler verhindern nicht, dass andere verfügbare Quellen zurückgegeben werden.

**Anzeige-Anbindung ergänzt:** Bei einem erkannten Länderauftrag ruft der Dashboard-Adapter den neuen Endpunkt mit dem bestehenden FRIDAY-Anmeldetoken auf, übernimmt die zurückgegebene Länder-ID und öffnet über `FridayLage.showCountry()` die vorhandene Länder-Detailansicht. Dadurch werden die bereits vorhandenen Karten-, Nachrichten-, Bild- und Video-Komponenten genutzt. Ein `friday-visual-collected`-Ereignis stellt zusätzlich das gebündelte Datenpaket anderen vorhandenen Modulen zur Verfügung. Die Datenquelle wird dadurch derzeit noch ein zweites Mal durch die bestehende Detailansicht geladen; eine deduplizierte gemeinsame Datenübergabe ist ein weiterer Optimierungsschritt. Wenn kein Land eindeutig erkannt wird (z. B. bei einem Flughafen- oder Stadtauftrag), bleibt die allgemeine Weltübersicht geöffnet; es wird kein beliebiges Land ausgewählt.

**Bewusste Begrenzung:** Dies ist zunächst ein echter Länder-Datenadapter, kein universeller Abruf für alle sechs Profile. Markt-, Werkstatt-, Fahrzeug- und Smart-Home-Daten werden damit noch nicht automatisch abgefragt. Für diese Bereiche müssen die konkreten bestehenden Modul-Schnittstellen separat geprüft und angebunden werden. Tests und Laufzeitprüfung dieses neuen Endpunkts sind noch offen.

## Universeller Ergebnis-Renderer (Funktionsausbau)

Neu: Der Browser hört auf `friday-visual-collected` und stellt die Datenpakete in den bereits vorhandenen Bereichsfenstern dar:
- Finanzen: Marktname, Kurs, Tagesveränderung, Trend und Quellenlink im vorhandenen Marktfenster.
- Werkstatt: technische Recherchetreffer mit Beschreibung, Quelle und Lizenz-/Metadaten im bestehenden Werkstattfenster.
- Fahrzeuge: Wartungstermine, Verbrauch und Reifentipp aus dem vorhandenen Fahrzeug-Logbuch; keine Kennzeichen oder Tankhistorie.
- Smart Home/Apps: Verbindungsstatus der Dienste in der bestehenden App-Zentrale.
- Jede Ergebniszeile erhält einen Titel und kann von der bestehenden automatischen Rotation ausgewählt werden. Externe Links öffnen ausdrücklich erst nach Nutzerklick in einem neuen Tab; keine Medien-Autoplay-Aktion.
- Der Renderer nutzt vorhandene FRIDAY-Klassen und erzeugt keine neuen CSS-Regeln. Die bestehenden Bereichsfenster werden weiterverwendet.

Zusätzliche Korrektur: `marktplus.findeMarkt()` liefert einen Trefferwrapper mit `m`; der Adapter verwendet nun dessen `m.symbol` und `m.name`, damit die Kursabfrage den tatsächlichen Katalogeintrag erhält.

**Grenzen:** Welt-/Länderinhalte werden weiterhin durch das vorhandene Lagezentrum dargestellt. Für Überwachung wird kein allgemeiner Sammel-/Anzeigeadapter angelegt; Kamera- und Wachdaten bleiben ausschließlich im ausdrücklich geöffneten, autorisierten Überwachungsbereich. Neue Datenpakete sind noch nicht auf einem laufenden Mac/iPhone geprüft. Der Renderer erzeugt keine neuen 3D-Modelle, führt keine CAD-Aufträge aus, und steuert weder Smart-Home-Geräte noch Finanztransaktionen.

## Read-only Datenadapter für die weiteren Profile

Neu ergänzt ist `POST /api/visual-intelligence/collect-domain`. Das Dashboard ruft den Endpunkt bei den Profilen Finanzen, Werkstatt, Fahrzeuge und Smart Home/Apps auf und sendet das Ergebnis als `friday-visual-collected`-Ereignis an vorhandene Module.

- **Finanzen:** erkennt einen bekannten Markt aus dem bestehenden Markt-Katalog und liest Kurs-/Analysewerte nur, wenn Markt-Radar Plus laut vorhandener Freigabe verfügbar ist. Keine Order- oder Echtgeldfunktion.
- **Werkstatt:** sucht passend zum Auftrag in vorhandenen Sketchfab-/PubChem- und NASA-NTRS-Quellen. Ergebnisse sind Recherchehinweise; Lizenzen und technische Eignung müssen geprüft werden. Es wird nichts automatisch heruntergeladen, konstruiert oder ausgeführt.
- **Fahrzeuge:** liest das vorhandene Fahrzeug-Logbuch und gibt nur Fahrzeugname, Wartungstermine, Verbrauch und Reifentipp weiter; Kennzeichen und Tankhistorie werden nicht in den visuellen Feed kopiert. Für ausdrücklich passende Hersteller-/Modellrecherche kann die vorhandene NHTSA-vPIC-Suche genutzt werden (US-Datenbank, daher nicht für alle europäischen Modelle geeignet).
- **Smart Home/Apps:** liest die vorhandenen Verbindungsstatus der Dienste. Keine Geräte, Lichter, Türen oder Apps werden gesteuert oder gestartet.

**Korrektur am Renderer:** Der Fahrzeugverbrauch wird jetzt aus dem strukturierten Logbuchwert lesbar als l/100 km, Berechnungsstrecke und – falls vorhanden – Kosten je 100 km ausgegeben. Ein automatisch erzeugter leerer Platzhalter „Mein Auto“ wird nicht mehr als tatsächlich eingetragenes Fahrzeug ausgegeben; bei leerem Logbuch erscheint ein eindeutiger Hinweis.

**Begrenzung:** Die Datenpakete werden als Ereignis bereitgestellt; ein eigener universeller Karten-/Diagramm-Renderer, der diese neuen Pakete in jedem Bereich sichtbar darstellt, ist noch nicht fertig. Die bestehenden Bereichsfenster öffnen weiterhin über ihre bisherigen Funktionen. Markt-Radar Plus bleibt durch die bestehende Freigabe geschützt. Laufzeit- und Geräteprüfungen stehen noch aus.

## Weitere Integrationsschritte

Zusätzlich ist die erste Verbindung zur vorhandenen Chat- und Dashboard-Logik umgesetzt:

- `server/src/index.js` erstellt den Themenplan serverseitig bei normalen Chat-Anfragen und gibt ihn zusammen mit der Antwort zurück.
- `server/src/brain.js` erhält den erkannten Themenkontext als begrenzten Routing-Hinweis. Das bestehende Gehirn, seine Schnellbefehle und Werkzeugaufrufe bleiben zuständig.
- `dashboard/app.js` sendet den zurückgegebenen Plan als Ereignis an das Dashboard.
- `dashboard/visual-intelligence-ui.js` leitet erkannte Profile an vorhandene Fenster weiter: Welt/Lagezentrum, Markt, 3D-Werkstatt und App-Zentrale. Die Überwachung öffnet sich nur bei einer ausdrücklich passenden Aufforderung wie „öffne meine Kamera“ oder „Überwachung öffnen“.
- `dashboard/index.html` lädt den Adapter nach den bestehenden Modulen.
- Es wurden keine vorhandenen Farben, CSS-Regeln, Menüs, Layouts oder Abstände geändert.

## Noch ausstehende Arbeiten / Abnahme

Neu ergänzt wurde im Dashboard-Adapter ein gemeinsamer, read-only Medien-/Inhalts-Sammler für bereits sichtbare Inhalte aus den vorhandenen Welt-, Markt-, Werkstatt-, Fahrzeug- und App-Bereichen. Er normalisiert Titel, URL, Typ, Quelle und Abrufzeit, entfernt Duplikate und sendet `friday-visual-feed` sowie `friday-visual-item` Ereignisse. Eine Rotationssteuerung mit konfigurierbarem Intervall, Pause bei Pointer-/Touch-/Tastatur-/Fokus-Interaktion, Tab-Wechsel und manueller Fortsetzung ist vorhanden. Die API `FridayVisualIntelligence` bietet Status, Aktualisieren, Pausieren, Fortsetzen, Stoppen, Weiter und einen einfachen strukturierten Vergleich der eingesammelten Metadaten. Fahrzeuganfragen erhalten zusätzlich das Ereignis `friday-vehicle-context`; Diagnose und Aktionen bleiben bei den vorhandenen Fahrzeug-/Chat-Funktionen.

Wichtige Grenze: Der Sammler liest nur Inhalte, die in den vorhandenen DOM-Bereichen bereits sichtbar sind. Er ruft noch keine zusätzlichen Bilder-/Video-/Nachrichtenquellen selbstständig ab. Ein erster sichtbarer Renderer konsumiert die Rotationsereignisse in bereits vorhandenen Medienflächen: In der Länder-Bildergalerie wird die jeweils ausgewählte vorhandene Bildkachel über die bestehende `big`-Klasse hervorgehoben; vorhandene Video-Thumbs werden nur als aktiv markiert. Es wird kein Video und keine Kamera automatisch gestartet. Die Bildrotation ist damit an die vorhandene Galerie angeschlossen, aber nur dort, wo mindestens zwei passende, sichtbare Bildkacheln vorhanden sind. Ein vollständiger Renderer für alle sechs Profile (z. B. Markt-Charts, CAD-Modelle, Fahrzeugbilder und App-Status) ist noch nicht umgesetzt. Überwachungs-/Kamera-Bilder, Formulare und private Geräteinhalte werden bewusst nicht in den allgemeinen Feed aufgenommen.

Die fünf Unit-Tests sind als Testdatei angelegt; ihre tatsächliche Ausführung ist weiterhin offen. Auch der neue Browser-Adapter wurde noch nicht in einer laufenden Mac-/iPhone-Instanz getestet. Vor Übernahme sind Syntax-/Unit-Tests, ein vollständiger Start-/Integrationslauf, ein Test der Pause-/Fortsetzen-Logik und ein visueller Regressionstest auf Mac und iPhone erforderlich. GitHub-Beitragsprüfung ist nicht gleichbedeutend mit einem Laufzeittest.


## Fehlerkorrektur im Dashboard-Adapter (04.12.2026)

- Textnormalisierung verwendet jetzt korrekt Whitespace-Erkennung statt nach einem wörtlichen Backslash-Zeichen zu suchen.
- HTTP(S)-URL-Prüfung verwendet jetzt ein korrekt escaped URL-Muster.
- Beim Hervorheben eines Links wird ein zuvor gesetztes `aria-current` entfernt, damit immer nur das aktuelle Ziel markiert bleibt.
- Diese Korrekturen wurden in den Beitrags-Branch übernommen. Eine Browser-/Mac-/iPhone-Ausführung und automatisierte Regressionstests sind damit nicht behauptet.


## Thematische Renderer-Erweiterung (04.12.2026)

Der Dashboard-Adapter wurde weiter ausgebaut und verwendet weiterhin ausschließlich vorhandene Oberflächen und Zustände – ohne CSS-, Layout-, Menü- oder Typografieänderungen:

- **Markt:** Bereits sichtbare Kurszeilen mit `data-sym` werden als aktuelles Rotationsziel markiert. Es werden weder Charts manipuliert noch Kauf-/Verkaufsaktionen ausgelöst.
- **3D-Werkstatt:** Vorhandene Projektkarten `.e3d-pkarte` können als aktuelles Ziel markiert werden. Es werden keine Modelle neu gerechnet, keine Dateien geöffnet und keine CAD-Aktionen ausgelöst.
- **App-Zentrale:** Vorhandene App-Kacheln `.az-kachel[data-app]` werden markiert; Apps werden nicht automatisch gestartet oder externe Links geöffnet.
- **Fahrzeuge:** Der vorhandene Kontext-Event `friday-vehicle-context` bleibt bestehen. Zusätzlich werden im geöffneten Auto-Studio die sichtbaren Modellkarten der Modellreihe (`#as-reihe-inhalt li[data-i]`) eingesammelt und das aktuelle Modell über `aria-current` markiert. Es wird kein Modell automatisch geöffnet oder umgeschaltet; die Auswahl bleibt beim Nutzer.
- **Welt:** Die bestehende Länder-Bildergalerie und Video-Thumbs bleiben angebunden; Videos werden nicht automatisch abgespielt.

Die Adapter-Regex für Whitespace und HTTP(S)-URLs wurden zusätzlich korrigiert. Diese Änderungen sind noch nicht durch einen echten Browserlauf oder Mac-/iPhone-Test bestätigt. Die fünf Unit-Tests sind vorhanden, ihre Ausführung ist weiterhin offen.


## Fahrzeug-Renderer ergänzt (04.12.2026)

- Die tatsächlichen DOM-Ziele wurden in `autostudio.js` geprüft: `#autostudio`, `#as-reihe-inhalt` und `li[data-i]`.
- Der Sammler berücksichtigt jetzt nur sichtbare Elemente und kann die Modellkarten der geöffneten Auto-Modellreihe als `fahrzeug-modell` erfassen.
- Die automatische Rotation markiert die aktuelle Modellkarte mit `aria-current`; sie startet keine Fahrzeugansicht, ändert keine Konfiguration und löst keine Aktionen aus.
- Markt- und 3D-Ziele wurden ebenfalls anhand der vorhandenen Implementierung gegengeprüft (`.mx-zeile[data-sym]` und `.e3d-pkarte`).
- Laufzeittests und Mac-/iPhone-Regressionstests sind weiterhin offen.


## GitHub-Vorprüfung (04.12.2026)

- GitHub Actions „Vorprüfung“, Lauf 120: erfolgreich abgeschlossen.
- Erfolgreich geprüft wurden die Beitragsregeln (zulässige Pfade, vorhandene BEITRAG.md, Dateigrößen/Binärdateien und Geheimnissuche).
- Diese Vorprüfung führt ausdrücklich **keine** Node-Unit-Tests und keinen Browser-/Mac-/iPhone-Lauf aus. Die fünf Tests aus `visual-intelligence.test.js` bleiben daher als vorhanden, aber nicht nachweislich ausgeführt gekennzeichnet.
- Pull Request #19 ist weiterhin offen und laut GitHub derzeit zusammenführbar; das ist keine Freigabe zur Übernahme in die installierte FRIDAY-Hauptanwendung.


## Rotationsschutz ergänzt (04.12.2026)

- Eine bereits aktive Nutzerpause bleibt jetzt auch dann bestehen, wenn der sichtbare Feed neu eingesammelt oder aktualisiert wird.
- Nur „Fortsetzen“ oder ein ausdrücklich neuer Themenauftrag hebt diese Pause auf.
- Ein manuelles Stoppen bleibt bis zu einem neuen Themenauftrag bestehen.
- Diese Korrektur betrifft ausschließlich die Steuerlogik; keine CSS-, Layout- oder Designänderungen.
- Automatischer Wechsel betrifft weiterhin nur Inhalte, die in vorhandenen, sichtbaren FRIDAY-Ansichten bereits vorhanden sind. Ein eigenständiger Abruf neuer externer Medienquellen ist damit noch nicht implementiert.


## Strukturierte Vergleichsfunktion ergänzt (04.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/visual-intelligence/compare` vergleicht zwei übergebene Datenobjekte anhand gemeinsamer Merkmale.
- Ergebnis enthält je Merkmal beide Werte sowie den Status „gleich“, „unterschiedlich“ oder „nicht verfügbar“ und eine Zusammenfassung der Vergleichbarkeit.
- Fehlende Werte werden nicht als Null interpretiert; keine Werte werden erfunden oder geschätzt.
- Feldnamen und Ausgabeumfang sind begrenzt; gefährliche Prototyp-Schlüssel werden ausgeschlossen.
- Der Dashboard-Adapter stellt `datenVergleichen(links, rechts, optionen)` als aufrufbare Funktion bereit.
- Die automatische Erkennung zweier Vergleichsobjekte aus freier Sprache und die Beschaffung passender Quelldaten pro Profil sind weiterhin separate offene Integrationsschritte.
- Tests wurden ergänzt, ihre Ausführung ist bis zu einem tatsächlichen Node-Testlauf nicht bestätigt.


## Automatischer Länder-Vergleich (erster Profiladapter)

Ergänzt ist ein authentifizierter Endpunkt `POST /api/visual-intelligence/compare-request`. Er erkennt einfache natürlichsprachliche Aufträge wie „Vergleiche Deutschland mit Japan“, löst beide Ländernamen über die vorhandene Länder-Suche auf und lädt parallel die bestehenden Steckbriefdaten. Daraus entsteht ein strukturierter Vergleich für Hauptstadt, Region, Währung, Einwohnerzahl und Luftqualitätsbewertung. Nicht verfügbare Angaben bleiben als fehlend markiert; es werden keine Werte geschätzt.

Der Dashboard-Adapter erkennt Vergleichsaufträge und sendet das Ergebnis als Ereignis `friday-visual-compared` an die vorhandene Oberfläche bzw. weitere vorhandene Module. Das ist die automatische Datenbeschaffung und Vergleichsberechnung für Länder. Eine eigens sichtbare Vergleichstabelle im Dashboard ist noch nicht angeschlossen; dafür wird im nächsten Schritt eine bestehende passende Anzeige-Komponente gesucht und wiederverwendet. Andere Profile (z. B. zwei Motoren oder zwei Aktien) sind noch nicht automatisch vergleichbar, weil deren vorhandene Datenadapter bislang keine zwei unabhängigen vollständigen Datensätze liefern.

Die Umsetzung bleibt read-only und ändert weder Design noch Layout. Tests wurden ergänzt, aber noch nicht ausgeführt; ein Laufzeittest auf Mac/iPhone steht aus.


## Sichtbare Vergleichsansicht (04.12.2026)

- Das Ereignis `friday-visual-compared` wird jetzt im Dashboard gerendert.
- Der Länder-Vergleich erscheint als zusätzliche Karte im vorhandenen Seitenbereich des Lagezentrums.
- Angezeigt werden beide Ländernamen und Flaggen, Hauptstadt, Region, Währung, Einwohnerzahl und Luftqualitätsbewertung.
- Jede Zeile kennzeichnet gleiche, unterschiedliche oder nicht verfügbare Angaben. Die Zusammenfassung zeigt Vergleichbarkeit, Anzahl Unterschiede und fehlende Werte.
- Die Anzeige verwendet die bereits vorhandene Panel-Klasse und DOM-Elemente. Es wurden keine CSS-Regeln, Farben, Menüs oder Layout-Strukturen geändert.
- Neue Nicht-Vergleichsaufträge entfernen eine zuvor angezeigte Länder-Vergleichskarte, damit keine alten Ergebnisse stehen bleiben.
- Die Anzeige ist auf Länder-Vergleiche beschränkt. Vergleichsansichten für Fahrzeuge, Motoren und Aktien folgen erst, wenn deren Adapter zwei getrennte Datensätze liefern.
- Automatisierte Browser-/Mac-/iPhone-Tests sind noch nicht ausgeführt.


## Vergleichsqualität – Erweiterung

Der automatische Länder-Vergleich berücksichtigt zusätzlich die im vorhandenen Länderprofil gelieferten Koordinaten (Breiten- und Längengrad). Die Vergleichsanfrage akzeptiert nun auch eine optionale FRIDAY-Anrede sowie höfliche Zusätze wie „bitte“ oder „miteinander“. Die Länderauflösung bleibt bewusst auf eindeutig bekannte Einträge des vorhandenen Länder-Katalogs begrenzt; unbekannte oder mehrdeutige Namen werden nicht geraten. Neue UI-/CSS-Regeln wurden nicht ergänzt.

Die Unit-Testdatei enthält zusätzliche Parserfälle. Die Ausführung der Tests ist in dieser Beitragsrunde noch nicht durch eine Laufzeitumgebung bestätigt.


## Fahrzeugvergleich – erste Datenanbindung

Der automatische Vergleich unterstützt zusätzlich zwei Fahrzeuge, sofern beide mit eindeutigen, unterschiedlichen Namen im eigenen FRIDAY-Fahrzeug-Logbuch eingetragen sind. Verglichen werden vorhandene Verbrauchswerte (l/100 km), Berechnungsstrecke, Reifenhinweis und Wartungstermine einschließlich der hinterlegten Fälligkeitstage. Kennzeichen und Tankhistorie werden nicht ausgegeben. Unbekannte Fahrzeuge werden nicht aus dem Internet erraten; der bestehende Länder-Vergleich bleibt erhalten. Die Anzeige nutzt den vorhandenen Fahrzeugbereich und die vorhandene Panel-Klasse, ohne CSS- oder Layoutänderungen.

Die Laufzeit- und Browserprüfung dieser Erweiterung steht noch aus. Der Beitrag wird nicht automatisch in die installierte FRIDAY-Anwendung übernommen.


## Technischer Vergleich – einheitengesicherte Differenzen (04.12.2026)

- Die strukturierte Vergleichsfunktion kann für numerische Merkmale zusätzlich die Differenz rechts minus links ausgeben.
- Eine Differenz wird nur berechnet, wenn der Aufrufer die Einheit für das Merkmal ausdrücklich angibt und diese auf der begrenzten Liste unterstützter Einheiten steht.
- Die Ausgabe enthält Differenzwert, Einheit und Richtung. Es findet keine automatische Umrechnung zwischen Einheiten statt.
- Bei fehlender Einheit, nichtnumerischen Werten oder nicht unterstützter Einheit bleibt es bei der normalen Statusbewertung; es wird keine Differenz erfunden.
- Der authentifizierte Endpunkt `POST /api/visual-intelligence/compare` nimmt dafür optional `einheiten` entgegen.
- Die Funktion verifiziert nicht selbst die Herkunft der Messwerte. Aufrufer müssen daher weiterhin Quelle, Abrufzeit und Messbedingungen der übergebenen Werte mitliefern bzw. kenntlich machen.
- Zusätzliche Unit-Tests decken gültige Einheiten, fehlende Einheiten und nichtnumerische Werte ab. Die Ausführung der Tests sowie Browser-/Mac-/iPhone-Tests sind noch nicht bestätigt.


## Technische Quellen – parallele Recherche und Herkunftsmetadaten (04.12.2026)

- Werkstatt-Aufträge fragen Sketchfab-Modelltreffer und NASA Technical Reports jetzt parallel ab, statt die Modell- und Forschungsabfrage nacheinander auszuführen.
- Bei ausdrücklich material-/werkstoffbezogenen Anfragen kommt PubChem als zusätzliche Stoffdatenquelle hinzu.
- Sketchfab-Ergebnisse übernehmen, soweit vom Anbieter geliefert, Modell-ID, Flächenzahl, Urheber, Lizenz und Veröffentlichungsdatum.
- NASA-Treffer übernehmen, soweit verfügbar, Bericht-ID und Veröffentlichungsdatum.
- Die vorhandene Ergebnisansicht zeigt Veröffentlichungsdatum, Modellflächenzahl und Urheber zusätzlich zu Quelle, Beschreibung, Lizenz/Metadaten und Abrufzeit.
- Die Datenquellenstatus werden getrennt zurückgegeben. Ein Fehler einer Quelle verhindert nicht die Ergebnisse der anderen.
- Wichtige fachliche Grenze: Eine Polygon-/Flächenzahl ist keine technische Leistungsangabe. NASA-Berichte sind Forschungsquellen, keine automatisch validierten Bauteilspezifikationen. PubChem-Stoffdaten sind keine Werkstofffreigabe. Maße, Belastbarkeit, Drehmoment, Temperaturgrenzen oder Wirkungsgrade werden nicht aus Modellnamen oder Abstracts abgeleitet.
- Es wurden keine CSS-, Farb-, Layout- oder Menüänderungen vorgenommen. Laufzeit- und Browserprüfung stehen noch aus.


## Technische Kennwerte aus Quellentexten (04.12.2026)

- Neue zustandsfreie Funktion `extrahiereTechnischeKennwerte` erkennt ausschließlich explizit beschriftete Zahlenwerte mit passender Einheit: Leistung, Drehmoment, Drehzahl, Masse/Gewicht, Länge, Breite, Höhe, Durchmesser, Druck, Temperatur, Wirkungsgrad, Spannung und Strom.
- Unbeschriftete Zahlen, nichtnumerische Werte, übergroße Zahlen und nicht erlaubte Quellen-URLs werden verworfen.
- Jeder Treffer enthält Feld, Zahlenwert, Originaleinheit, den passenden Textkontext, Quellenname und HTTP(S)-Quellenlink.
- NASA-NTRS-Abstracts werden als Recherchetexte ausgewertet. Erkannte Werte sind ausdrücklich als „Hinweis aus Abstract, nicht verifiziert“ markiert und in der Ergebnisansicht mit Textbeleg angezeigt.
- Diese erste Stufe liest noch keine PDF-Volltexte und verbindet noch keine Hersteller-Dokumenten-APIs. Ein Abstract-Hinweis ist keine bestätigte Spezifikation und darf nicht als Grundlage für Konstruktion, Dimensionierung oder Sicherheitsentscheidungen verwendet werden.
- Tests ergänzen beschriftete Werte, Einheiten, Quellenbelege, unbeschriftete Zahlen und URL-Validierung. Ausführung der Tests sowie Laufzeit-/Browserprüfung bleiben offen.
- Keine CSS-, Layout-, Farb- oder Menüänderungen.


## Dokumentauswertung mit Seitenbelegen (04.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/visual-intelligence/extract-document` verarbeitet Text, den ein lokaler PDF-/OCR-Schritt bereits extrahiert hat.
- Unterstützt einen einzelnen Textabschnitt oder bis zu 80 Seitenabschnitte; maximal 80.000 Zeichen insgesamt. Jeder Kennwert erhält die konkrete Seitenzahl und den Dokumenttitel.
- Ergebnis enthält erkannte Werte, Quellenangaben, Textkontext, geprüfte Seiten-/Zeichenanzahl und eine Liste der erwarteten, aber im übergebenen Text nicht gefundenen Kennwertfelder.
- Der Endpunkt lädt keine fremden URLs herunter und akzeptiert keine PDF-URL als Ersatz für den Dokumentinhalt. Das vermeidet einen offenen URL-Proxy und verhindert vorgetäuschte PDF-Auswertung.
- Der lokale PDF-/OCR-Extraktor ist noch nicht angebunden. Aktuell muss der Client den extrahierten Text seitenweise übergeben. Die vorhandene Dashboard-Ausgabe kann diese Ergebnisse über das Ereignis `friday-visual-collected` im Werkstattbereich darstellen.
- Fehlende Felder bedeuten nur „im gelieferten Text nicht gefunden“ und nicht, dass die technische Eigenschaft beim Produkt nicht existiert.
- Parser-Tests prüfen die Zuordnung von Dokumenttitel, Seitenzahl und Quellenlink. Route- und PDF-Integrationstests bleiben offen.
- Keine CSS-, Layout-, Farb- oder Menüänderungen.

- Die Dokumentauswertung weist mehr als 80 Seiten pro Anfrage zurück, statt Seiten stillschweigend abzuschneiden. Die Ergebnisansicht listet nicht gefundene Kennwertfelder als „im übergebenen Text nicht gefunden“ auf; daraus wird ausdrücklich keine Aussage über das Produkt abgeleitet.
- Der Browser-Adapter stellt `window.FridayVisualIntelligence.dokumentTextAuswerten(...)` bereit. Ein später angebundener lokaler PDF-/OCR-Extraktor kann damit seitenweise extrahierten Text authentifiziert an FRIDAY übergeben; das Ergebnis wird über das bestehende Visual-Intelligence-Ereignis im Werkstattbereich angezeigt.

 
## Lokaler PDF- und OCR-Extraktor für den Mac (04.12.2026)

- Neuer Swift-Extraktor unter `friday-original/mac-agent/document-extractor.swift`: nutzt Apples PDFKit für eingebetteten PDF-Text und Vision für OCR bei bildbasierten Seiten.
- Der Mac-Agent erhält die Aktion `dokument_pdf_auswerten`. Sie akzeptiert ausschließlich PDFs, die zuvor über Fridays Dateisuche gefunden wurden; beliebige Pfade aus Chat-Eingaben werden nicht direkt geöffnet.
- Die Verarbeitung läuft lokal auf dem Mac. Der Extraktor führt keine Netzwerkaufrufe aus und lädt weder PDF noch OCR-Text hoch.
- Grenzen: maximal 50 MB, 80 Seiten, 5.000 Zeichen pro Seite und 80.000 Zeichen insgesamt. Ergebnisse enthalten Dokumentname, Seitenzahl, Text, Extraktionsmethode und geprüfte Zeichenanzahl.
- Seiten mit ausreichend eingebettetem Text werden mit PDFKit gelesen; Seiten ohne ausreichenden Text werden mit Vision OCR (Deutsch/Englisch, Qualitätsmodus „accurate“) erkannt.
- OCR kann Zahlen, Dezimaltrennzeichen, Einheiten oder Tabellen falsch lesen. Ergebnisse müssen anhand der Originalseite geprüft werden und sind kein bestätigter technischer Nachweis.
- Die Agent-Aktion gibt strukturierte Daten an den Server zurück. Der neue authentifizierte Mac-Agent-Endpunkt leitet die Seiten automatisch an dieselbe technische Dokumentenanalyse weiter; die Dashboard-Methode `dokumentPDFAuswerten(datei)` zeigt das Ergebnis im vorhandenen Werkstattbereich.
- Die Swift-Ausführung konnte in dieser Umgebung nicht auf macOS getestet werden. macOS-Laufzeit-, OCR-Qualitäts- und Ende-zu-Ende-Tests stehen aus.
- Keine CSS-, Layout-, Farb- oder Menüänderungen.

## Automatische Mac-Agent-Übergabe (04.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/visual-intelligence/extract-local-pdf`: sendet die Aktion `dokument_pdf_auswerten` über den vorhandenen Agent-Hub an den verbundenen Mac.
- Die Antwortseiten werden serverseitig durch dieselbe Kennwertanalyse wie manuell übergebener Text geleitet; Ergebnis enthält Extraktionsmethode und OCR-Prüfhinweis.
- Die Dashboard-API `window.FridayVisualIntelligence.dokumentPDFAuswerten(datei)` ruft den Endpunkt auf und dispatcht das bestehende `friday-visual-collected`-Ereignis. Damit wird die vorhandene Werkstatt-Ergebnisansicht verwendet; es wurde keine Oberfläche oder CSS ergänzt.
- `datei` muss der exakte Pfad einer zuvor durch `find_file` gefundenen PDF sein. Der Mac-Agent prüft die gespeicherte Fundliste erneut. Der Server erhält nur Text und Metadaten, niemals die PDF-Datei selbst.
- Ende-zu-Ende-Test auf einem echten verbundenen Mac steht weiterhin aus.

## PDF-Suche direkt über den Mac-Agenten (04.12.2026)

- Der Endpunkt `POST /api/visual-intelligence/extract-local-pdf` akzeptiert zusätzlich `suche`: Der Mac-Agent nutzt seine vorhandene Spotlight-Dateisuche (`find_file`) und filtert auf PDF-Dateien.
- Bei genau einem PDF-Treffer wird lokal extrahiert und direkt analysiert. Bei mehreren Treffern liefert die API eine Kandidatenliste mit HTTP 409 zur bewussten Auswahl; es wird nicht willkürlich eine Datei gewählt.
- Dashboard-Methode `window.FridayVisualIntelligence.dokumentPDFSuchenUndAuswerten(suchtext)` startet Suche und Auswertung. Bei mehreren Treffern liefert sie die Auswahlkandidaten zurück; anschließend kann der genaue Pfad mit `dokumentPDFAuswerten(datei)` ausgewertet werden.
- Es wird kein PDF automatisch geöffnet, hochgeladen oder extern übertragen.

## Chat- und Sprachsteuerung für lokale PDF-Auswertung (04.12.2026)

- Die authentifizierte `POST /api/chat`-Route erkennt ausdrücklich formulierte PDF-Aufträge, wenn PDF und eine Such-/Lese-/Analyseaktion im Auftrag vorkommen.
- Bei Offline-Mac-Agent, keinem Treffer oder mehreren Treffern antwortet FRIDAY mit einem verständlichen Status. Bei mehreren Treffern fordert sie eine eindeutige Auswahl an und analysiert noch kein Dokument.
- Bei genau einem PDF-Treffer wird die Datei lokal über die vorhandene Agent-Aktion extrahiert und direkt mit der technischen Kennwertanalyse ausgewertet.
- Das Chat-Ergebnis enthält `pdfResult`; das Dashboard dispatcht es an das vorhandene `friday-visual-collected`-Ereignis. Die vorhandene Werkstattansicht stellt die Daten dar.
- Die Erkennung ist absichtlich eng: ein bloßes Erwähnen von PDF startet keine Dateisuche. Es muss zusätzlich ein ausdrücklicher Such-, Lese- oder Analysebefehl vorliegen.
- Noch offen: Auswahl eines konkreten Treffers per Folgeauftrag als eigener strukturierter Auswahlfluss; aktuell werden mehrere Treffer angezeigt und der Nutzer muss den genauen Dateinamen erneut nennen.
- Die Intent-Erkennung ist als zustandsfreie Funktion `erkennePdfAuftrag()` gekapselt und durch Unit-Tests abgesichert: PDF-Erwähnung allein löst keine Suche aus; Suchtext wird aus typischen deutschen Anreden und Füllwörtern bereinigt.

## Folgeauswahl für mehrere PDFs (04.12.2026)

- Mehrere Treffer werden pro angemeldetem Authorization-Token in einer begrenzten In-Memory-Sitzung (maximal 50 Sitzungen) für 10 Minuten gehalten.
- Die Folgeantwort kann eine Nummer (zum Beispiel „Nummer 2“) oder einen eindeutigen Dateinamen enthalten. Doppelte Dateinamen werden nicht automatisch ausgewählt.
- Nach erfolgreicher Auswahl wird der genaue zuvor gefundene Pfad an den lokalen Mac-Extraktor übergeben. Ungültige Nummern lösen eine erneute Auswahlaufforderung aus.
- Der Sitzungszustand ist flüchtig und geht bei einem Serverneustart verloren; es werden keine Pfade dauerhaft gespeichert.
- Die Auswahlfunktion besitzt Unit-Tests für Nummer, Dateiname, ungültige Auswahl und mehrdeutige Dateinamen.


## PDF-Folgeauswahl: Abbrechen und Sitzungsschutz

- Eine offene Mehrfachtreffer-Auswahl kann ausdrücklich mit „Abbrechen“, „Auswahl abbrechen“, „Stopp“ oder „Doch nicht“ beendet werden. FRIDAY bestätigt, dass keine Datei geöffnet oder ausgewertet wurde.
- Normale Korrekturen wie „Nein, ich meinte …“ werden nicht als Abbruch missverstanden.
- Auswahl-Sitzungen bleiben auf zehn Minuten begrenzt; abgelaufene Einträge werden bei Chat-Anfragen bereinigt.
- Der Sitzungsschlüssel ist ein SHA-256-Hash des Authentifizierungs-Headers. Das eigentliche Bearer-Token wird nicht als Schlüssel in der Auswahltabelle gehalten.
- Suchtreffer werden vor Anzeige bereinigt, dedupliziert und auf zehn PDFs begrenzt.
- Unit-Test ergänzt für Abbruchbefehle und die Abgrenzung zu normalen Korrekturen. Die tatsächliche Testausführung muss separat erfolgen.


## Gruppierte technische Dokumentenauswertung (04.12.2026)

- Dokumentkennwerte werden zusätzlich in Kategorien gruppiert (z. B. Leistung, Drehmoment, Drehzahl, Maße, Druck, Temperatur und elektrische Werte). Die bisherige flache Kennwertliste bleibt aus Kompatibilitätsgründen erhalten.
- Jede Gruppierung führt die Originalwerte, Einheit, Dokument, Seite, Quellenname und Textkontext weiter. Doppelte identische Treffer auf derselben Dokumentseite werden innerhalb der Gruppe zusammengeführt.
- Seitenlisten werden je Kategorie sortiert ausgegeben. Werte aus unterschiedlichen Seiten oder Dokumenten werden nicht zusammengezogen.
- Die Gruppierung ist keine automatische Einheitenumrechnung und keine technische Freigabe. Unterschiedliche Einheiten bleiben getrennt; die Belege müssen am Originaldokument geprüft werden.
- Unit-Test ergänzt für Gruppierung, Duplikatbehandlung, Seitenbelege und ungültige Feldnamen. Ausführung der Tests und Mac-End-to-End-Test bleiben offen.
- Keine CSS-, Layout-, Farb- oder Menüänderungen.


## Technischer Dokumentenvergleich (04.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/visual-intelligence/compare-documents` vergleicht zwei bereits ausgewertete Dokumentanalysen. Er sucht keine Dateien und lädt keine PDFs hoch.
- Kategorien werden gegenübergestellt; Status: gleich, unterschiedlich oder nicht verfügbar. Werte behalten Dokumentname, Einheit, Seitenzahl, Quelle und Textkontext.
- Eine numerische Differenz wird nur ausgewiesen, wenn pro Seite genau ein Zahlenwert derselben Kategorie vorliegt und beide dieselbe Einheit haben. Es findet keine automatische Einheitenumrechnung statt.
- Mehrfachwerte bleiben als Listen sichtbar und werden nicht willkürlich zu einem Einzelwert verdichtet. Je Dokument maximal 2.400 Belege.
- Unit-Test ergänzt für Seitenbelege, fehlende Werte und Einheiten-Sperre. Testausführung und Mac-End-to-End-Test sind noch offen.


## Technische Auffälligkeitsprüfung (05.12.2026)

- Dokumentauswertung markiert jetzt widersprüchliche Angaben derselben Kategorie, gemischte Einheiten, negative Werte bei nicht-negativen technischen Größen sowie Wirkungsgrad-Prozentwerte außerhalb 0–100.
- Jede Meldung enthält die Originalwerte, Dokument-/Seitenbelege und Textkontext. Die Prüfung erfindet keine herstellerspezifischen Grenzwerte und nennt Auffälligkeiten ausdrücklich nur als Prüfhinweise, nicht als Diagnose oder Sicherheitsfreigabe.
- Negative Temperaturen werden nicht pauschal als Fehler gewertet. Gemischte Einheiten werden nicht umgerechnet.
- Unit-Test ergänzt. Testausführung sowie Mac-/OCR-End-to-End-Prüfung stehen noch aus.


## Technischer Dokumentbericht (05.12.2026)

- Die PDF-/Textauswertung liefert zusätzlich einen strukturierten Kurzbericht mit erkannten Kategorien, Beleganzahl, Prüfhinweisen und konkreten Rückfragen.
- Rückfragen werden ausschließlich aus vorhandenen Auffälligkeitstypen abgeleitet (Einheitenmix, widersprüchliche Angaben, Prozentbereich, negatives Vorzeichen) und enthalten die dazugehörigen Belege.
- Nicht erkannte Kategorien werden ausdrücklich als „nicht erkannt“ gekennzeichnet. Das bedeutet weder, dass Angaben fehlen müssen, noch dass ein Fehler vorliegt; Pflichtangaben hängen vom konkreten Bauteil und Einsatzzweck ab.
- Keine Sicherheitsfreigabe, Defektdiagnose oder erfundene Herstellergrenzwerte. Originaldokument und Herstellerunterlagen bleiben maßgeblich.
- Unit-Test ergänzt. Ausführung der Tests und Mac-/OCR-Praxistest sind noch offen.


## Technisches Prüfprotokoll (05.12.2026)

- Der strukturierte Bericht enthält nun ein zusammenhängendes, vorläufiges Prüfprotokoll: Extraktionsumfang (Seiten/Zeichen/Methode), alle erkannten Kennwerte mit Originalkontext und Seitenbeleg, Auffälligkeiten samt Belegen, Rückfragen und nicht erkannte Kategorien.
- Das Protokoll kennzeichnet ausdrücklich seinen begrenzten Prüfumfang. Es ist keine vollständige technische Validierung und ersetzt weder Originalunterlagen noch Herstellerfreigaben.
- Ein zusätzlicher Unit-Test prüft die Protokollstruktur und die Erhaltung der Seiten- und Textbelege. Testausführung sowie Mac-/OCR-Praxistest bleiben offen.


## Dokumentübergreifende technische Gesamtübersicht (05.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/visual-intelligence/overview-documents`: verarbeitet ausschließlich zuvor ausgewertete Dokumentobjekte; keine Dateisuche, kein Upload und kein Öffnen von Dateien.
- Unterstützt 2 bis 20 Dokumentanalysen, maximal 2.400 Kennwertbelege pro Dokument und 4.800 insgesamt. Es werden nur bekannte technische Kategorien und endliche Zahlenwerte übernommen.
- Führt Messwerte nach Kategorien zusammen und erhält Dokument-, Seiten-, Quellen- und Kontextbelege.
- Dokumentübergreifende Abweichungen werden als manuelle Prüfhinweise gekennzeichnet. Unterschiedliche Varianten, Baujahre oder Betriebsbedingungen können Unterschiede erklären; kein automatischer Fehlerbefund.
- Keine Einheitenumrechnung, keine automatische Gleichsetzung von Modellen und keine Sicherheitsfreigabe. Zwei Unit-Tests ergänzt; Ausführung und Mac-End-to-End-Test bleiben offen.


### Dokument-Kategorien-Matrix (05.12.2026)

- Die Gesamtübersicht enthält zusätzlich eine Matrix je technischer Kategorie und Quelldokument.
- Für jedes Dokument wird pro gefundener Kategorie der Status `gefunden` oder `nicht-erkannt` ausgegeben; vorhandene Werte behalten Einheit, Seite, Quelle und Textkontext.
- `nicht-erkannt` bedeutet ausschließlich, dass die Kategorie in den übergebenen extrahierten Kennwerten nicht gefunden wurde. Es ist keine Aussage über Vollständigkeit des Originals oder eine erforderliche Pflichtangabe.
- Zusätzlicher Unit-Test für Matrixstatus und Seitenbelege. Testausführung und Mac-End-to-End-Test bleiben offen.


### Technische Versions- und Änderungsanalyse (05.12.2026)

- Die dokumentübergreifende Übersicht weist je Kennwert aus, ob sich ein Wert zwischen Dokumenten unterscheidet oder gleich bleibt.
- Eine chronologische Reihenfolge wird ausschließlich bei expliziten, kalendergültigen ISO-Datumsangaben (`YYYY-MM-DD`) in `dokumentDatum` und eindeutigen Datumswerten verwendet. Sonst bleibt die Eingabereihenfolge ausdrücklich unbestätigt.
- Optionale Metadaten `version`, `modell`, `baujahr` und `dokumentDatum` werden nur übernommen, wenn sie im Dokumentanalyseobjekt ausdrücklich vorliegen.
- Ein numerisches Delta wird nur bei genau einem Wert je Vergleichsseite und identischer Einheit berechnet. Keine automatische Umrechnung oder Gleichsetzung von Modellen.
- Zwei Unit-Tests ergänzen Datumssortierung, Differenzberechnung und Schutz vor erfundener Chronologie.


### Technische Ursachen-Hypothesen und Prüfschritte (05.12.2026)

- Einzel-Dokumentberichte und dokumentübergreifende Gesamtübersichten ergänzen bekannte Prüfhinweise um mögliche Erklärungen und konkrete Prüfschritte.
- Für Einheitenmix, unterschiedliche Angaben, negative Werte und auffällige Prozentwerte werden mögliche Ursachen zur manuellen Prüfung ausgegeben.
- Hypothesen erhalten keine Wahrscheinlichkeitswerte und werden ausdrücklich nicht als festgestellte Ursache oder Defekt-Diagnose ausgegeben.
- Unbekannte Prüfhinweistypen führen nur zu allgemeinen Beleg- und Quellenprüfungen, nicht zu erfundenen Ursachen.
- Die Gesamtübersicht liefert technischePruefhinweise und ursachenanalyse; der Einzelbericht enthält ebenfalls ursachenanalyse.
- Drei Unit-Tests ergänzen Hypothesen, Belegübernahme, unbekannte Typen und Begrenzungen. Ausführung und Mac-End-to-End-Test bleiben offen.


### Technische Prüfliste für die manuelle Nachprüfung (05.12.2026)

- Die technische Gesamtübersicht enthält zusätzlich `pruefcheckliste`; alternativ stellt `POST /api/visual-intelligence/inspection-checklist` eine Liste aus zuvor ermittelten Prüfhinweisen bereit.
- Jeder Punkt enthält einen offenen Status, konkrete Quellen-/Originalseiten-Prüfschritte und die verfügbaren Dokument-, Seiten-, Einheiten- und Kontextbelege.
- Unbekannte Prüfhinweistypen erhalten nur allgemeine Quellenprüfschritte. Es werden keine Ursachen, Gefährdungsstufen oder Prioritäten erfunden.
- Die Liste ist eine Arbeitshilfe zur Dokumentenprüfung, keine Reparaturanweisung, Defektdiagnose, Gefährdungsbeurteilung oder Betriebsfreigabe.
- Zwei Unit-Tests ergänzen leere/ungültige Eingaben, Begrenzung auf 80 Punkte und Belegerhalt. Ausführung der Tests und Mac-/OCR-Praxistest bleiben offen.
- Keine CSS-, Layout-, Farb- oder Menüänderungen.
