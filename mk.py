import json
T = dict(
 r1="Haltet stand! Keiner weicht zurück!", r2="Schilde hoch!", r3="Vorwärts, Männer! Vorwärts!", r4="Reiter! Reiter von links!",
 r5="Zurück! Lauft!", r6="Seht sie euch an, Männer. Heute zeigen wir ihnen, wer wir sind!", r7="Sieg! Der Sieg ist unser!", r8="Aaaaaah! Raaaaaah!")
D = dict(
 r1=("A battle-hardened male army officer in his forties with a deep, rough, gravelly voice, bellowing an order at the absolute top of his lungs across a roaring battlefield. Full-throated shout from the chest, strained and hoarse, clipped hard consonants, fierce and commanding. A live war film performance, never a narrator or news reader.",
     "Gruff veteran sergeant screaming at his men in the middle of combat. Extremely loud, raspy, voice almost tearing, desperate determination, spit and fury."),
 r2=("A male military commander with a powerful, deep voice barking a sharp, urgent battle command at maximum volume. Very short, explosive, punchy, outdoors over heavy noise, war film.",
     "A young, strong male officer yelling a warning command as arrows are incoming. High tension, extremely loud shout, stretched vowel on the last word, hoarse."),
 r3=("A charismatic warlord in his fifties with a huge chest voice, roaring to his soldiers as he leads the charge. Drawn-out shouted vowels, wild, furious and rousing, epic historical film.",
     "A man running into battle, yelling at full force over thundering hooves, breathless and aggressive, rough throat, rising intensity on the second Vorwärts."),
 r4=("A young male soldier in sheer panic screaming a warning at the top of his voice, high pitched, breathless, voice cracking with fear, war film.",
     "Terrified male lookout shrieking an alarm, very loud and fast, the second word even higher and more urgent than the first, gasping."),
 r5=("A desperate, terrified man in his thirties screaming while running for his life, hoarse, voice breaking, panting, war film.",
     "An officer who has lost the battle, screaming for retreat with raw, cracking voice, extremely loud, frantic and horrified."),
 r6=("An older general with a deep, warm, rough voice giving a speech before battle. He begins quietly, low and intense, almost a growl, then builds up and ends in a thunderous roaring shout. Cinematic, slow, weighty pauses, epic film actor.",
     "A grizzled field marshal. First sentence hushed, grim and close; second sentence explodes into a passionate, full-voiced battle cry to thousands of men."),
 r7=("An exhausted, battle-weary soldier shouting in triumph, hoarse from hours of fighting, out of breath, overwhelmed with relief and joy, voice cracking, war film.",
     "A wounded warrior raising his sword, first a breathless rough shout of Sieg, then a proud, ragged, jubilant cry. Emotional, loud, raspy."),
 r8=("A male warrior letting out a long, wordless, savage war cry at full lung power while charging. Raw, guttural, animalistic, hoarse scream.",
     "A huge brute roaring like a beast, deep guttural battle roar with no words, extremely loud and aggressive."))
F = dict(r1="[shouting] Haltet stand! [shouting] Keiner weicht zurück!", r2="[shouting] Schilde hoch!", r3="[shouting] Vorwärts, Männer! [screaming] Vorwärts!",
 r4="[panicked] [shouting] Reiter! [screaming] Reiter von links!", r5="[panicked] [screaming] Zurück! Lauft!", r6="[low voice] Seht sie euch an, Männer. [shouting] Heute zeigen wir ihnen, wer wir sind!",
 r7="[exhausted] [panting] Sieg! [shouting] Der Sieg ist unser!", r8="[screaming] Aaaaaah! Raaaaaah!")
jobs = [dict(id=f'q{k[1]}', model='qwen_vd', items=[dict(k=k + v, call=k, text=T[k], desc=D[k][i], seeds=[31 + 10 * i + n for n in range(4)]) for i, v in enumerate('ab')]) for k in T]
jobs.append(dict(id='asr1', model='asr', items=[]))
jobs.append(dict(id='f1', model='fish', items=[dict(k=k, call=k, text=F[k], seeds=[1, 2]) for k in T]))
jobs.append(dict(id='c1', model='chatterbox', items=[dict(k=k, call=k, text=T[k], seeds=[1, 2], ex=0.9, cfg=0.3) for k in T]))
json.dump(dict(jobs=jobs), open('jobs.json', 'w'), ensure_ascii=False, indent=1)
