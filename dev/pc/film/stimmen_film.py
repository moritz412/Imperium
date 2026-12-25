"""Filmstimmen (25.12.): Schauspielmodell laion/moss-tts-local-transformer-4.55b-voice-acting-v2 (Apache 2.0, Deutsch/Englisch) auf der RTX 4060 8 GB.
Das Modell laeuft in 8 Bit auf der Grafikkarte, der Audio-Codec auf dem Prozessor (sonst reicht der Grafikspeicher nicht).
Aufruf:  python stimmen_film.py proben.json ausgabe  [Anzahl Fassungen]
Eintrag: {"id","allg":Rolle/Klangfarbe (englisch),"regie":[["cue","Satz"],...],"ref":optional wav/mp3}.  Fertige Dateien werden uebersprungen."""
import sys, json, os, time, gc, torch, soundfile as sf
from transformers import AutoProcessor, AutoModel, BitsAndBytesConfig
REPO = "laion/moss-tts-local-transformer-4.55b-voice-acting-v2"
SCHLUSS = " Genuine and spontaneous, like a real person in a real moment in a film, not acted, not read aloud, not an audiobook narrator. Pristine high-quality studio recording, no background noise."
def regie(e):
    return "GENERAL: " + e["allg"] + SCHLUSS + "\nSCRIPT:\n" + "\n".join(f"({c}) {s}" for c, s in e["regie"]), " ".join(s.replace("[pause]", "").replace("  ", " ") for _, s in e["regie"])
def main():
    L = json.load(open(sys.argv[1], encoding="utf-8")); Z = sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 3; os.makedirs(Z, exist_ok=True)
    offen = [(e, k) for e in L for k in range(N) if not os.path.exists(f"{Z}/{e['id']}_{k+1}.wav")]
    print(len(offen), "Aufnahmen offen", flush=True)
    if not offen: return
    proc = AutoProcessor.from_pretrained(REPO, trust_remote_code=True, codec_path="OpenMOSS-Team/MOSS-Audio-Tokenizer-v2", codec_weight_dtype="bf16")
    proc.audio_tokenizer = proc.audio_tokenizer.to("cpu").eval()
    q = BitsAndBytesConfig(load_in_8bit=True, llm_int8_skip_modules=["text_lm_head", "audio_lm_heads", "local_text_lm_head", "audio_embeddings", "local_transformer"])
    model = AutoModel.from_pretrained(REPO, trust_remote_code=True, dtype=torch.bfloat16, attn_implementation="sdpa", quantization_config=q, device_map={"": 0}).eval()
    print("Grafikspeicher nach dem Laden: %.1f GB" % (torch.cuda.memory_allocated() / 1e9), flush=True)
    refs = {}
    for n, (e, k) in enumerate(offen, 1):
        t = time.time(); ins, txt = regie(e); kw = dict(text=txt, instruction=ins, language=e.get("sprache", "German"))
        try:
            if e.get("ref"):
                if e["ref"] not in refs: refs[e["ref"]] = proc.encode_audios_from_path([e["ref"]], n_vq=12)[0]
                kw["reference"] = [refs[e["ref"]]]
            torch.manual_seed(1000 * k + 7); b = proc([[proc.build_user_message(**kw)]], mode="generation")
            with torch.no_grad():
                out = model.generate(input_ids=b["input_ids"].cuda(), attention_mask=b["attention_mask"].cuda(), max_new_tokens=min(1200, 60 + 14 * len(txt.split())), do_sample=True,
                                     audio_temperature=1.0 if e.get("ref") else .8 + .1 * (k % 3), audio_top_p=.95, audio_top_k=25, audio_repetition_penalty=1.1)
            m = proc.decode([(s, g.cpu()) for s, g in out])[0]
            if not m or not m.audio_codes_list: print(e["id"], k + 1, "leer", flush=True); continue
            w = m.audio_codes_list[0].float().cpu(); w = w.mean(0) if w.dim() > 1 else w; sf.write(f"{Z}/{e['id']}_{k+1}.wav", w.numpy(), 48000)
            print(f"{n}/{len(offen)} {e['id']} {k+1}: {len(w)/48000:.1f} s Ton in {time.time()-t:.0f} s", flush=True)
        except Exception as x: print("FEHLER", e["id"], k + 1, repr(x)[:300], flush=True)
        gc.collect(); torch.cuda.empty_cache()
main()
