# FRIDAY Markt-Radar – Beitrag


## Marktanalyse-Ausbau: Schnellscan und Kennzahlenansicht (05.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/marktplus/schnellscan` nimmt bis zu 12 Marktkürzel entgegen.
- Bis zu vier Märkte werden parallel analysiert. Bestehender Kurscache und laufende Anfrage-Deduplizierung werden weiterverwendet.
- Pro Markt kommen Kurs, Quelle und Datenzeit, Tages-/Monats-/Jahresveränderung, Trend, RSI, gleitende Durchschnitte, annualisierte Schwankung, maximaler Rückgang, 52-Wochen-Spanne und Sparkline-Daten zurück.
- Ein technischer Vergleichswert von 0 bis 100 gewichtet Trend (35 %), RSI-Neutralität (25 %), 52-Wochen-Lage (15 %) und Monatsmomentum (25 %). Das ist ausdrücklich kein Kaufsignal, keine Renditewahrscheinlichkeit und keine Anlageempfehlung.
- Die Antwort enthält sortierbare Kennzahlen und Sparkline-Werte für eine visuelle Werteansicht. Es wurden keine CSS-/Layout-/Farbänderungen vorgenommen.
- Papierhandel wird nicht als Voraussetzung für den Ausbau verwendet. Bereits vorhandene Papierdepot-Funktionen werden in diesem Schritt nicht gelöscht, bevor ihre Verbindungen und Datenabhängigkeiten geprüft sind.
- Revolut-X-Echtgeldorders bleiben derzeit technisch gesperrt. Ein Schnellscan ist keine Orderfreigabe. Vor einer Freigabe müssen unter anderem Live-Kursprüfung, Handelslimits, verfügbare Guthaben, Gebühren/Spread, Mindestmengen, Rundung, Idempotenz, Abbruchpfad und Ende-zu-Ende-Tests geprüft werden.


## Darstellung im bestehenden Traden-Fenster (05.12.2026)

- Die vorhandene Markt-Radar-Plus-Ansicht erhält eine Schaltfläche „Schnellscan“.
- Der Scan wertet DAX, S&P 500, Apple, NVIDIA, Gold, Bitcoin und EUR/USD aus und zeigt die erfolgreichen Ergebnisse nach technischem Vergleichswert sortiert in den vorhandenen Kennzahlen-Kacheln mit Mini-Verlauf.
- Es wird kein neues Dashboard-Layout eingeführt und keine bestehende CSS-Datei verändert. Die Anzeige verwendet die bereits vorhandenen Kachel- und Sparkline-Stile.
- Die bestehende Traden-Übersicht arbeitet mit Revolut-X-Kontostand und echten Positionen. Deshalb werden diese Bereiche nicht als Spielgeld behandelt oder entfernt. Eine gesonderte Papierdepot-Funktion muss vor einer Entfernung eindeutig lokalisiert werden, damit keine echten Handelsfunktionen oder historischen Daten beschädigt werden.


## Erweiterte Schnellscan-Werte (05.12.2026)

- Jede Markt-Kachel zeigt zusätzlich aktuellen Kurs mit Währung, Monatsveränderung, RSI 14, annualisierte Schwankung, maximalen Rückgang sowie 52-Wochen-Tief/-Hoch.
- Kursquelle und Datenzeit werden pro Markt angezeigt, sofern der Datenanbieter diese Felder liefert.
- Kennzahlen ohne gültigen Messwert werden als nicht verfügbar dargestellt; es werden keine Werte geschätzt.
- Die bestehende Kachelgestaltung wird wiederverwendet; keine CSS- oder Layoutänderung.


## Relativer Marktvergleich (05.12.2026)

- Erfolgreich geladene Märkte erhalten einen Rang innerhalb genau dieses Scans.
- Zusätzlich wird der Durchschnitt der technischen Vergleichswerte des aktuellen Scans berechnet; jede Kachel zeigt ihren Abstand zu diesem Durchschnitt.
- Die Score-Aufschlüsselung zeigt die vier gewichteten Bestandteile: Trend, RSI-Neutralität, 52-Wochen-Lage und Monatsmomentum.
- Der Rang ist kein marktübergreifendes Qualitätsurteil und der Durchschnitt keine Prognose. Ergebnisse gelten nur für die in diesem Scan erfolgreich geladenen Symbole.


## Historischer Prognose-Rückblick (05.12.2026)

