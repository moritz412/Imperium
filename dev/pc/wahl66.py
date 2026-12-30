"""Auswahl aus 66_bild_kultur3 (30.12., gesichtet): Korea, Suedostasien, Nordamerika. Aussortiert: weisse Brautkleider, roemisch wirkende Soeldner, Schrift, Tipis im Waldland, baertige Europaeer als Haudenosaunee. Auf dem Laptop aus imperium-bilder: python3 wahl66.py -> _neu/ku/pk_ku_<raum>.json"""
W=dict(korea="conq a b,m b,n b;denker a b,m a,n b;erbstreit a a,m a,n b;ernte a b,m b,n b;feldherr a a,m a,n b;feuer a b,m b,n a;gelehrte a a,m a,n a;haendler a a,m a,n a;heirat a a,n b;krank a a,m a,n a;lost a a,m a,n b;revolt a b,m a,n a;seuche a b,m a,n a;soeldner a b,n b;thron a a,n b;triumph a b,m b,n a;ueberfall a a,m b,n b;unrest a a,n b",
 sea="conq a a,m b,n b;denker a a,m b,n b;erbstreit a a,m b,n a;ernte a a,m a,n b;feldherr a b,m b,n a;feuer a a,m b,n a;gelehrte a b,m b,n b;haendler a b,m a,n b;heirat a b;krank a a,m a,n a;lost a a,m a,n b;revolt a a,m b,n b;seuche a b,m b,n b;thron a b,m b;triumph a a,m a,n b;ueberfall a b,m b,n a;unrest a b,m b,n a",
 na="conq m a;erbstreit a b,m b;ernte a b,m a,n a;feuer a a,m b;haendler a a,m a;heirat m b;krank m b,n a;lost a a,m a,n a;revolt a a,m a;seuche a b,m a;soeldner a b,m b;triumph a a,m a,n a;ueberfall a a,m b,n b;unrest a b,m a")
if __name__=='__main__':
    from PIL import Image
    import io,json,base64,os
    for r,t in W.items():
        d={}
        for q in t.split(';'):
            e,L=q.split(' ',1)
            for zv in L.split(','):
                z,v=zv.split();im=Image.open(f'warteschlange/66_bild_kultur3/out/ev_{e}_{r}_{z}1_{v}.webp').convert('RGB').resize((1024,585),Image.LANCZOS)
                b=io.BytesIO();im.save(b,'WEBP',quality=74,method=6);d[f'ev_{e}_{r}_{z}1']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
        f=f'_neu/ku/pk_ku_{r}.json';json.dump(d,open(f,'w'));print(r,len(d),os.path.getsize(f))
