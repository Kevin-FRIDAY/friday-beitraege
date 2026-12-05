# FRIDAY Weltgeschehen: Schwebende Meldungen – Beitrag

## Eine Szene statt einzelner Felder (05.12.2026)

- Öffnet man das **Weltgeschehen**, füllt der vorhandene 3D-Globus automatisch die ganze Seite
  (gleiche Technik wie in der Überwachung/Welt-Runde) und fliegt nacheinander zu den Ländern mit
  aktuellen Meldungen (z. B. Madagaskar mittig). **Kein Zusatz-Knopf, keine neuen Felder.**
- Die Nachrichten und Meldungen **schweben als Karten um und über dem Globus**: eine Schlagzeile
  mit Quelle, Zeit, Quellen-Einordnung und – soweit vorhanden – bis zu zwei echte
  Nachrichten-Bildern (GDELT) und bis zu zwei Video-Vorschauen (YouTube, öffnet extern). Ohne
  Meldungen erscheint eine Ruhig-Anzeige mit Bildern, es wird nichts erfunden.
- **Überlapp-Wechsel:** Die neue Karte gleitet über die alte, die alte blendet nach oben aus und
  wird entfernt. Links unten / rechts oben abwechselnd, damit der Globus frei bleibt.
- **Automatische Rücksicht:** Wird ein Land gewählt (Antippen auf dem Globus), öffnet sich wie
  bisher die Detailansicht und die schwebende Runde pausiert und blendet aus; zurück zur Welt läuft
  sie automatisch weiter. Die Welt-Runde (welttour.js) wird sauber gestoppt, es gibt keine
  doppelten Abläufe. Pausiert auch bei Mausberührung auf Karten/Land-Tafel und bei Tab-Wechsel.
- **Steuerung:** ‹ zurück · Pause/Play · › weiter · ✕ Runde beenden; Pfeiltasten = blättern,
  Leertaste = Pause, Esc = Runde beenden.
- **Nur vorhandene Endpunkte:** `/api/lage`, `/api/lage/:id`, `/api/lage/:id/nachrichten-bilder`,
  `/api/lage/:id/medien`. Ergebnisse werden 5 Minuten im Browser zwischengespeichert. Keine neuen
  externen Datenquellen, keine Orders, keine personalisierten Daten.
- Handyansicht: Karten unten voll breit gestapelt, Medieneinträge untereinander.
- **Noch offen:** Laufzeit-/Browser-Tests in einer laufenden FRIDAY-Instanz (insbesondere iPhone).