- Der Walk-forward-Rückblick prüft an historischen Zeitpunkten eine einfache Regel: Kursentwicklung der vorherigen 60 Kurspunkte als Richtungshinweis für den gewählten Prognosehorizont.
- Für jeden Prüfzeitpunkt werden ausschließlich bis dahin bekannte Kurse für die Regel verwendet; das Ergebnis wird erst nach dem Horizont gemessen.
- Zusätzlich zur Trefferquote werden eine Mehrheitsrichtungs-Referenz, deren Abstand, Treffer für Aufwärts-/Abwärtsphasen sowie ein ausgewogenes Treffermaß ausgegeben.
- Prüfzeiträume können sich überlappen und sind daher keine unabhängigen Stichproben. Gebühren, Spreads, Steuern, Ausführung und Portfolioergebnisse werden nicht simuliert. Historische Treffer sind keine Prognose zukünftiger Treffer und kein Handelssignal.
- Die Prognoseansicht zeigt diese Kennzahlen beim Laden einer Prognose; sie verändert weder die Handelsfreigabe noch führt sie Orders aus.


## Kursdaten-Qualitätsprüfung (05.12.2026)

- Der Schnellscan prüft Kurswert, Mindestanzahl historischer Punkte, gültige und streng aufsteigende Zeit-/Kurswerte sowie den Zeitstempel der letzten Aktualisierung.
- Zwischengespeicherte Ersatzdaten und deutlich veraltete oder zeitlich auffällige Daten werden als nicht vergleichbar markiert.
- Altersgrenzen sind bewusst großzügig, damit Wochenenden und handelsfreie Tage nicht vorschnell als Fehler gelten: Krypto 36 Stunden, Devisen 120 Stunden, übrige Märkte 168 Stunden.
- Märkte mit blockierendem Datenhinweis bleiben sichtbar, erhalten aber keinen Rang und fließen nicht in Scan-Mittelwert oder relative Abstände ein.
- Die Prüfung ist eine Basis-Plausibilitätsprüfung und garantiert weder Richtigkeit noch Vollständigkeit des Datenanbieters.


## Nachrichten- und Ereigniskontext (05.12.2026)

- Beim Öffnen eines Marktes lädt FRIDAY zusätzlich bis zu acht passende öffentliche Schlagzeilen aus Google News RSS für die letzten sieben Tage; die Ansicht kann über „Ereignisse“ erneut geladen werden.
- Angezeigt werden Titel, Quelle, Veröffentlichungsdatum (sofern vorhanden), Abrufzeit und ein Link zur Originalmeldung.
- Die Zuordnung ist eine textbasierte Suche nach dem Markt-/Unternehmensnamen. Sie ist ein Recherchehinweis, keine bestätigte Unternehmenszuordnung und kein Nachweis einer Ursache für Kursbewegungen.
- Ergebnisse werden zehn Minuten zwischengespeichert. Bei einem Quellenfehler werden vorhandene Cache-Ergebnisse als möglicherweise veraltet gekennzeichnet; ohne Cache wird ein Fehlerstatus statt erfundener Meldungen angezeigt.
- Neuer freigabegeschützter Lese-Endpunkt: `GET /api/marktplus/nachrichten?symbol=AAPL&limit=8`. Keine Orders, keine Handelsaktionen und keine automatische Anlageempfehlung.
- Die bestehende Markt-Radar-Oberfläche wird nur um einen Ereignisbereich im vorhandenen Fenster ergänzt; keine CSS-Datei und keine bestehenden Farben oder Layoutregeln werden geändert.

- Nachbesserung: Bei Währungspaaren verwendet die Suche zusätzlich die beiden ISO-Währungscodes (z. B. EUR USD) und den Wechselkurs-Kontext. So hängt die Suche nicht nur an einer sprachlichen Bezeichnung wie „Euro → US-Dollar“.


## Gemeinsame Kurs- und Nachrichten-Zeitleiste (05.12.2026)

