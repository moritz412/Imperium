# Runde 2, Stufe A: Kontrollclips und Vorlagen für drei weitere Männerstimmen
import json
B = "A male military commander with a powerful, deep voice barking a sharp, urgent battle command at maximum volume. Very short, explosive, punchy, outdoors over heavy noise, war film."
D = dict(rau="A burly male military commander in his forties with a very deep, rough, gravelly bass voice barking a sharp, urgent battle command at maximum volume. Low pitched chest voice, explosive, punchy, outdoors over heavy noise, war film.",
    jung="A young man, a male officer in his twenties, with a strong, clear baritone voice barking a sharp, urgent battle command at maximum volume. Masculine chest voice, explosive, punchy, outdoors over heavy noise, war film.",
    alt="An old male military commander around sixty with a deep, weathered, husky voice barking a sharp, urgent battle command at maximum volume. Low pitched, explosive, punchy, outdoors over heavy noise, war film.")
jobs = [dict(id='ctl', model='asr', items=[])]
for k, d in D.items():
    jobs.append(dict(id='v' + k, model='qwen_vd', items=[dict(k='ref', call=k, text="Schilde hoch! Haltet stand!", desc=d, seeds=list(range(101, 115)))]))
json.dump(dict(jobs=jobs), open('jobs.json', 'w'), ensure_ascii=False, indent=1)
