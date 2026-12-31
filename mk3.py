# Runde 2, Stufe B: alle Rufe mit Qwen Base aus den Vorlagen
import json
T = dict(schilde="Schilde hoch!", stand="Haltet stand!", weicht="Keiner weicht zurück!", vor="Vorwärts! Vorwärts!", angriff="Angriff!",
 links="Reiter von links!", rechts="Reiter von rechts!", pfeile="Pfeile! Deckung!", brechen="Sie brechen! Sie brechen!", zurueck="Zurück! Zurück!",
 tor="Das Tor ist offen!", bresche="In die Bresche!", sieg="Sieg! Sieg!",
 feldherr1="Seht sie euch an, Männer. Heute zeigen wir ihnen, wer wir sind!", feldherr2="Viele von uns haben Angst. Doch heute weicht keiner von euch!",
 gebruell="Raaaaaaaaah!")
S = json.load(open('stimmen.json'))  # name -> dict(ref, ref_text)
def it(k, v, seeds): return dict(k=f'{k}-{v}', call=k, voice=v, text=T[k], seeds=seeds, **S[v])
K = list(T); jobs = []
for i in range(8):
    jobs.append(dict(id=f'L{i}', model='qwen_base', items=[x for k in K[i::8] for x in (it(k, 'L0', [1, 2, 3]), it(k, 'L1', [11, 12, 13, 14]), it(k, 'L2', [31, 32, 33, 34]))]))
for v in ('rau', 'jung', 'alt'):
    for i in range(2):
        jobs.append(dict(id=f'{v}{i}', model='qwen_base', items=[it(k, v, [21, 22, 23]) for k in K[i::2]]))
json.dump(dict(jobs=jobs), open('jobs.json', 'w'), ensure_ascii=False, indent=1)