- Veröffentlichungszeitpunkte der geladenen Nachrichten werden in das bestehende Kursdiagramm eingeblendet, sofern sie innerhalb des aktuell sichtbaren Kurszeitraums liegen.
- Jede Zeitmarke erhält eine Nummer, die derselben nummerierten Meldung im Nachrichtenbereich entspricht. Die senkrechte Markierung zeigt den Veröffentlichungszeitpunkt; der Punkt liegt am zeitlich nächstgelegenen vorhandenen Kurswert.
- Meldungen ohne gültiges Veröffentlichungsdatum bleiben als Artikel sichtbar, erhalten aber keine Diagramm-Markierung.
- Beim Wechsel des Marktes werden alte Zeitmarken verworfen. Bei Auswahl eines anderen Kurszeitraums wird die Zuordnung anhand des sichtbaren Zeitfensters neu dargestellt.
- Die Darstellung zeigt zeitliche Nähe, keine Kausalität. Bei Tages- oder Wochenansichten können ältere Meldungen außerhalb des sichtbaren Fensters liegen.
- Bestehendes Diagramm wird funktional erweitert; keine CSS-Regeln, Farben, Menüs oder Layoutbereiche geändert.

## Gemeinsame Kurs- und Nachrichten-Chronologie erweitert (05.12.2026)

- Unterhalb des Ereigniskontexts zeigt FRIDAY eine gemeinsame, chronologisch sortierte Liste aus Kursmesspunkten und datierten Nachrichten.
- Bis zu zehn gleichmäßig verteilte Messpunkte stammen direkt aus dem aktuell geladenen Kursverlauf; es werden keine Kurswerte oder Zeitstempel erfunden.
- Nachrichten werden nur dann in die Chronologie aufgenommen, wenn ein gültiger Veröffentlichungszeitpunkt vorliegt. Nicht datierte Meldungen bleiben in der separaten Meldungsliste sichtbar.
- Kursmesspunkte zeigen Kursquelle und Währung; Nachrichten zeigen Veröffentlichungszeit, Quelle und – sofern vorhanden – den sicheren HTTPS-Artikel-Link.
- Die Darstellung kennzeichnet beide Eintragstypen getrennt und weist ausdrücklich darauf hin, dass zeitliche Reihenfolge keine Ursache-Wirkung-Beziehung belegt.
- Es wurden keine CSS-Regeln, Farben, Menüs oder Layoutbereiche geändert. Die bestehende Ereignisansicht wurde funktional ergänzt.

## Auffällige Kursbewegungen mit Nachrichten-Zeitfenstern (05.12.2026)

- Die Marktansicht prüft aufeinanderfolgende echte Schlusskursmesspunkte des ausgewählten Zeitraums auf ungewöhnlich große prozentuale Bewegungen.
- Die statistische Schwelle nutzt Median und MAD der absoluten Intervallrenditen sowie eine offengelegte Mindestschwelle je ausgewähltem Zeitraum. Die größten fünf Treffer werden angezeigt.
- Zu jedem Treffer werden öffentliche Schlagzeilen innerhalb eines Zeitfensters eingeblendet: ±2 Stunden (1T), ±6 Stunden (1W), ±12 Stunden (1M), sonst ±24 Stunden.
- Wenn keine passende datierte Meldung vorliegt, wird das ausdrücklich angezeigt. Es werden weder Kursdaten noch Ereignisse ergänzt oder geschätzt.
- Die Erkennung ist ein heuristischer Recherchefilter, kein validiertes Handelssignal und keine Kausalitätsanalyse. Unterschiedliche Handelszeiten, Datenintervalle, illiquide Märkte und Datenlücken können Treffer beeinflussen.
- Keine CSS-, Farb-, Layout- oder Menüänderung. Keine Orders oder automatischen Handelsaktionen.
- Browser-/Laufzeittests der neuen Ausreißeranzeige stehen noch aus.

## Ungewöhnliches Handelsvolumen mit Kurs- und Nachrichtenkontext (05.12.2026)

- Die Marktansicht prüft Volumenmesspunkte gegen den Median der bis zu 20 vorherigen positiven Volumenwerte.
- Ein Hinweis wird ab mindestens dem Dreifachen des Referenzmedians erzeugt; maximal fünf Spitzen werden nach Stärke sortiert angezeigt.
- Die Anzeige ergänzt den Kurs im selben Intervall und datierte Schlagzeilen im bereits ausgewählten Nachrichten-Zeitfenster.
- Nur positive, tatsächlich gelieferte Volumenwerte werden berücksichtigt. Quellen ohne Volumenangaben (insbesondere EZB-/Frankfurter-FX-Referenzkurse mit Volumen=0) werden ausdrücklich nicht als Volumensignal interpretiert.
- Volumenspitzen sind ein Recherchehinweis, kein Kaufsignal. Volumenwerte können je nach Quelle/Instrument unterschiedliche Einheiten haben; kompakte Zahlen dienen nur der Lesbarkeit.
- Keine CSS-, Farb-, Layout- oder Menüänderung. Keine Orders und keine automatische Handelsaktion.
- Laufzeit-/Browserprüfung der neuen Volumenansicht steht noch aus.

