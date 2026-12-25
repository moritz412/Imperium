"""Texte der Schlachtstimmen (25.12.2026). Erzeugt schlacht_stimmen.json: Liste aus {id, lang, spk, text}.
Adjutant und Feldherrnreden deutsch, Truppenrufe in der Sprache des Volkes. Was XTTS nicht kennt (Latein, Griechisch, Persisch, Swahili,
Nahuatl, Amharisch, Altnordisch), steht in Umschrift und wird mit einer lautlich nahen Sprache gelesen. Von keinem Muttersprachler geprueft."""
import json, os
L = []
ADJ = 'Viktor Menelaos'; RED = ['Damien Black', 'Craig Gutsy', 'Baldur Sanjin', 'Torcull Diarmuid']
A = {
 'beginn': ['Die Reihen stehen, Herr. Wir warten auf dein Zeichen.', 'Das Heer ist bereit.', 'Der Feind rückt an. Deine Befehle?'],
 'flanke': ['Sie kommen von der Seite! Achtet auf die Flanke!', 'Unsere Flanke liegt offen!', 'Reiter an der Flanke!'],
 'flanke_wir': ['Wir sind in ihrer Flanke!', 'Wir fallen ihnen in den Rücken!', 'Jetzt haben wir sie von der Seite.'],
 'wankt': ['Die Männer wanken! Sie brauchen dich.', 'Die Reihe hält nicht mehr lange.', 'Sie verlieren den Mut, Herr.'],
 'flieht': ['Eine unserer Einheiten flieht!', 'Sie laufen davon! Sammelt sie!', 'Die Reihe ist gebrochen!'],
 'feind_flieht': ['Der Feind flieht!', 'Sie brechen! Setzt nach!', 'Seht, sie werfen die Schilde weg!'],
 'general_tot': ['Der Feldherr ist gefallen!', 'Unser General! Er ist gefallen!'],
 'feind_general_tot': ['Ihr Feldherr ist tot!', 'Der feindliche General ist gefallen. Jetzt wanken sie!'],
 'verst': ['Verstärkung! Unsere Männer sind da!', 'Dort, am Rand des Feldes: Das sind unsere!'],
 'feind_verst': ['Noch mehr von ihnen. Der Feind bekommt Verstärkung.', 'Neue Banner am Horizont. Es sind nicht unsere.'],
 'leer': ['Die Köcher sind leer, Herr.', 'Wir haben nichts mehr zu schießen!'],
 'tor_offen': ['Das Tor ist offen! Hinein!', 'Das Tor ist gebrochen!'],
 'tor_weg': ['Das Tor ist gefallen! Schließt die Lücke!', 'Sie sind durch das Tor!'],
 'mauer_offen': ['Die Mauer stürzt ein! Vorwärts!', 'Eine Bresche! Dort hinein!'],
 'mauer_weg': ['Die Mauer ist gebrochen! Haltet die Bresche!'],
 'leiter_wir': ['Die Leitern stehen! Hinauf!', 'Die ersten sind auf der Mauer!'],
 'leiter_feind': ['Leitern an der Mauer! Stoßt sie um!', 'Sie klettern herauf!'],
 'turm_wir': ['Der Turm steht an der Mauer!'], 'turm_feind': ['Ein Belagerungsturm! Macht euch bereit!'],
 'platz_wir': ['Der Marktplatz gehört uns. Haltet ihn!'], 'platz_feind': ['Sie stehen auf dem Marktplatz! Werft sie hinaus!'],
 'hinterhalt': ['Ein Hinterhalt! Sie kommen aus dem Wald!', 'Überfall! Zu den Waffen!'],
 'hinterhalt_wir': ['Jetzt! Aus dem Wald!', 'Sie ahnen nichts. Schlagt zu!'],
 'elefant': ['Die Elefanten gehen durch!', 'Die Tiere sind außer sich! Geht ihnen aus dem Weg!'],
 'vorteil': ['Wir gewinnen die Oberhand.', 'Sie werden müde. Haltet den Druck.'],
 'nachteil': ['Es steht nicht gut, Herr.', 'Wir verlieren zu viele Männer.'],
 'sieg': ['Der Sieg ist unser!', 'Das Feld gehört uns, Herr.', 'Es ist vorbei. Wir haben gesiegt.'],
 'niederlage': ['Die Schlacht ist verloren. Rettet, wen ihr retten könnt.', 'Wir sind geschlagen, Herr.'],
 'sturm_beginn': ['Dort ist die Mauer. Leitern nach vorn!', 'Die Stadt liegt vor uns. Gib das Zeichen.'],
 'wacht_beginn': ['Sie kommen. Alle Mann auf die Mauer!', 'Haltet das Tor, was auch geschieht.'],
}
for k, T in A.items():
    for n, t in enumerate(T, 1): L.append(dict(id=f'v_adj_{k}_{n}', lang='de', spk=ADJ, text=t))
