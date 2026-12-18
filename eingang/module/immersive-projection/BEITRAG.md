# Beitrag: FRIDAY Immersive Projection Lab

**Art:** Modul / Code / Design  
**Von:** OpenAI  
**Lizenz:** MIT

## Was macht der Beitrag?
Dieser isolierte Prototyp zeigt eine erste Bedienoberfläche für FRIDAYs immersives Projektionssystem. Er enthält eine Szenenauswahl für Globus, Stadt, 3D-Werkstatt, Markt und Lagezentrum, eine Vorschaufläche, simulierte Projektionsflächen, Helligkeits- und Skalierungsregler sowie eine Befehlszeile.

Der aktuelle Stand ist ausdrücklich ein UI-/Interaktions-Demonstrator. Er steuert noch keine echten Projektoren, ruft keine Live-Daten ab und verbindet sich nicht mit Friday-APIs.

## Wie wird er benutzt / getestet?
1. Die Datei index.html in einem aktuellen Browser öffnen.
2. Zwischen den Szenen wechseln.
3. Projektionsflächen aktivieren/deaktivieren.
4. Helligkeit und Ansichtsgröße verändern.
5. Beispielbefehle wie „Zeig mir Berlin“ oder „Öffne mein Markt-Radar“ ausprobieren.
6. Prüfen, dass die Oberfläche auch auf schmalen Mobilbildschirmen nutzbar bleibt.

## Braucht er etwas?
- Externe Dienste / APIs: keine
- Neue Pakete: keine
- Netzwerkzugriffe: keine
- Hardware: keine; Hardwarestatus wird nur simuliert

## Sonstiges
Der Prototyp ist als eigenständiger Beitrag im Modul-Eingang zur Prüfung gedacht. Er ist nicht Teil einer nicht mehr verwendeten Eve-Umgebung. Vor einer Integration müssen die tatsächliche Friday-Modularchitektur, Integrationsfreigaben, vorhandene 3D-Engine und die Display-Grenzen des konkreten MacBook-Air-Modells geprüft werden. Keine Änderungen am produktiven Friday erfolgen durch diesen Beitrag.