## Erklärbare kombinierte Marktlage im Schnellscan (05.12.2026)

- Jede Scan-Karte erhält eine textliche Marktlage: POSITIV, NEGATIV, GEMISCHT oder DATEN PRÜFEN.
- Die Richtung wird nur dann positiv/negativ genannt, wenn langfristiger Trend und Monatsbewegung übereinstimmen und der bestehende technische Vergleichswert die passende Mindestschwelle erreicht. Andernfalls bleibt die Lage GEMISCHT.
- Volatilität wird separat als normal, erhöht, sehr hoch oder nicht verfügbar ausgewiesen; sie verändert nicht künstlich die Richtungsangabe.
- Das letzte positive Volumen wird mit dem Median von bis zu 20 vorherigen positiven Volumenmesspunkten verglichen. Mindestens acht historische Messpunkte sind erforderlich. Eine Spitze ab 3× Median erscheint als Warnhinweis.
- Zusätzliche Hinweise können RSI-Extrembereiche, starke historische Rückgänge und Volumenspitzen benennen.
- Daten, die die vorhandene Vergleichbarkeitsprüfung nicht bestehen, erhalten „DATEN PRÜFEN“ statt einer Richtungsampel.
- Die Einordnung ist ein erklärbarer Messwert-Kontext, keine Prognose und kein Kauf-/Verkaufssignal. Volumen und Volatilität sind je nach Anlageklasse und Quelle nur eingeschränkt vergleichbar.
- Keine CSS-, Farb-, Layout- oder Menüänderung. Keine Orders und keine automatische Handelsaktion.
- Laufzeit-/Browser- und Marktdatenprüfungen stehen noch aus.

## Automatische Frühwarnungen der Markt-Wache (05.12.2026)

- Die bestehende Markt-Wache erhält zwei zusätzliche Hinweise je beobachtetem Markt: ungewöhnlich starke Tagesbewegung und RSI-Extrembereich.
- Kursausreißer: letzte Tagesrendite wird mit den 20 vorherigen Tagesrenditen verglichen; Warnschwelle ist das Dreifache ihres Median-Betrags, mindestens jedoch 2 %. Es wird pro Tag und Richtung höchstens ein neuer Hinweis erzeugt.
- RSI: Warnhinweis ab 75 bzw. bei 25 oder darunter, pro Tag und Extremzone höchstens einmal. Die Anzeige beschreibt nur einen technischen Extrembereich.
- Bestehende Preis-Marken, Tagesbewegungsschwellen, 52-Wochen-Hoch/-Tief, Intervallsteuerung und Benachrichtigungseinstellungen bleiben erhalten.
- Die Frühwarnungen sind keine Vorhersage, keine Kauf-/Verkaufsempfehlung und lösen keine Order aus. Kurslücken, Datenintervalle und verzögerte Quellen können Warnungen beeinflussen.
- Keine Änderung am Dashboard-Design. Laufzeit-, Benachrichtigungs- und Marktdatenprüfungen stehen noch aus.

## Marktübergreifende Bewegungsbündel im Schnellscan (05.12.2026)

- Der Schnellscan wertet die Tagesbewegung der erfolgreich geladenen und als vergleichbar eingestuften Märkte aus.
- Märkte mit einer Tagesbewegung von mindestens +0,75 % bzw. höchstens −0,75 % werden als Aufwärts- bzw. Abwärtsbewegung gruppiert.
- Eine Bündelung wird nur ausgewiesen, wenn mindestens zwei Märkte in dieselbe Richtung laufen und diese Gruppe größer ist als die Gegengruppe.
- Die Oberfläche zeigt beide Gruppen samt Symbol und Tagesänderung. Die bisherige Einzelmarktanalyse bleibt bestehen.
- Dies ist eine zeitgleiche Bewegungsübersicht, keine statistische Korrelationsanalyse: unterschiedliche Handelszeiten, Währungen, Quellen und Datenstände werden nicht normalisiert. Daraus werden keine Ursache, Abhängigkeit oder Prognose abgeleitet.
- Keine CSS-, Farb-, Layout- oder Menüänderung. Keine Orders oder automatische Handelsaktionen.
- Laufzeit-/Browser- und Datenvalidierung stehen noch aus.

