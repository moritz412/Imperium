"""Auswahl aus 67_bild_nach3 (30.12., gesichtet): Luecken aus wahl66; wird in die Pakete pk_ku_korea/sea/na ergaenzt. Aus imperium-bilder: python3 wahl67.py"""
W=dict(korea="heirat m c;soeldner m e;thron m c;unrest m c",sea="heirat m c,n c;soeldner a d,m f,n d;thron n c",
 na="conq a d,n d;denker a f,m c,n c;erbstreit n e;feldherr a d,m c,n c;feuer n d;gelehrte a f,m c,n e;haendler n c;heirat n d;revolt n c;seuche n c;soeldner n c;thron a c,m d,n d;unrest n c")
if __name__=='__main__':
    from PIL import Image
    import io,json,base64,os
    for r,t in W.items():
        f=f'_neu/ku/pk_ku_{r}.json';d=json.load(open(f))
        for q in t.split(';'):
            e,L=q.split(' ',1)
            for zv in L.split(','):
                z,v=zv.split();im=Image.open(f'warteschlange/67_bild_nach3/out/ev_{e}_{r}_{z}1_{v}.webp').convert('RGB').resize((1024,585),Image.LANCZOS)
                b=io.BytesIO();im.save(b,'WEBP',quality=74,method=6);d[f'ev_{e}_{r}_{z}1']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
        g=f'_neu/ku/neu_pk_ku_{r}.json';json.dump(d,open(g,'w'));print(r,len(d),os.path.getsize(g))
