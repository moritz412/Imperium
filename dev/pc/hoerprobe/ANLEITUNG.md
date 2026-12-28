# Sprecher-Hörprobe (20 Zeilen, XTTS)

1. Im Repo-Ordner: `python dev\pc\hoerprobe\einsammeln.py`
2. Ordner `Desktop\imperium-bilder\_neu\54_hoerprobe` anlegen, nur `tts.json` hineinkopieren.
3. Den ganzen Ordner nach `warteschlange` verschieben. Keine `pruef.json` dazulegen: `tts_pruef.py` prüft alle alten Aufträge und überschreibt Schnitte.
4. Anhören (`54_hoerprobe\mp3`) und notieren, was stört: Betonung, gezogenes Satzende, erfundene Wörter, dumpfer Klang, Namen.

Inhalt: hp01 bis hp08 Erzähler, hp09 bis hp18 je zwei Ratszeilen (Kanzler, Marschall, Diplomat, Gelehrter, Statthalter), hp19 und hp20 Kino.
Zahlen sind ausgeschrieben, sonst sind die Texte unverändert aus `zeilen.json` und `27_tts.json`.
Die 6 Zeilen für Diplomat, Gelehrter und Statthalter (hp13 bis hp18) sind aus den vorhandenen Clips mit Whisper abgehört; Schritt 1 ersetzt sie durch die Originale, falls er sie findet.

Offen:
- Welche Referenzstimme die Warteschlange je Zeile nimmt, steht in einem Skript, das nur auf dem PC liegt. Die Dateien in `dev\pc\stimmref` werden durch diesen Auftrag nicht gewählt.
- Ein zweites Modell (Qwen3-TTS, MOSS) ist nicht Teil dieses Auftrags. `dev\pc\film\stimmen_film.bat` ist laut `review_2712/medien.md` auf dem PC noch nicht gelaufen.