R = {
 'allg': ['Männer! Ihr seid weit marschiert für diesen Tag. Seht nach links, seht nach rechts. Der Mann neben euch hält euren Schild. Haltet ihr den seinen. Dann hält uns nichts auf.',
          'Ich verspreche euch keinen leichten Tag. Ich verspreche euch nur, dass ich dort stehe, wo ihr steht.',
          'Sie sind Männer wie wir. Sie frieren, sie haben Hunger, und sie haben Angst. Der Unterschied ist: Wir gehen vorwärts.',
          'Hört ihr sie dort drüben brüllen? Wer Angst hat, brüllt laut. Wir gehen schweigend, bis wir ihre Gesichter sehen.'],
 'minder': ['Sie sind mehr als wir. Gut. Dann findet jeder von euch einen Gegner. Bleibt eng beieinander, und sie werden an uns zerbrechen.',
            'Zählt sie nicht. Zählt eure Brüder. Solange die Reihe steht, steht auch unser Name.'],
 'mehr': ['Wir sind stärker, und sie wissen es. Lasst ihnen keine Zeit, Mut zu fassen.',
          'Heute entscheidet nicht der Mut allein. Haltet die Ordnung, und der Tag gehört uns.'],
 'sturm': ['Hinter dieser Mauer liegen Brot, Wein und ein Dach. Davor liegt nur Schlamm. Ich weiß, wo ich heute Nacht schlafen will.',
           'Mauern sind aus Stein. Die Männer darauf sind es nicht. Leitern nach vorn!'],
 'wacht': ['Hinter uns liegen unsere Häuser. Es gibt keinen Ort, an den wir zurückweichen könnten. Also weichen wir nicht.',
           'Sie wollen durch dieses Tor. Heute Abend sollen sie wissen, was es kostet.'],
 'heimat': ['Das ist unsere Erde. Unsere Väter haben sie bestellt, und unsere Kinder sollen es auch tun. Kein Schritt zurück!'],
 'nacht': ['Der Schnee macht uns alle gleich langsam. Aber wir haben den längeren Atem. Vorwärts, dann wird euch warm.'],
}
i = 0
for k, T in R.items():
    for n, t in enumerate(T, 1): L.append(dict(id=f'v_rede_{k}_{n}', lang='de', spk=RED[i % len(RED)], text=t)); i += 1
