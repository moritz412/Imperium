"""Allgemeiner Sprachauftrag: <jobdir>/tts.json = {"paket":"x_name","saetze":[{"id":..,"text":..,"spk":optional XTTS-Stimme}]} -> <jobdir>/mp3/*.mp3 + <jobdir>/<paket>.json"""
import os, sys, json, base64, time, datetime, traceback
J = os.path.abspath(sys.argv[1]); B = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("COQUI_TOS_AGREED", "1")
LOG = os.path.join(J, "tts.log")
def log(m):
    line = f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S}  {m}"
    print(line, flush=True); open(LOG, "a", encoding="utf-8").write(line + "\n")
def main():
    D0 = json.load(open(os.path.join(J, "tts.json"), encoding="utf-8"))
    if "lauf" in D0:   # Nachtlauf-Weiche (nacht3/lauf.py)
        sys.path.insert(0, os.path.join(B, "nacht3")); import lauf
        return lauf.los(J, B, D0)
    if os.path.exists(os.path.join(J, "pruef.json")):
        import runpy; runpy.run_path(os.path.join(B, "tts_pruef.py"), run_name="__main__")
    import numpy as np, lameenc
    from TTS.api import TTS
    D = json.load(open(os.path.join(J, "tts.json"), encoding="utf-8")); L = D["saetze"]
    md = os.path.join(J, "mp3"); os.makedirs(md, exist_ok=True)
    todo = [x for x in L if not os.path.exists(os.path.join(md, x["id"] + ".mp3"))]
    log(f"{len(L)} Saetze, {len(todo)} zu sprechen")
    if todo:
        if os.name == "nt":
            import ctypes; ctypes.windll.kernel32.SetThreadExecutionState(0x80000000 | 0x00000001)
        tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to("cuda")
        try: have = set(tts.speakers or [])
        except Exception: have = set()
        ref = os.path.join(B, "stimme", "referenz.wav")
        for n, x in enumerate(todo, 1):
            t1 = time.time(); spk = x.get("spk")
            try:
                lim = 1.5 + 0.11 * len(x["text"]); wav = None
                for tr in range(4):  # gegen Nachplappern: zu lange Aufnahmen neu sprechen
                    T = [0.45, 0.35, 0.3, 0.25][tr]
                    if spk and spk in have:
                        try: w = tts.tts(text=x["text"], speaker=spk, language="de", split_sentences=True, temperature=T, repetition_penalty=8.0)
                        except TypeError: w = tts.tts(text=x["text"], speaker=spk, language="de", split_sentences=True, temperature=T)
                    else: w = tts.tts(text=x["text"], speaker_wav=ref, language="de", split_sentences=True, temperature=T)
                    if wav is None or len(w) < len(wav): wav = w
                    if len(w) / 24000 <= lim: break
                    log(f"  {x['id']} zu lang ({len(w)/24000:.1f} s > {lim:.1f} s), neuer Versuch")
                a = np.clip(np.asarray(wav, dtype=np.float32), -1, 1); pcm = (a * 32767).astype(np.int16).tobytes()
                enc = lameenc.Encoder(); enc.set_bit_rate(64); enc.set_in_sample_rate(24000); enc.set_channels(1); enc.set_quality(2)
                open(os.path.join(md, x["id"] + ".mp3"), "wb").write(enc.encode(pcm) + enc.flush())
                log(f"[{n}/{len(todo)}] {x['id']} {spk or 'Erzaehler'} {time.time()-t1:.1f} s ok")
            except Exception as e:
                log(f"[{n}/{len(todo)}] {x['id']} FEHLER {e}"); traceback.print_exc()
    out = {x["id"]: base64.b64encode(open(os.path.join(md, x["id"] + ".mp3"), "rb").read()).decode() for x in L if os.path.exists(os.path.join(md, x["id"] + ".mp3"))}
    json.dump(out, open(os.path.join(J, D.get("paket", "x_job") + ".json"), "w")); log(f"{len(out)} Clips gepackt")
if __name__ == "__main__":
    main()
