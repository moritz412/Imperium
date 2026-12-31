# Prüfung je Clip: Whisper, Praat (Grundton, Formanten), Geschlechts-Klassifikator, Stimmähnlichkeit zur Leitaufnahme
import sys, json, glob, shutil, os
import numpy as np, soundfile as sf, torch, torch.nn as nn, parselmouth
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from transformers import Wav2Vec2Processor, Wav2Vec2FeatureExtractor, WavLMForXVector
from transformers.models.wav2vec2.modeling_wav2vec2 import Wav2Vec2Model, Wav2Vec2PreTrainedModel
class Head(nn.Module):
    def __init__(s, c, n):
        super().__init__(); s.dense = nn.Linear(c.hidden_size, c.hidden_size); s.dropout = nn.Dropout(c.final_dropout); s.out_proj = nn.Linear(c.hidden_size, n)
    def forward(s, x): return s.out_proj(s.dropout(torch.tanh(s.dense(s.dropout(x)))))
class AG(Wav2Vec2PreTrainedModel):
    def __init__(s, c):
        super().__init__(c); s.wav2vec2 = Wav2Vec2Model(c); s.age = Head(c, 1); s.gender = Head(c, 3); s.post_init()
    def forward(s, x):
        h = s.wav2vec2(x)[0].mean(1); return s.age(h), torch.softmax(s.gender(h), 1)
A = 'audeering/wav2vec2-large-robust-24-ft-age-gender'
gp, gm = Wav2Vec2Processor.from_pretrained(A), AG.from_pretrained(A).eval()
V = 'microsoft/wavlm-base-plus-sv'
vp, vm = Wav2Vec2FeatureExtractor.from_pretrained(V), WavLMForXVector.from_pretrained(V).eval()
W = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
def lade(f):
    x, sr = sf.read(f, dtype='float32'); x = x.mean(axis=1) if x.ndim > 1 else x
    return x, sr, resample_poly(x, 16000, sr).astype('float32')
@torch.inference_mode()
def emb(y):
    e = vm(**vp(np.pad(y, 4000), sampling_rate=16000, return_tensors='pt')).embeddings[0]; return e/e.norm()
leit = emb(lade('ref/L0.flac')[2])
files = sorted(glob.glob(f'out/{sys.argv[1]}_*.flac'))
if sys.argv[1] == 'ctl': files = [shutil.copy(f, 'out/') for f in sorted(glob.glob('ctl/*.flac'))]
for f in files:
    x, sr, y = lade(f)
    seg, _ = W.transcribe(np.pad(y, 8000), language='de', beam_size=5, condition_on_previous_text=False, word_timestamps=True); seg = list(seg)
    r = dict(text=' '.join(s.text.strip() for s in seg), words=[(w.word.strip(), round(w.start-.5, 2), round(w.end-.5, 2)) for s in seg for w in (s.words or [])])
    s = parselmouth.Sound(x.astype(float), sr); p = s.to_pitch_ac(time_step=.01, pitch_floor=70, pitch_ceiling=700)
    hz = p.selected_array['frequency']; t = p.xs()[hz > 0]; hz = hz[hz > 0]
    fm = s.to_formant_burg(time_step=.01, max_number_of_formants=5, maximum_formant=5500)
    if len(hz):
        r['f0'] = float(np.median(hz)); r['f0_10'] = float(np.percentile(hz, 10)); r['f0_90'] = float(np.percentile(hz, 90))
        r['F'] = [float(np.nanmedian([fm.get_value_at_time(i, u) for u in t])) for i in (1, 2, 3, 4)]
    with torch.inference_mode():
        a, g = gm(torch.from_numpy(gp(y, sampling_rate=16000)['input_values'][0]).reshape(1, -1))
    r['alter'] = float(a[0, 0])*100; r['weib'], r['mann'], r['kind'] = [float(v) for v in g[0]]
    r['aehnl'] = float(emb(y) @ leit)
    json.dump(r, open(f[:-5] + '.asr.json', 'w'), ensure_ascii=False)
    print(os.path.basename(f), r['text'][:50], round(r.get('f0', 0)), 'mann', round(r['mann'], 2), 'weib', round(r['weib'], 2), 'aehnl', round(r['aehnl'], 2), flush=True)