# Sprache: (XTTS-Sprache, Sprecher, {los, an, halt, ruf, flucht})
V = {
 'la': ('it', ['Marcos Rudaski', 'Gilberto Mathias'], dict(los=['Statim, domine!', 'Procedite!', 'Sequimini signa!'], an=['Impetum facite!', 'Gladios stringite!', 'In hostem!'], halt=['Consistite!', 'Ordines servate!', 'Manete!'], ruf=['Roma victrix!', 'Pro Roma!', 'Mars ultor!'], flucht=['Fugite!', 'Omnia perdita sunt!'])),
 'gr': ('es', ['Viktor Eka', 'Zacharie Aimilios'], dict(los=['Málista, strategé!', 'Embrós!', 'Próita!'], an=['Epíthesis!', 'Alalá! Alalá!', 'Epí tous polemíous!'], halt=['Stíte!', 'Ménete!', 'Fylásete tin táxin!'], ruf=['Eleléu! Eleléu!', 'Alalalalá!', 'Níki!'], flucht=['Févgete!', 'Pánta apólonto!'])),
 'it': ('it', ['Marcos Rudaski', 'Eugenio Mataracı'], dict(los=['Subito, signore!', 'Avanti!', 'In marcia!'], an=["All'attacco!", 'Addosso!', 'Caricate!'], halt=['Fermi!', 'Tenete la posizione!', 'Alt!'], ruf=['Vittoria!', 'Per la città!', 'San Giorgio!'], flucht=['Si salvi chi può!', 'Via! Via!'])),
 'fr': ('fr', ['Zacharie Aimilios', 'Luis Moray'], dict(los=['À vos ordres!', 'En avant, marche!', 'En route!'], an=['À la charge!', 'En avant! À l’attaque!', 'Chargez!'], halt=['Halte!', 'Tenez bon!', 'Serrez les rangs!'], ruf=['Vive la France!', 'Montjoie! Saint Denis!', 'Pour l’honneur!'], flucht=['Sauve qui peut!', 'Reculez! Reculez!'])),
 'es': ('es', ['Marcos Rudaski', 'Ferran Simen'], dict(los=['¡A la orden!', '¡Adelante!', '¡En marcha!'], an=['¡Al ataque!', '¡A ellos!', '¡Cargad!'], halt=['¡Alto!', '¡Mantened la línea!', '¡Quietos!'], ruf=['¡Santiago y cierra!', '¡Por la victoria!', '¡Sin cuartel!'], flucht=['¡Huid!', '¡Sálvese quien pueda!'])),
 'de': ('de', ['Wulf Carlevaro', 'Ludvig Milivoj'], dict(los=['Jawohl, Herr!', 'Vorwärts, marsch!', 'Wir rücken vor!'], an=['Angriff!', 'Drauf und dran!', 'Schlagt sie nieder!'], halt=['Halt! Schilde hoch!', 'Reihen schließen!', 'Stellung halten!'], ruf=['Für unser Land!', 'Zum Sieg!', 'Keiner weicht!'], flucht=['Zurück! Alles zurück!', 'Rette sich, wer kann!'])),
 'en': ('en', ['Royston Min', 'Torcull Diarmuid'], dict(los=['Aye, my lord!', 'Forward, march!', 'On the move!'], an=['Charge!', 'At them, lads!', 'Give them steel!'], halt=['Hold the line!', 'Stand fast!', 'Halt!'], ruf=['For the king!', 'Saint George!', 'Victory or death!'], flucht=['Fall back!', 'Run for your lives!'])),
 'no': ('de', ['Ludvig Milivoj', 'Baldur Sanjin'], dict(los=['Fram! Fram!', 'Já, herra!', 'Göngum!'], an=['Höggvið þá!'.replace('þ', 'th'), 'Til vápna!', 'Fram, drengir!'], halt=['Skjaldborg!', 'Standið!', 'Haldið!'], ruf=['Odin! Odin!', 'Thor hjálpi oss!', 'Sigur!'], flucht=['Flýið!', 'Til skipanna!'])),
 'ru': ('ru', ['Damjan Chapman', 'Viktor Eka'], dict(los=['Слушаюсь!', 'Вперёд!', 'Шагом марш!'], an=['В атаку!', 'Бей их!', 'Руби!'], halt=['Стой!', 'Держать строй!', 'Ни шагу назад!'], ruf=['Ура! Ура!', 'За землю нашу!', 'С нами Бог!'], flucht=['Бегите!', 'Спасайся!'])),
 'tr': ('tr', ['Ilkin Urbano', 'Eugenio Mataracı'], dict(los=['Emredersin!', 'İleri!', 'Yürüyün!'], an=['Hücum!', 'Saldırın!', 'Üzerlerine!'], halt=['Durun!', 'Safları sıklaştırın!', 'Yerinizde kalın!'], ruf=['Yiğitler, ileri!', 'Zafer bizim!', 'Vur ha!'], flucht=['Kaçın!', 'Geri çekilin!'])),
 'pe': ('tr', ['Ilkin Urbano', 'Suad Qasim'], dict(los=['Be çeşm, serdar!', 'Be piş!', 'Harekat!'], an=['Hamle!', 'Bezenid!', 'Betazid!'], halt=['İst!', 'Saf bebendid!', 'Paydar!'], ruf=['Piruzi!', 'Javid Şah!', 'İran! İran!'], flucht=['Fırar konid!', 'Begorizid!'])),
 'ar': ('ar', ['Suad Qasim', 'Ilkin Urbano'], dict(los=['أمرك يا سيدي!', 'إلى الأمام!', 'سيروا!'], an=['هجوم!', 'عليهم!', 'اضربوا!'], halt=['قفوا!', 'اثبتوا!', 'رصوا الصفوف!'], ruf=['النصر لنا!', 'يا أبطال!', 'إلى النصر!'], flucht=['اهربوا!', 'تراجعوا!'])),
 'zh': ('zh-cn', ['Xavier Hayasaka', 'Kazuhiko Atallah'], dict(los=['遵命！', '前进！', '跟我来！'], an=['杀！', '冲啊！', '进攻！'], halt=['停！', '守住！', '列阵！'], ruf=['必胜！必胜！', '杀敌报国！', '万胜！'], flucht=['快跑！', '撤退！撤退！'])),
 'ja': ('ja', ['Kazuhiko Atallah', 'Xavier Hayasaka'], dict(los=['承知！', '進め！', '行くぞ！'], an=['かかれ！', '突撃！', '討ち取れ！'], halt=['止まれ！', '守りを固めよ！', '動くな！'], ruf=['えいえいおう！', '勝ちどきを上げよ！', '我に続け！'], flucht=['退け！退け！', '逃げろ！'])),
 'ko': ('ko', ['Kazuhiko Atallah', 'Xavier Hayasaka'], dict(los=['예, 장군!', '전진하라!', '나를 따르라!'], an=['공격하라!', '돌격!', '쳐라!'], halt=['멈춰라!', '자리를 지켜라!', '대열을 맞춰라!'], ruf=['승리하리라!', '나라를 위하여!', '와! 와!'], flucht=['도망쳐라!', '후퇴하라!'])),
 'hi': ('hi', ['Kumar Dahl', 'Suad Qasim'], dict(los=['जो आज्ञा!', 'आगे बढ़ो!', 'चलो!'], an=['आक्रमण!', 'टूट पड़ो!', 'मारो!'], halt=['रुको!', 'डटे रहो!', 'पंक्ति बनाओ!'], ruf=['विजय हमारी है!', 'जय हो!', 'वीरों, आगे!'], flucht=['भागो!', 'पीछे हटो!'])),
 'sw': ('es', ['Abrahan Mack', 'Dionisio Schuyler'], dict(los=['Ndiyo, bwana!', 'Mbele!', 'Twendeni!'], an=['Shambulia!', 'Piga! Piga!', 'Wapigeni!'], halt=['Simama!', 'Shika mstari!', 'Tulieni!'], ruf=['Ushindi!', 'Simba! Simba!', 'Tutashinda!'], flucht=['Kimbia!', 'Rudi nyuma!'])),
 'na': ('es', ['Dionisio Schuyler', 'Abrahan Mack'], dict(los=['¡Quema, tecutli!', '¡Ma tiyacan!', '¡Xinechtocacan!'], an=['¡Xicmictican!', '¡Yaoyotl!', '¡Xiquimanacan!'], halt=['¡Ximoquetzacan!', '¡Oncan xiecan!'], ruf=['¡Tlatoani!', '¡Ocelotl! ¡Cuauhtli!', '¡Huitzilopochtli!'], flucht=['¡Xicholocan!'])),
}
for v, (lang, spk, D) in V.items():
    j = 0
    for k, T in D.items():
        for n, t in enumerate(T, 1): L.append(dict(id=f'v_{v}_{k}_{n}', lang=lang, spk=spk[j % 2], text=t)); j += 1
if __name__ == '__main__':
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'schlacht_stimmen.json'); json.dump(L, open(p, 'w'), ensure_ascii=False, indent=0); print(len(L), sum(len(x['text']) for x in L))