## Gemeinsame Ereignisübersicht über Anlageklassen (05.12.2026)

- Die marktübergreifende Analyse ordnet die beobachteten Symbole zusätzlich grob den Anlageklassen Krypto, Devisen, Rohstoffe, Indizes und Aktien zu.
- Eine breite Aufwärts-/Abwärtsbewegung wird nur markiert, wenn mindestens drei verschiedene erkannte Anlageklassen gleichgerichtete Tagesbewegungen von mindestens 0,75 % aufweisen und diese Richtung überwiegt.
- Die Oberfläche zeigt die beteiligten Anlageklassen und Einzelmärkte getrennt nach Richtung.
- Die Einordnung ist ein Ereignis- bzw. Gleichzeitigkeitshinweis, keine Korrelationsanalyse und keine Erklärung. Handelszeiten, Währungen, Quellen und Datenstände werden nicht normalisiert.
- Es werden keine makroökonomischen Ursachen geraten. Nachrichten müssen separat geprüft werden; zeitliche Nähe belegt keine Ursache.
- Keine Orders, keine Prognose, keine Design-/CSS-Änderung. Laufzeit- und Browserprüfung stehen aus.

## Nachrichtenabgleich über mehrere Märkte (05.12.2026)

- Neuer geschützter Endpunkt `POST /api/marktplus/ereignis-nachrichten` nimmt bis zu sieben gültige Marktsymbole an und fragt pro Markt öffentliche Schlagzeilen der letzten sieben Tage ab.
- Die Antwort enthält die Marktzuordnung, Titel, Quelle, Veröffentlichungsdatum, HTTPS-URL, Abrufzeit und einen Hinweis, wenn Daten aus einem Cache stammen.
- Doppelte URLs werden entfernt; die Gesamtliste wird nach Veröffentlichungsdatum sortiert und auf 20 Meldungen begrenzt.
- Der Schnellscan lädt nach der Kursauswertung passende Schlagzeilen für die erfolgreich geladenen Märkte nach und zeigt bis zu zwölf davon direkt im Scan-Ergebnis.
- Suchbezug dient nur der Zuordnung zu einem Markt/Unternehmen. Zeitliche Nähe oder thematische Ähnlichkeit beweist keine Ursache der Kursbewegung. Es gibt keine automatische Makro-Ursachenbehauptung.
- Keine Orders, keine Prognose aus Schlagzeilen, keine Design-/CSS-Änderung. Netz-, Laufzeit- und Browserprüfung stehen aus.

## Gemeinsame chronologische Ereigniskette (05.12.2026)

- Der marktübergreifende Schnellscan kombiniert jetzt Zeitstempel der letzten erfassten Kursdatensätze mit Veröffentlichungszeitpunkten gefundener Nachrichten.
- Einträge werden chronologisch sortiert und mit Typ (Kursdaten/Nachricht), Markt, Quelle und Zeit angezeigt; Nachrichten öffnen ausschließlich HTTPS-Links.
- Kursereignisse zeigen den letzten erfassten Kursdatensatz und die Tagesveränderung. Der Zeitstempel ist ausdrücklich kein sicherer Beginn einer Kursbewegung oder eines externen Ereignisses.
- Die Liste ist auf 24 Einträge begrenzt. Nachrichten ohne gültiges Veröffentlichungsdatum erscheinen nicht in der Chronologie.
- Unterschiedliche Handelszeiten, Zeitzonen, Aktualisierungsintervalle und Datenquellen werden nicht künstlich vereinheitlicht. Reihenfolge oder zeitliche Nähe belegen keine Kausalität.
- Keine automatische Ursachenbehauptung, keine Orders und keine CSS-/Designänderung. Laufzeit- und Browserprüfung stehen aus.


## Kombinierte Frühwarnübersicht im Schnellscan (05.12.2026)

