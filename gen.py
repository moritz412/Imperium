import sys, json, time, random, os, subprocess
import numpy as np, soundfile as sf, torch
J = next(j for j in json.load(open('jobs.json'))['jobs'] if j['id'] == sys.argv[1])
torch.set_num_threads(os.cpu_count() // 2 if os.cpu_count() > 4 else os.cpu_count())
m = J['model']

def seed(s):
    torch.manual_seed(s); random.seed(s); np.random.seed(s)

def save(name, wav, sr, t0, extra):
    wav = np.asarray(wav, dtype=np.float32).reshape(-1)
    sf.write(f'out/{name}.flac', np.clip(wav, -1, 1), sr)
    json.dump(dict(extra, job=J['id'], model=m, name=name, sec=len(wav)/sr, gen_s=time.time()-t0, peak_raw=float(np.abs(wav).max())), open(f'out/{name}.meta.json', 'w'), ensure_ascii=False)
    print(name, round(len(wav)/sr, 2), 's Audio in', round(time.time()-t0), 's', flush=True)

def each():
    for it in J['items']:
        for s in it.get('seeds', [1]):
            yield it, s, f"{J['id']}_{it['k']}_s{s}"

if m in ('qwen_vd', 'qwen_base'):
    from qwen_tts import Qwen3TTSModel
    mid = 'Qwen/Qwen3-TTS-12Hz-1.7B-' + ('VoiceDesign' if m == 'qwen_vd' else 'Base')
    M = Qwen3TTSModel.from_pretrained(mid, device_map='cpu', dtype=torch.float32, attn_implementation='sdpa')
    for it, s, n in each():
        t0 = time.time(); seed(s)
        if m == 'qwen_vd':
            w, sr = M.generate_voice_design(text=it['text'], language='German', instruct=it['desc'], max_new_tokens=220)
        else:
            w, sr = M.generate_voice_clone(text=it['text'], language='German', ref_audio=it['ref'], ref_text=it['ref_text'], max_new_tokens=220)
        save(n, w[0], sr, t0, it)
elif m == 'chatterbox':
    _l = torch.load
    torch.load = lambda *a, **k: _l(*a, **{'map_location': 'cpu', **k})
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    M = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    for it, s, n in each():
        t0 = time.time(); seed(s)
        kw = dict(language_id='de', exaggeration=it.get('ex', 0.8), cfg_weight=it.get('cfg', 0.35))
        if it.get('ref'): kw['audio_prompt_path'] = it['ref']
        save(n, M.generate(it['text'], **kw).numpy(), M.sr, t0, it)
elif m == 'fish':
    sys.path.insert(0, '/tmp/fs'); os.chdir('/tmp/fs'); root = os.environ['GITHUB_WORKSPACE']
    from huggingface_hub import snapshot_download
    ck = snapshot_download('fishaudio/s2-pro', local_dir='/tmp/s2')
    from fish_speech.models.text2semantic.inference import init_model, generate_long, load_codec_model, encode_audio, decode_to_audio
    torch.set_default_dtype(torch.bfloat16)
    M, one = init_model(ck, 'cpu', torch.bfloat16)
    torch.set_default_dtype(torch.float32)
    with torch.device('cpu'):
        M.setup_caches(max_batch_size=1, max_seq_len=2048 + 1024, dtype=torch.bfloat16)
    M.config.max_seq_len = 2048 + 1024; M._cache_setup_done = True
    C = load_codec_model(ck + '/codec.pth', 'cpu', torch.float32)
    for it, s, n in each():
        t0 = time.time(); seed(s)
        kw = {}
        if it.get('ref'):
            kw = dict(prompt_text=[it['ref_text']], prompt_tokens=[encode_audio(os.path.join(root, it['ref']), C, 'cpu')])
        codes = [r.codes for r in generate_long(model=M, device='cpu', decode_one_token=one, text=it['text'], max_new_tokens=300, temperature=0.8, top_p=0.8, **kw) if r.action == 'sample']
        w = decode_to_audio(torch.cat(codes, dim=1), C).float().numpy()
        os.chdir(root); save(n, w, C.sample_rate, t0, it); os.chdir('/tmp/fs')
