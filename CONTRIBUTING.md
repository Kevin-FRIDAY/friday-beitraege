# Mitmachen · Contributing

## Ablauf
1. Repository forken.
2. Einen eigenen Unterordner anlegen: `eingang/<art>/<kurzer-name>/`
   (z. B. `eingang/3d-modelle/arc-reaktor/`). Bitte nur in **deinem** Ordner arbeiten.
3. `BEITRAG.md` aus der Vorlage ausfüllen.
4. Pull Request öffnen. Die Checkliste in der PR-Vorlage ausfüllen.

## Änderungen an der Friday-Kopie
In `friday-original/` liegt eine Kopie des kompletten Friday-Codes. Dort darfst du bestehende Dateien direkt
ändern (keine `BEITRAG.md` nötig). Erkläre im Pull Request **was** sich ändert, **warum** und **wie** du es
getestet hast. Halte Änderungen klein und auf ein Thema beschränkt. Das Original wird nie direkt verändert;
angenommene Änderungen übernimmt der Inhaber per eigenem PR ins Haupt-Repo.

## Was geprüft wird
| Prüfpunkt | Was das heißt |
|---|---|
| Lizenz | Ist der Beitrag frei nutzbar (MIT, Apache-2.0, BSD, CC0, CC-BY)? Quelle angegeben? |
| Sicherheit | Keine Schlüssel/Passwörter, keine persönlichen Daten, keine unnötigen Netzwerkzugriffe |
| Schadcode | Kein verschleierter Code, keine versteckten Downloads/Ausführungen, keine Tracker |
| Passung | Passt es zu Friday (Node.js-Server + Web-Dashboard, Deutsch, Stil Schwarz/Neon-Orange)? |

## Überwachung / Monitoring
**Erlaubt und erwünscht** (eigene Sachen und öffentliche Daten):
- Eigenes Zuhause und eigene Kameras (z. B. Kamera-Wache, Bewegungsalarm)
- Eigene Geräte, Mac, Netzwerk, Smart Home
- System- und Dienste-Überwachung (Server, Updates, Speicher, Verbindungen)
- Öffentliche Datenquellen: Lagezentrum, Wetter, Erdbeben, Unwetter, Flugzeuge, Schiffe, Nachrichten

**Nicht erlaubt** (Projektgrenze, rechtlich nötig):
- Heimliches Ausspähen fremder Personen
- Zugriff auf fremde Kameras, Geräte oder Konten
- Personenerkennung/Gesichtserkennung auf fremden Aufnahmen
- Spyware, Stalkerware, verstecktes Mitschneiden

## Was nicht angenommen wird
- Fremde Inhalte ohne Erlaubnis oder mit unklarer Lizenz
- Geheimnisse jeder Art (auch "nur Test-Schlüssel")
- Code, der heimlich Daten sendet, fremde Systeme verändert oder fremde Personen ausspäht
- Ausführbare Binärdateien (.exe, .app, .dmg, .pkg …)

## Technische Hinweise
- Friday-Server: Node.js (ES-Module), Dashboard: reines HTML/CSS/JS.
- Module sollten ohne zusätzliche bezahlte Dienste laufen oder klar sagen, welche sie brauchen.
- 3D: glTF/GLB bevorzugt, Maßstab in Metern, Quelle + Lizenz angeben.

## English
Fork → create `eingang/<type>/<short-name>/` → fill in `BEITRAG.md` → open a PR.
Or edit Friday's code copy in `friday-original/` directly and explain what, why and how you tested it in the PR.
We check license, security, malware and fit. Nothing is merged into Friday without the owner's explicit approval.
No secrets, no personal data, no binaries, no unclear licenses.

**Monitoring:** welcome for your own home and cameras, own devices/Mac/network, system and service monitoring,
and public data sources (weather, earthquakes, flights, ships, news). **Not allowed:** covertly spying on other
people, accessing other people's cameras, devices or accounts, identifying people in third-party footage,
spyware/stalkerware.
