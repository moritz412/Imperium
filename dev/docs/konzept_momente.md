# Konzept „Momente“ (23.12.2026, Wunsch Moritz)
Ziel (sinngemäß): Es soll begeistern, wenn man Truppen zusammenführt, in die Falle lockt, ausmanövriert, stürmt. Nicht nur in geplanten Schlachten. Über Bild, Immersion, Ton und die passenden Situationen.
Für später gewünscht: Ego-Perspektive (Katapult, Bogenschütze selbst bedienen).

## Grundregel: Plan → Spannung → Kipppunkt → Lohn
Ein Moment wirkt nur, wenn der Spieler ihn selbst verursacht hat, ihn kommen sieht und danach etwas davon hat. Zufallseffekte und Kamerafahrten ohne eigene Leistung nutzen sich ab.

## Stand im Code
- Kampagne: Hinterhalt als Haltung vorhanden, Einkesselung nur in der Hannibal-Geschichte.
- Verstärkungen kommen in der Schlacht von fester Reihenfolge links/rechts/hinten (`['links','rechts','hinten'][k%3]`), unabhängig davon, wo die Heere auf der Karte stehen. **Das Manöver auf der Karte kommt in der Schlacht nicht an.**
- Schlacht: Flanke 1,5-fach, Rücken 2-fach, versteckte Einheiten, Panik der Elefanten, Kamera-Schwenk auf Einheiten. Es fehlen: Erkennen großer Augenblicke, Zeitlupe, Kamerafahrt, passende Musik- und Chorreaktion.

## A. Karte: Manöver, die in der Schlacht ankommen
1. **Zange:** Heere aus Nachbarprovinzen greifen gemeinsam an. Ein Planungspfeil je Heer zeigt vor dem Angriff, woher es kommt. In der Schlacht erscheint es aus genau dieser Richtung, mit Horn und Staubfahne.
2. **Falle:** Köder-Heer zeigt Schwäche, Hauptheer liegt im Wald. Beißt der Gegner an, beginnt die Schlacht im Marschzug: Der Gegner steht in Kolonne, nicht in Linie.
3. **Kessel:** Sind alle Fluchtwege besetzt, hungert der Gegner, kapituliert oder wagt den Ausbruch.
4. **Entsatz:** Eigene belagerte Stadt; das Entsatzheer fällt dem Belagerer in den Rücken, die Garnison macht den Ausfall.
5. **Verfolgung** nach dem Sieg: nachsetzen, Gefangene, Feldherr stellen.
Die KI kann dieselben Manöver, sie werden durch Späher angedeutet.

## B. Schlacht: Augenblicke erkennen und zeigen
Die Schlacht meldet: Einschlag der Reiterei in Flanke/Rücken, Linie bricht, Tor fällt, Mauer erstiegen, Verstärkung trifft ein, Feldherr fällt, letztes Aufbäumen, allgemeine Flucht.
- **Augenblickskamera:** 2–4 s, leichte Zeitlupe, tief hinter der eigenen Truppe; höchstens 3 je Schlacht, nur der bedeutendste; Antippen bricht ab; in den Einstellungen abschaltbar. Befehle bleiben erhalten.
- **Sturmfahrt:** Fällt das Tor, begleitet die Kamera die erste Einheit durch Tor, Pfähle und Rauch in die Stadt.
- **Kipppunkt spürbar:** Fahnen schwanken, Front gibt nach, Jubel läuft die Linie entlang, Verfolgte werfen Schilde weg.
- **Nachbild:** Schlachtfeld in der Abendsonne, ein Satz, was den Sieg entschied („Die Reiterei im Rücken, 14. Minute“), Wegskizze des Manövers. Kommt in die Chronik; Ort bleibt auf der Karte markiert.

## C. Ton
Musik in Schichten (Ruhe, Anspannung, Kampf, Kipppunkt, Sieg), gesteuert vom Verlauf. Vor dem Einschlag kurz fast Stille, dann Wucht. Horn der Verstärkung aus der richtigen Richtung. Jubel der eigenen Reihen.

## D. Ungeplante Dramen
Erzfeind mit Gesicht, der entkommt und wiederkommt · Veteranen-Einheit mit Namen und Taten · Unterlegener hält Pass oder Brücke bis zum Entsatz · Wetterumschwung · Überläufer im richtigen Augenblick. Jede Epoche mit eigenem Höhepunkt: Elefanten und Flankenritt, Schildwall, Ritterstoß, Bresche, Große Batterie und Garde.

## E. Später: selbst eingreifen
Ego-Perspektive am Geschütz (Katapult, Ballista, Trebuchet, Kanone), danach Bogenschütze. Geschütz zuerst: steht fest, wenige Ziele, starker Einschlag. Zeit läuft langsamer, das übrige Heer folgt dem letzten Befehl.

## Reihenfolge
1. **Zange** von Karte bis Nachbild als ein vollständiges Stück (A1, B Einschlag + Verstärkung + Flucht, C Grundschichten).
2. Sturm: Tor fällt, Sturmfahrt.
3. Falle und Kessel.
4. Entsatz, Verfolgung, ungeplante Dramen.
5. Ego-Perspektive am Geschütz.
Messbar: Wie oft entsteht in 20 Bot-Schlachten ein Moment, wie oft unverdient? Bildrate am iPad kann nur Moritz prüfen.
