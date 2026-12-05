# FRIDAY Weltgeschehen: Immersive Ansicht – Beitrag

## Eine Szene statt einzelner Felder (05.12.2026)

- Neuer Knopf **„🎬 Immersiv"** im Kopf des Weltgeschehens (Lagezentrum). Er aktiviert eine
  gemeinsame Szene: Der vorhandene 3D-Globus bleibt in der Mitte und fliegt nacheinander zu den
  Ländern mit aktuellen Meldungen (z. B. Madagaskar mittig), während die Informationen als Karten
  um und über dem Globus leben.
- Die Seitenfelder (Land-Panel, Regionen-Reihen, Ebenen-Fenster, Zoom-Knöpfe, Ticker, Lagebild)
  werden in dieser Ansicht ausgeblendet; Karte und Globus füllen den ganzen Bereich. Beim Beenden
  kommt alles genau so zurück.
- **Adaptive Karten:** Pro Land bis zu drei Szenen. Jede Szene zeigt eine Schlagzeile mit Quelle,
  Zeit, Quellen-Einordnung und – soweit vorhanden – bis zu zwei echte Nachrichten-Bildern (GDELT)
  und bis zu zwei Video-Vorschaubildern (YouTube, öffnet extern). Ohne Meldungen erscheint eine
  Ruhig-Anzeige mit Bildern, es wird nichts erfunden.
- **Überlapp-Wechsel:** Die neue Karte gleitet über die alte, die alte blendet nach oben aus und
  wird entfernt. Links/rechts wechselnd, damit der Globus frei bleibt.
- **Steuerung:** ‹ zurück · Pause/Play · › weiter · ✕ beenden; Esc = beenden, Pfeiltasten =
  blättern, Leertaste = Pause. Pause automatisch bei Mausberührung auf Karten/Land-Tafel und bei
  Tab-Wechsel. Die Welt-Runde (welttour.js) wird beim Start sauber gestoppt, es gibt keine
  doppelten Abläufe.
- **Nur vorhandene Endpunkte:** `/api/lage`, `/api/lage/:id`, `/api/lage/:id/nachrichten-bilder`,
  `/api/lage/:id/medien`. Ergebnisse werden 5 Minuten im Browser zwischengespeichert. Keine neuen
  externen Datenquellen, keine Orders, keine personalisierten Daten.
- Globus-Flüge nutzen die bestehende `window.FridayGlobus`-Schnittstelle (gleiche Technik wie in
  der Überwachung/Welt-Runde). Beim Beenden kehrt die Ansicht zur ganzen Erde zurück.
- Handynansicht: Karten werden unten voll breit gestapelt, Medieneinträge untereinander.
- **Noch offen:** Laufzeit-/Browser-Tests in einer laufenden FRIDAY-Instanz (insbesondere iPhone).
