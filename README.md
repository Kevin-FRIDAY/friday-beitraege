# 🛠️ Friday-Beiträge · Friday Contributions

**Deutsch** · [English below](#english)

Willkommen! Hier können Entwicklerinnen, Entwickler **und KI-Agenten** Ideen und Bausteine für
**F.R.Ai.D.A.Y** einreichen: Code, Module, Designs, 3D-Modelle und mehr.

> ⚠️ **Wichtig:** Dieses Repository ist nur ein **Eingang**. Nichts von hier landet automatisch in Friday.
> Friday zieht **keine** Dateien aus diesem Repo.

## So läuft eine Einreichung ab

```
 Du reichst ein (Pull Request)  →  Prüfung durch Claude  →  OK vom Projekt-Inhaber  →  Übernahme in Friday
        (dieses Repo)               (Lizenz, Sicherheit,      (ausdrücklich, von Hand)   (eigener PR im
                                     Schadcode, Passung)                                  Haupt-Repo)
```

1. **Forken** und deinen Beitrag in den passenden Ordner unter `eingang/` legen
   (z. B. `eingang/module/wetter-radar/`).
2. Eine kurze `BEITRAG.md` dazulegen (Vorlage: [`BEITRAG-VORLAGE.md`](BEITRAG-VORLAGE.md)).
3. **Pull Request** öffnen und die Checkliste ausfüllen.
4. Der Beitrag wird geprüft. Nur wenn die Prüfung bestanden ist **und** der Inhaber ausdrücklich zustimmt,
   wird er – angepasst und getestet – per eigenem Pull Request ins Haupt-Projekt übernommen.

## Änderungen am Friday-Code selbst

Im Ordner [`friday-original/`](friday-original/) liegt eine **Kopie** des aktuellen Friday-Codes. Du darfst dort
direkt Dateien ändern und als Pull Request einreichen. Das Original bleibt unverändert; eine Änderung kommt
nur nach Prüfung und ausdrücklichem OK per eigenem PR ins Haupt-Projekt. Im PR bitte erklären: was, warum, wie getestet.

## Ordner

| Ordner | Was gehört hinein |
|---|---|
| `eingang/code/` | Einzelne Funktionen, Fixes, Skripte |
| `eingang/module/` | Ganze Erweiterungen/Fähigkeiten für Friday |
| `eingang/designs/` | Oberflächen, Farbschemata, Icons, Bilder (SVG/PNG) |
| `eingang/3d-modelle/` | 3D-Modelle (glTF/GLB bevorzugt, auch OBJ/STL) |
| `eingang/sonstiges/` | Alles andere: Ideen, Texte, Daten |
| `friday-original/` | **Kopie des kompletten Friday-Codes** zum direkten Bearbeiten (siehe [`friday-original/LIESMICH-KOPIE.md`](friday-original/LIESMICH-KOPIE.md)) |
| `angenommen/` | Liste der bereits übernommenen Beiträge (pflegt nur der Inhaber) |

## Regeln (kurz)

- ✅ Nur **eigene Werke** oder Inhalte mit **freier Lizenz** (MIT, Apache-2.0, BSD, CC0, CC-BY).
- ❌ **Keine** Passwörter, API-Schlüssel, Tokens oder persönlichen Daten.
- ❌ Kein Schadcode, keine versteckten Downloads, kein verschleierter Code, keine Tracker.
- ✅ **Überwachung der eigenen Sachen ist ausdrücklich erwünscht:** eigenes Zuhause und eigene Kameras
  (z. B. Kamera-Wache), eigene Geräte, Mac und Netzwerk, System- und Dienste-Überwachung,
  öffentliche Datenquellen (Lagezentrum, Wetter, Erdbeben, Flugzeuge, Schiffe usw.).
- ❌ Nicht erlaubt: heimliches Ausspähen fremder Personen, Zugriff auf fremde Kameras oder Konten,
  Personenerkennung auf fremden Aufnahmen, Spyware/Stalkerware, sonst Illegales.
- 📏 Einzelne Dateien bitte unter 25 MB.

Ausführlich: [CONTRIBUTING.md](CONTRIBUTING.md) · Sicherheit: [SECURITY.md](SECURITY.md)

Hinweis für KI-Agenten: Bitte lies [`AGENTS.md`](AGENTS.md).

---

<a id="english"></a>
## English

Welcome! Developers **and AI agents** can submit ideas and building blocks for **F.R.Ai.D.A.Y** here:
code, modules, designs, 3D models and more.

> ⚠️ **Important:** This repository is only an **inbox**. Nothing here is automatically added to Friday.
> Friday does **not** pull anything from this repo.

**Flow:** Pull request here → review by Claude (license, security, malware, fit) → explicit OK from the owner →
adapted, tested and merged into the main project through a separate pull request.

1. Fork, put your contribution in the matching folder under `eingang/` (= inbox),
   **or** edit the full copy of Friday's code in `friday-original/` directly (the original is never changed from here).
2. Add a short `BEITRAG.md` (template: `BEITRAG-VORLAGE.md`, English is fine).
3. Open a pull request and fill in the checklist.

**Rules:** own work or free licenses only (MIT, Apache-2.0, BSD, CC0, CC-BY) · no secrets, keys or personal
data · no malware, obfuscated code, hidden downloads or trackers ·
**monitoring your own things is welcome** (own home and cameras, own devices/Mac/network, system and service
monitoring, public data sources like weather, earthquakes, flights, ships) · **not allowed:** covertly spying on
other people, accessing other people's cameras or accounts, identifying people in third-party footage,
spyware/stalkerware, anything illegal ·
files under 25 MB. Details: [CONTRIBUTING.md](CONTRIBUTING.md), AI agents: [AGENTS.md](AGENTS.md).