- Jede vergleichbare Markt-Kachel fasst die bereits berechneten Warnhinweise aus erhöhter Volatilität, RSI-Extrembereich, starkem historischem Rückgang und ungewöhnlichem Volumen zusammen.
- Ab zwei vorhandenen Indikatorhinweisen wird „MEHRERE SIGNALE“, bei einem „EINZELHINWEIS“ und ohne Hinweise „KEINE AUFFÄLLIGKEIT ERKANNT“ angezeigt. Nicht vergleichbare Daten erhalten „DATEN PRÜFEN“.
- Die Scan-Kopfzeile zählt Märkte mit mehreren Signalen, Einzelhinweisen und Datenprüfbedarf. Es wird keine Wahrscheinlichkeit, kein zusätzlicher Risikoscore und keine neue unvalidierte Schwelle erfunden.
- Die Anzeige ist eine Priorisierung zur manuellen Prüfung, keine Prognose, Anlageempfehlung oder Handelsfreigabe. Keine Orders und keine Design-/CSS-Änderung.
- Laufzeit-, Browser- und Marktdatenprüfungen stehen noch aus.


## Mehrfachsignal-Frühwarnung in der Markt-Wache (05.12.2026)

- Die Markt-Wache erzeugt einen zusätzlichen zusammengefassten Hinweis, wenn in derselben Prüfung sowohl eine ungewöhnliche Tagesbewegung (bestehende 3×-Median-/mindestens-2-%-Heuristik) als auch ein RSI-Extrembereich (bestehende Schwellen 75/25) erkannt werden.
- Die Zusammenfassung enthält Markt, Zeitpunkt, aktuellen Kurs, vorhandene Indikatorhinweise und – soweit vom Kursanbieter geliefert – Datenquelle und Kursdatenzeit.
- Die vorhandene Hinweis- und Benachrichtigungskette (Logbuch, Dashboard, optionale Push-/Telegram-Benachrichtigung) wird wiederverwendet. Mehrfachhinweise werden je Tag und Indikatorkombination begrenzt.
- Dashboard zeigt Ereignistyp sowie vorhandene Quellen-/Datenzeit-Metadaten. Keine neue CSS-Datei oder Änderung am bestehenden Design.
- Diese Heuristiken sind keine validierten Handelssignale oder Prognosen. Unterschiedliche Datenstände und Handelszeiten bleiben zu beachten; keine Orders.
- Laufzeit-, Browser-, Push-/Telegram- und Datenquellenprüfungen stehen noch aus.


## Priorisierung der Markt-Wache (05.12.2026)

- Neue Hinweise erhalten eine nachvollziehbare Sichtungspriorität: P1 mehrere gleichzeitig aktive Frühwarnindikatoren; P2 einzelner Kurs-/RSI-Indikator; P3 starke Bewegung oder vom Nutzer gesetzte Über-/Unter-Marke; P4 neues 52-Wochen-Hoch/-Tief; P5 sonstiger/unbekannter Hinweis.
- Dashboard sortiert Hinweise nach Priorität und innerhalb einer Stufe nach Zeit. Neue Sprachausgaben nennen zuerst die Hinweise mit der höchsten Prüfpriorität.
- Bereits gespeicherte ältere Hinweise ohne Prioritätsfelder werden anhand ihres bekannten Ereignistyps eingeordnet; unbekannte Typen bleiben neutrale P5-Hinweise.
- Die Stufen sind ausschließlich eine Reihenfolge zur manuellen Sichtung. Sie stellen weder eine statistische Risikobewertung noch eine Prognose, Anlageempfehlung oder Handelsfreigabe dar.
- Keine CSS-/Designänderung und keine Orderlogik. Laufzeit-, Browser-, Sprach- und Datenquellenprüfungen stehen noch aus.


## Datenqualitäts-Schutz der Markt-Wache (05.12.2026)

- Vor jeder Kurs-/Bewegungs-/Preis-Frühwarnung prüft die Wache Kurswert, Mindestanzahl und Reihenfolge der Messpunkte, Datenzeit, veraltete Cache-Ersatzdaten und OHLC-Konsistenz (Hoch/Tief müssen Open und Close einschließen).
- Sind Tagesdaten nicht vergleichbar, werden Kurs-, Bewegungs- und Preisalarme für diesen Prüfzyklus unterdrückt. Stattdessen entsteht ein eigener P1-Hinweis „Datenqualität prüfen“ mit konkreten Prüfgründen, Quelle und Datenzeit. Gleiche Fehlerursachen werden nicht bei jedem Prüfintervall erneut gemeldet.
- Jahresdaten werden unabhängig geprüft. Bei ungültigen/veralteten Jahresdaten werden 52-Wochen-Hoch/-Tief, Kursausbruch- und RSI-Frühwarnung aus diesem Datensatz unterdrückt; die übrigen Tagesdaten können weiterhin geprüft werden.
- Die neue Datenqualitätsmeldung steht in der Sichtungsreihenfolge vor Mehrfachsignalen. Prioritäten bleiben manuelle Prüfreihenfolge, keine Risikoprognose oder Handelsanweisung.
- Keine CSS-/Designänderung, keine Orders. Laufzeit-, Browser-, Provider- und echte Marktdatenprüfungen stehen noch aus.


