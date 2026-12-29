"""Stellt alle Sprechzeilen zusammen: Zahlen ausgeschrieben, Alarmsaetze gesprochen statt geschrieben, Rolle und Sprechweise je Zeile. -> stimme.json"""
import json,re,sys,glob
Z=json.load(open('/home/claude/imperium/dev/pc/sprecher/zeilen.json'));P=json.load(open('/mnt/user-data/uploads/imperium-bilder/_neu/ab/alle_texte.json'))
SP=set()
for f in glob.glob('/home/claude/imperium/audio/x_*.json'):
    for k in json.load(open(f)): SP.add((k,f.split('/')[-1][:-5]))
paket=dict(SP);T={x['id']:x['text'] for x in P};T.update({x['id']:x['text'] for x in Z})
# Gesprochene Fassung (29.12., Moritz: „klingen trotzdem unnatuerlich“): kurze Saetze, wie jemand spricht, der gerade hereinkommt
NEU={
'rat_marschall_putsch_01':'Herr, er ist über den Rubikon. Mit dem ganzen Heer.',
'rat_marschall_putsch_warnung_01':'Herr, auf ein Wort. Einer deiner Feldherren sammelt Leute um sich. Sie rufen schon seinen Namen.',
'rat_kanzler_abfall_reich_01':'Sie haben sich losgesagt, Hoheit. Eine eigene Krone! Zahlen wir, erkennen wir sie an, oder kämpfen wir?',
'rat_kanzler_gegenkoenig_01':'Hoheit, es gibt einen Gegenkönig. Die fernen Provinzen sind schon bei ihm. Noch ist nichts verloren.',
'rat_kanzler_warn_bankrott_01':'Hoheit, die Kasse ist leer. Ich kann den Sold nicht mehr zahlen.',
'rat_kanzler_warn_hunger_01':'Die Speicher sind leer, Hoheit. In den Städten hungern sie schon.',
'rat_marschall_warn_belagerung_01':'Herr, sie belagern unsere Stadt. Lange halten die Männer das nicht durch.',
'rat_marschall_sieg_01':'Sieg, Hoheit! Sie laufen. Der Feind ist geschlagen.',
'rat_marschall_sieg_02':'Der Tag gehört uns!',
'rat_marschall_niederlage_01':'Wir sind geschlagen, Herr. Ich sammle, wer noch lebt.',
'rat_marschall_niederlage_02':'Es war bitter, Herr. Und sie werden nachsetzen.',
'rat_marschall_verloren_01':'Die Stadt ist gefallen, Herr. Wir holen sie zurück.',
'rat_marschall_erobert_01':'Die Stadt ist unser!',
'rat_marschall_warn_krieg_01':'Herr, es ist Krieg! Sie haben ihn uns heute erklärt.',
'rat_marschall_grenze_gefahr_01':'An der Grenze steht ein fremdes Heer, Herr. Die Mauern dort sind zu schwach.',
'rat_marschall_grenze_gefahr_02':'Sie stehen vor den Toren, Hoheit! Wir brauchen mehr Männer auf den Mauern.',
'rat_marschall_warn_pulver_01':'Kein Pulver mehr, Herr. Die Geschütze schweigen.',
'rat_marschall_warn_heilig_01':'Sie haben den Glaubenskrieg ausgerufen, Herr. Gegen uns.',
'rat_marschall_warn_heilig_02':'Sie kommen im Namen ihres Glaubens, Herr. Solche Männer geben nicht auf.',
'rat_marschall_foederaten_01':'Die Föderaten murren, Herr. Gib ihnen Gold. Oder einen Sieg.',
'rat_statthalter_warn_aufruhr_01':'Aufruhr, Hoheit! Die ganze Provinz ist auf den Beinen.',
'rat_statthalter_warn_seuche_01':'Eine Seuche, Hoheit. Sie sterben auf offener Gasse.',
'rat_statthalter_unruhe_01':'Es fehlt nicht mehr viel, Hoheit, dann brennt die Provinz. Ein Fest könnte sie beruhigen.',
'rat_diplomat_warn_bund_01':'Hoheit, sie haben sich verbündet. Alle. Gegen uns.',
'rat_diplomat_warn_praet_01':'An einem fremden Hof sitzt einer, der deinen Thron will. Das gefällt mir nicht.',
'rat_diplomat_warn_praet_02':'Der Anwärter ist bei unseren Feinden, Hoheit. Sie werden ihn benutzen.',
'rat_kanzler_warn_thron_01':'Hoheit, die Großen streiten schon um deine Nachfolge. Ganz offen.',
'rat_kanzler_warn_muede_01':'Das Land kann nicht mehr, Hoheit. Die Leute wollen Frieden, und sie zahlen kaum noch.',
'rat_kanzler_warn_muede_02':'Dieser Krieg dauert zu lange. Wenn wir weitermachen, gehen sie auf die Straße.',
'rat_kanzler_warn_union_bruch_01':'Es ist vorbei, Hoheit. Die beiden Kronen gehen getrennte Wege.',
'rat_gelehrter_warn_glaube_01':'Der Glaube ist gespalten, Hoheit. In jeder Stadt predigen sie jetzt gegeneinander.',
'rat_gelehrter_warn_bann_01':'Man hat uns verstoßen, Hoheit. Das Volk hat Angst. Wir sollten Buße tun.',
'rat_gelehrter_warn_bann_02':'Der Bann liegt auf uns. Selbst alte Freunde meiden uns jetzt.',
'rat_kanzler_volk_warnung_01':'Herr, ein Volk will gehen. Vier Runden noch, dann ist es zu spät.',
'rat_kanzler_volk_abfall_01':'Sie sind fort, Hoheit. Sie haben jetzt einen eigenen Fürsten. Was tun wir?',
'rat_kanzler_volk_wortbruch_01':'Wir haben unser Wort gebrochen. Das vergessen sie uns nicht.',
'rat_gov_warnung_abfall_01':'Man hat mich lange übergangen. Sehr lange. Auch meine Treue hat Grenzen.',
'rat_kanzler_thronstreit_warnung_01':'Der Herrscher wird alt, und ein Verwandter wartet nur darauf. Noch können wir ihm den Anspruch abkaufen.',
'rat_kanzler_kasse_knapp_01':'Es wird eng, Hoheit. Mit höheren Steuern kämen wir über die nächsten Runden.',
'rat_kanzler_sold_01':'Der Sold frisst uns auf. Wir müssen Männer entlassen, oder ich brauche neue Einnahmen.',
'rat_marschall_ruestung_pulver_01':'Das Pulver geht zur Neige, Herr. Ein Nachbar hat welches. Kaufen wir es, solange er noch liefert.',
'rat_marschall_ruestung_waffen_01':'Wir führen Krieg, und die Zeughäuser sind leer. Herr, wir brauchen Waffen.',
'rat_statthalter_statthalter_untreu_01':'Einer der Statthalter spielt sein eigenes Spiel, Hoheit. Wir sollten schneller sein als er.',
'rat_diplomat_frieden_01':'Der Frieden ist besiegelt. Endlich Ruhe.',
'rat_gelehrter_entdeckung_01':'Hoheit, es ist gelungen! Kommt und seht es Euch an.',
'rat_kanzler_wunder_01':'Es steht, Hoheit. Davon wird die Welt noch lange reden.'}
E1=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];ZE=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig']
def wort(n,ende=True):
    if n==0: return 'null'
    if n>=1000: r=n%1000;return (wort(n//1000,False)+'tausend')+(wort(r,ende) if r else '')
    if n>=100: r=n%100;return E1[n//100]+'hundert'+(wort(r,ende) if r else '')
    if n<20: return 'eins' if n==1 and ende else E1[n]
    return (E1[n%10]+'und' if n%10 else '')+ZE[n//10]
def jahr(n): return wort(n//100,False)+'hundert'+(wort(n%100) if n%100 else '') if 1100<=n<2000 else wort(n)
ORD={'1':'Erste','2':'Zweite','3':'Dritte','4':'Vierte','5':'Fünfte'}
ROEM={'I':'der Erste','II':'der Zweite','III':'der Dritte','IV':'der Vierte','VII':'die Siebte','XIV':'der Vierzehnte'}
def ordn(n): return {1:'erst',3:'dritt',7:'siebt',8:'acht'}.get(n,wort(n)+('t' if n<20 else 'st'))+'en'
def zahlen(t):
    t=re.sub(r'\b(Leo|Friedrich|Kleopatra|Süleyman|Ludwig|Wilhelm|Karl) (XIV|VII|III|II|IV|I)\b\.?',lambda m:m[1]+' '+ROEM[m[2]],t)
    t=re.sub(r'\b(\d{1,2})\.(?= (?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahrhundert|Tag|Mai))',lambda m:ordn(int(m[1])),t)
    t=re.sub(r'(\d)[.\u202f ](\d{3})\b',r'\1\2',t);t=re.sub(r'\b(\d{4}) bis (\d{4})\b',lambda m:jahr(int(m[1]))+' bis '+jahr(int(m[2])),t)
    t=re.sub(r'\b(\d{3,4})(?= Mann| Schiffe| Krieger| Reiter| Kilometer| Männer| Soldaten| Menschen)',lambda m:wort(int(m[1])),t)
    t=re.sub(r'\d+',lambda m:jahr(int(m[0])),t);return t.replace('„','').replace('“','').replace('–',',').replace(' ,',',').replace('…','.')
RO={'gov':'statthalter'}
L=[]
for k,p in sorted(SP,key=lambda a:(a[1],a[0])):
    if k not in T: print('ohne Text',k,p);continue
    r='erzaehler'
    if k.startswith('rat_'): r=k.split('_')[1];r=RO.get(r,r)
    t=zahlen(NEU.get(k,T[k]));al=k in NEU
    L.append(dict(id=k,paket=p,rolle=r,text=t,**({'alarm':1} if al else {})))
print(len(L),'Zeilen',sum(len(x['text']) for x in L),'Zeichen',{r:sum(x['rolle']==r for x in L) for r in {x['rolle'] for x in L}})
print('unbenutzt NEU:',[k for k in NEU if k not in paket]);print('Rest Ziffern',[x['text'] for x in L if re.search(r'\d',x['text'])][:5])
import random;random.seed(1)
for x in random.sample([x for x in L if re.search('hundert|tausend',x['text'])],12):
    m=re.search(r'.{0,40}\S*(hundert|tausend)\S*.{0,25}',x['text']);print('  ',m[0])
print('  Roemisch:',sorted({m for x in L for m in re.findall(r'\b\w+ [IVX]{1,4}\.?\b',x['text'])})[:40])
json.dump(L,open('stimme.json','w'),ensure_ascii=False,indent=0)
