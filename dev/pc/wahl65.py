"""Auswahl aus 65_bild_kultur2 (30.12., gesichtet): je Ereignis und Raum 'Zeit Variante'. Fehlt eine Zeit, war kein Bild brauchbar (schwebende Reiter, Strommasten, Schrift, Tipis, Pferde/Räder in Altamerika).
Auf dem Laptop aus imperium-bilder: python3 wahl65.py  ->  _neu/ku/pk_kv_<raum>.json. Alle zwölf Ereignisse gesichtet."""
W=dict(
conq="afrika a b,m a,n a;china a b,m b,n b;indien a b,m b,n a;japan a b,m a,n b;meso a b,m a,n a;nord a b,m b,n b;orient a a,m a,n b;steppe m a,n b",
ernte="afrika a b,m a,n b;china a a,m b,n b;indien a b,m b,n b;japan a a,m b,n b;meso m b,n b;nord a b,m b,n a;orient a a,m a,n a;steppe m b,n b",
feldherr="afrika a a,m a,n a;china a b,m b,n b;indien a a,m b,n b;japan a b,m b,n a;nord a a,m b,n b;orient a a,m a,n b;steppe a a,m a,n a",
lost="afrika a a,m a,n b;china a a,m b,n a;indien a b,m a,n a;japan a a,m b,n b;meso m a,n b;nord a a,m a,n b;orient a b,m a,n b;steppe a b,m a,n a",
revolt="afrika a a,m a,n a;china a b,m a,n a;indien a a,m a,n b;japan a b,m a,n a;nord a a,m a,n a;orient a a,m b,n a;steppe m a,n b",
seuche="afrika a a,m b,n a;china a b,m b,n b;indien a b,m b,n b;japan a a,m b;meso m a,n a;nord a a,m b,n b;orient a a,m b,n b;steppe m a,n a",
soeldner="afrika a a,m b,n a;china a a,n a;indien a a,m a,n b;japan m b,n a;meso n b;nord a a,m a,n a;orient a a,m a,n a;steppe a a,m b,n a",
ueberfall="afrika a b,m a,n b;china a b,m a,n b;indien a a,m a,n a;japan a a,m a;nord a a,m b;orient a a,m b,n a;steppe n a",
unrest="afrika a b,m b,n a;china a b,m b,n b;indien a a,m b,n b;japan a b,m b;meso a a,m b,n b;nord a b,m a;orient a a,m b,n b;steppe m b,n a",
denker="afrika a a,m b,n b;china a b,m b,n b;indien a a,m a,n b;japan a a,m a,n a;meso n b;nord a b,m a,n a;orient a b,m b,n b;steppe a a,m b,n b",
feuer="afrika a b,m a,n b;china a a,m b,n b;indien a b,m a,n a;japan a b,m a,n a;meso a b,m b,n a;nord a b,m b,n a;orient a b,m b,n b;steppe a a,m a,n a",
triumph="afrika a b,m b,n b;china a b,m a,n a;indien a b,m b,n a;japan a b,m a,n a;meso a a,m b,n a;nord a a,m b,n b;orient a b,m a,n a;steppe a b,m b,n b",
# Nachlieferung 64_e_bild_nach2 (Varianten e-h): Hochzeiten ohne Gitarre und Lücken aus v503
erbstreit="china m f",gelehrte="japan n h;meso n f",heirat="afrika a f,m g;china m e;japan a g;meso a f;nord n e;orient a g,m f,n h",krank="steppe a e")
if __name__=='__main__':
    from PIL import Image
    import io,json,base64,os
    P={}
    for e,t in W.items():
        for q in t.split(';'):
            r,L=q.split(' ',1)
            for zv in L.split(','):
                z,v=zv.split();im=Image.open(f'warteschlange/{"64_e_bild_nach2" if v in "efgh" else "65_bild_kultur2"}/out/ev_{e}_{r}_{z}1_{v}.webp').convert('RGB').resize((1024,585),Image.LANCZOS)
                b=io.BytesIO();im.save(b,'WEBP',quality=74,method=6);P.setdefault(r,{})[f'ev_{e}_{r}_{z}1']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    os.makedirs('_neu/ku',exist_ok=True)
    for r,d in P.items(): f=f'_neu/ku/pk_kv_{r}.json';json.dump(d,open(f,'w'));print(r,len(d),os.path.getsize(f))