## Unabhängiger Quellenabgleich der Markt-Wache (05.12.2026)

- Die Markt-Wache kann bei katalogisierten Devisenpaaren Yahoo-Finance-Kurse mit dem unabhängigen EZB-Referenzkurs (über Frankfurter) abgleichen.
- Verglichen werden ausschließlich identische Basis-/Kurswährungspaare in derselben Richtung und mit übereinstimmender Kurswährung. Datenzeitpunkte müssen innerhalb von 72 Stunden liegen; die Prüfung wird zehn Minuten zwischengespeichert.
- Abweichungen über 1,0 % erzeugen einen deduplizierten P1-Hinweis mit beiden Kurswerten, Quellen, Währungen und Datenzeitpunkten. Kurs-, Bewegungs- und Preisalarme dieses Prüfzyklus werden ausgesetzt, bis die Quellenabweichung nicht mehr besteht.
- Wenn die zweite Quelle ausfällt, die Daten zu alt sind oder kein exakt vergleichbares Paar existiert, wird kein Quellenfehler behauptet und die bestehende Einzelquellen-Datenprüfung bleibt maßgeblich.
- Krypto wird derzeit bewusst nicht quellenübergreifend verglichen: Die vorhandenen Binance-Paare lauten auf USDT, während Yahoo-Kurse auf USD lauten. Ohne explizite Umrechnung und belastbare Zeitangleichung wäre ein direkter Vergleich irreführend.
- Keine Orders, keine Kauf-/Verkaufsempfehlung und keine Änderung am Dashboard-Design. Provider-, Laufzeit- und Marktdatenprüfungen stehen noch aus.


### Erweiterung: Krypto-Quellenabgleich (05.12.2026)

- Für die elf explizit katalogisierten Krypto-Assets kann FRIDAY zusätzlich Yahoo-USD-Kurse mit dem USD-Aggregatkurs von CoinGecko vergleichen. CoinGecko-IDs sind je Asset fest hinterlegt; freie Texteingaben oder Tickersymbole werden nicht automatisch zu Coin-IDs umgedeutet.
- Voraussetzung ist ein lokal gesetztes `COINGECKO_API_KEY` (CoinGecko Demo API). Ohne Schlüssel bleibt dieser Abgleich deaktiviert; die bestehende Datenqualitätsprüfung läuft weiter. Der Schlüssel darf nicht in GitHub oder in die Beitragsdateien gelangen.
- Verglichen wird nur bei gleicher USD-Kurswährung und Zeitstempeln, die höchstens zehn Minuten auseinanderliegen und beide höchstens zehn Minuten alt sind. Abweichungen über 2,0 % erzeugen einen deduplizierten P1-Hinweis mit beiden Kursen und Zeitstempeln. Die Kurs-/Preisalarme dieses Prüfzyklus werden dann ausgesetzt.
- CoinGecko-Quelle wird in der Meldung mit „Powered by CoinGecko“ kenntlich gemacht. Der Demo-Plan ist kostenlos, aber laut Anbieter nicht für kommerzielle Nutzung lizenziert; er ist daher nur für private Tests/Entwicklung geeignet. Vor einer öffentlichen oder kommerziellen Bereitstellung ist eine passende Lizenz erforderlich.
- Binance-USDT wird weiterhin nicht direkt mit USD-Kursen verglichen. Aktien, Indizes und Rohstoffe bleiben ohne unabhängige, verlässlich zugängliche und semantisch identische Zweitquelle ausdrücklich ungeprüft. Stooq wird vorerst nicht angebunden, weil die aktuelle Abrufbarkeit/automatisierte Nutzung nicht ausreichend verlässlich belegt ist.
- Keine Orders, keine Kauf-/Verkaufsempfehlung und keine Designänderung. Provider-, Lizenz-, Laufzeit- und Marktdatenprüfungen stehen noch aus.
