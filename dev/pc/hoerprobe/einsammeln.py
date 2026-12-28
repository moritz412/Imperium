"""Sammelt alle Sprechertexte vom PC ein (die meisten Ratstexte liegen nur dort) und führt sie zusammen.
Aufruf im Repo-Ordner:  python dev\\pc\\hoerprobe\\einsammeln.py  [Pfad zu imperium-bilder]
Liest alle *tts*.json, texte*.json und *saetze*.json darunter. Schreibt neben sich:
  rat_alle.json       alle Zeilen als {id, text, quelle}
  tts.json            Ratszeilen der Hörprobe werden durch die Originaltexte ersetzt (falls gefunden)
Ändert nichts unter imperium-bilder. Nur Python-Standardbibliothek."""
import sys, os, json, glob, re

HIER = os.path.dirname(os.path.abspath(__file__))

def zeilen(d):
    """Formate: {"saetze":[{id,text}]}, Liste aus {id,text}, {"gruppe":{id:text}}, {id:text}"""
    if isinstance(d, dict) and isinstance(d.get("saetze"), list):
        if d.get("paket") == "x_hoerprobe": return
        d = d["saetze"]
    if isinstance(d, list):
        for x in d:
            if isinstance(x, dict) and isinstance(x.get("id"), str) and isinstance(x.get("text"), str): yield x["id"], x["text"]
    elif isinstance(d, dict):
        for k, v in d.items():
            if isinstance(v, str): yield k, v
            elif isinstance(v, (dict, list)): yield from zeilen(v)

def main():
    home = os.path.expanduser("~")
    orte = sys.argv[1:] or [os.path.join(home, "Desktop", "imperium-bilder"), os.path.join(home, "OneDrive", "Desktop", "imperium-bilder")]
    orte = [o for o in orte if os.path.isdir(o)]
    if not orte: sys.exit("Ordner imperium-bilder nicht gefunden. Pfad als Argument angeben.")
    dateien = set()
    for o in orte:
        for muster in ("*tts*.json", "texte*.json", "*saetze*.json"):
            dateien.update(glob.glob(os.path.join(glob.escape(o), "**", muster), recursive=True))
    # Repo-Aufträge zuerst, PC-Dateien danach nach Alter: die neueste Fassung gewinnt
    repo = sorted(glob.glob(os.path.join(glob.escape(os.path.dirname(HIER)), "*tts.json")))
    alle, anders = {}, set()
    for f in repo + sorted(dateien, key=os.path.getmtime):
        try:
            with open(f, encoding="utf-8-sig") as h: d = json.load(h)
        except (OSError, ValueError) as ex:
            print("übersprungen:", f, ex); continue
        for i, t in zeilen(d):
            if not re.match(r"^[A-Za-z][A-Za-z0-9_]+$", i) or " " not in t.strip(): continue
            if i in alle and alle[i]["text"] != t: anders.add(i)
            alle[i] = {"id": i, "text": t, "quelle": f}
    with open(os.path.join(HIER, "rat_alle.json"), "w", encoding="utf-8") as h:
        json.dump(sorted(alle.values(), key=lambda x: x["id"]), h, ensure_ascii=False, indent=1)
    rat = [i for i in alle if i.startswith("rat_")]
    print(f"{len(dateien)} Dateien auf dem PC gelesen, {len(alle)} Zeilen, davon {len(rat)} Ratszeilen (im Spiel sind 167 Ratsclips), {len(anders)} mit mehreren Fassungen (neueste genommen)")
    p = os.path.join(HIER, "tts.json")
    with open(p, encoding="utf-8") as h: probe = json.load(h)
    neu, fehlt = 0, []
    for s in probe["saetze"]:
        i = re.sub(r"^hp\d+_", "", s["id"])
        if not i.startswith("rat_"): continue
        if i not in alle: fehlt.append(i)
        elif alle[i]["text"] != s["text"]: s["text"] = alle[i]["text"]; neu += 1
    with open(p, "w", encoding="utf-8") as h: json.dump(probe, h, ensure_ascii=False, indent=1)
    print(f"Hörprobe: {neu} Ratszeilen durch Original ersetzt; ohne Fundstelle (vorhandener Text bleibt): {', '.join(fehlt) or 'keine'}")

if __name__ == "__main__": main()
