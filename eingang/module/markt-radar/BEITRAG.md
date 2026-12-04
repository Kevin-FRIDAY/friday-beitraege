# FRIDAY Markt-Radar – Beitrag


## Marktanalyse-Ausbau: Schnellscan und Kennzahlenansicht (05.12.2026)

- Neuer authentifizierter Endpunkt `POST /api/marktplus/schnellscan` nimmt bis zu 12 Marktkürzel entgegen.
- Bis zu vier Märkte werden parallel analysiert. Bestehender Kurscache und laufende Anfrage-Deduplizierung werden weiterverwendet.
- Pro Markt kommen Kurs, Quelle und Datenzeit, Tages-/Monats-/Jahresveränderung, Trend, RSI, gleitende Durchschnitte, annualisierte Schwankung, maximaler Rückgang, 52-Wochen-Spanne und Sparkline-Daten zurück.
- Ein technischer Vergleichswert von 0 bis 100 gewichtet Trend (35 %), RSI-Neutralität (25 %), 52-Wochen-Lage (15 %) und Monatsmomentum (25 %). Das ist ausdrücklich kein Kaufsignal, keine Renditewahrscheinlichkeit und keine Anlageempfehlung.
- Die Antwort enthält sortierbare Kennzahlen und Sparkline-Werte für eine visuelle Werteansicht. Es wurden keine CSS-/Layout-/Farbänderungen vorgenommen.
- Papierhandel wird nicht als Voraussetzung für den Ausbau verwendet. Bereits vorhandene Papierdepot-Funktionen werden in diesem Schritt nicht gelöscht, bevor ihre Verbindungen und Datenabhängigkeiten geprüft sind.
- Revolut-X-Echtgeldorders bleiben derzeit technisch gesperrt. Ein Schnellscan ist keine Orderfreigabe. Vor einer Freigabe müssen unter anderem Live-Kursprüfung, Handelslimits, verfügbare Guthaben, Gebühren/Spread, Mindestmengen, Rundung, Idempotenz, Abbruchpfad und Ende-zu-Ende-Tests geprüft werden.
