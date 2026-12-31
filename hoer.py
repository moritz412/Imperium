import sys, json, glob
from faster_whisper import WhisperModel
M = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
import os, shutil
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
files = sorted(glob.glob(f'out/{sys.argv[1]}_*.flac'))
if sys.argv[1] == 'asr1':
    files = [shutil.copy(f, 'out/') for f in sorted(glob.glob('in/*.flac'))]
for f in files:
    x, sr = sf.read(f, dtype='float32'); x = x.mean(axis=1) if x.ndim > 1 else x; x = resample_poly(np.pad(x, sr // 2), 16000, sr).astype('float32')
    seg, _ = M.transcribe(x, language='de', beam_size=5, condition_on_previous_text=False, word_timestamps=True)
    seg = list(seg)
    json.dump(dict(text=' '.join(s.text.strip() for s in seg), logp=sum(s.avg_logprob for s in seg) / max(1, len(seg)),
        words=[(w.word.strip(), round(w.start, 2), round(w.end, 2), round(w.probability, 2)) for s in seg for w in (s.words or [])]),
        open(f[:-5] + '.asr.json', 'w'), ensure_ascii=False)
