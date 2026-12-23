import math
def maeander(col,bg='none',s=18):
    d='M0 15H15V3H5V10H9V7';return f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='{s}' height='{s}' viewBox='0 0 18 18'%3E%3Cpath d='M0 16H16V2H4V11H11V7H8' fill='none' stroke='{col.replace('#','%23')}' stroke-width='1.8'/%3E%3Cpath d='M16 16H18' stroke='{col.replace('#','%23')}' stroke-width='1.8'/%3E%3C/svg%3E\")"
S={
0:dict(kar='bare0',font="'Cinzel'",reich='Rom',titel='Konsul der Republik',jahr='CCC',jt='300 vor Christus',stadt='Roma',land='Hauptstadt in Latium',satz='Die Mauern sind mit 1.680 Mann besetzt. Das Volk ist zufrieden.',gold='320',plus='+23',
  rollen=[('f_market','Handelsplatz','+18 Gold'),('f_walls','Kastell','hält die Grenze'),('f_farm','Kornkammer','Stadt wächst')],knopf='Truppen ausheben',gen='Decimus Valerius',genw='Legat, dreimal siegreich',heer='Legio I',port='f_gp_e0_0',
  u=[('f_u_e0_sword','Hastati',120),('f_u_e0_sword','Hastati',120),('f_u_e0_spear','Triarier',96),('f_u_e0_missile','Leichte',110),('f_u_e0_cav','Reiter',60)],frage='Was soll aus der Stadt werden?'),
2:dict(kar='bare2',font="'Almendra'",reich='Königreich Italien',titel='König und Lehnsherr',jahr='Anno 945',jt='',stadt='Benevent',land='Königsstadt im Süden',satz='Die Burg halten 1.200 Mann. Der Bischof murrt über den Zehnten.',gold='410',plus='+62',
  rollen=[('m_b_market_e2','Zunftstadt','+31 Gold'),('m_b_walls_e2','Burg','hält die Mark'),('m_b_temple_e2','Domstadt','Ordnung')],knopf='Vasallen rufen',gen='Graf Berengar',genw='Lehnsmann, treu',heer='Aufgebot des Südens',port='m_gp_e2_0',
  u=[('m_u_e2_cav','Ritter',60),('m_u_e2_cav','Ritter',52),('m_u_e2_sword','Knechte',120),('m_u_e2_spear','Landwehr',140),('m_u_e2_missile','Armbrust',90)],frage='Welches Recht erhält die Stadt?'),
4:dict(kar='bare4',font="'Bodoni Moda'",reich='Königreich Griechenland',titel='Nationalstaat',jahr='1793',jt='im Herbst',stadt='Theben',land='Hauptstadt in Böotien',satz='In den Forts liegen 57 Bataillone. Das Parlament verlangt Frieden mit Preußen.',gold='600',plus='+363',
  rollen=[('s_b_market_e4','Börsenstadt','+140 Gold'),('s_b_walls_e4','Festungsring','hält die Küste'),('s_b_library_e4','Akademie','Forschung')],knopf='Regimenter ausheben',gen='General Kolettis',genw='Stratege, ehrgeizig',heer='III. Armeekorps',port='s_gp_e4_0',
  u=[('s_u_e4_sword','Grenadiere',800),('s_u_e4_spear','Linie',940),('s_u_e4_missile','Jäger',620),('s_u_e4_cav','Husaren',400),('s_u_e4_art','Batterie',12)],frage='Wofür arbeitet diese Stadt?')}
def ikon(e):  # sechs einfache Zeichnungen
    P={'Reich':'M12 3l2.6 5.6 6 .7-4.4 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.4 9.300l6-.7z','Verträge':'M6 4h11v13a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3zM9 8h5M9 11h5M9 14h3','Schatz':'M4 9c0-3 16-3 16 0v10H4zM4 12h16M12 11v4','Hof':'M7 21V4l2 2 3-3 3 3 2-2v17M7 13h10M5 21h14','Wissen':'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14','Chronik':'M19 3C12 5 8 11 6 21M8 15c5 0 9-4 11-12M4 21h6','Menü':'M5 7h14M5 12h14M5 17h14'}
    return P
CSS={
0:"""
.top{background:linear-gradient(#0000,#0003),url(a/marmor.jpg);background-size:auto,1500px;color:#3a2a22;border-bottom:3px solid #57452c;box-shadow:inset 0 2px 0 #fff8,inset 0 -9px 0 -2px #cbbf a5,0 5px 14px #0009}
.top:after{content:'';position:absolute;left:0;right:0;bottom:-13px;height:9px;background:%MA_D% repeat-x #d9b46c;background-size:9px 9px;box-shadow:0 3px 6px #0008}
.tuch{background:linear-gradient(90deg,#0004,#0000 15% 80%,#0004),url(a/putz_rot.jpg);color:#f2dfb4;clip-path:polygon(0 0,100% 0,100% 88%,83% 100%,67% 88%,50% 100%,33% 88%,17% 100%,0 88%)}
.zahl{font-weight:600}
.pan{background:linear-gradient(#0000 calc(100% - 92px),#7b2a1f 0 calc(100% - 89px),#0000 0),linear-gradient(#0000 calc(100% - 89px),#2c2623e8 0),url(a/putz_creme.jpg);color:#33251c;box-shadow:0 0 0 2px #2b211a,0 0 0 6px #b08a4c,0 0 0 8px #2b211a,0 14px 34px #000a}
.pan:before{content:'';position:absolute;inset:11px 11px 101px;border:1.500px solid #7b2a1f;opacity:.55;pointer-events:none}
.pan h1{color:#6f2419;letter-spacing:.06em}.kopfbild{box-shadow:0 0 0 2px #2a1512,0 0 0 4px #c9a45c}
.rolle .b{background:url(a/putz_ocker.jpg);background-size:260px;box-shadow:0 0 0 2px #2a1512,0 0 0 3.500px #b08a4c}
.rolle.an .b{box-shadow:0 0 0 2px #2a1512,0 0 0 5px #7b2a1f}
.gut{color:#573a0e}
.kn{background:url(a/marmor.jpg);background-size:900px;margin-top:36px!important;color:#33251c;box-shadow:inset 0 2px 0 #fff9,inset 0 -3px 0 #a3957a,0 3px 0 #120d0b,0 5px 9px #0008;font-weight:700;letter-spacing:.03em}
.trenn{height:9px;background:%MA_L% repeat-x center;background-size:9px 9px;opacity:.8}
.heer{background:url(a/putz_schwarz.jpg);color:#efdcb4;box-shadow:0 0 0 2px #1a0f0c,0 0 0 6px #b08a4c,0 0 0 8px #1a0f0c,0 10px 30px #000a}
.karte{background:url(a/putz_ocker.jpg);background-size:330px;box-shadow:0 0 0 2px #1a0f0c}.karte .m{background:#2c2320;color:#f3dfb2}.karte .n{color:#3b1d12}
.port{box-shadow:0 0 0 2px #1a0f0c,0 0 0 5px #d3a95a}
.med{background:radial-gradient(circle at 35% 30%,#4a4038,#2c2521 60%,#191412);color:#e6b069;box-shadow:inset 0 0 0 2px #191412,inset 0 0 0 4px #b08a4c,inset 0 0 0 5px #191412,0 4px 9px #0009}
.schild{background:url(a/marmor.jpg);background-size:700px;color:#46261c;box-shadow:0 2px 4px #0008}
.runde{background:radial-gradient(circle,#0000 58%,#0002 59% 62%,#0000 63%),url(a/marmor.jpg);background-size:auto,600px;color:#33251c;box-shadow:0 0 0 3px #57452c,0 0 0 8px #d9ceb6,0 0 0 10px #57452c,0 8px 20px #000a}
""",
2:"""
.top{background:linear-gradient(#0002,#0004),url(a/eiche.jpg);color:#f0dfb8;border-bottom:4px solid #2a1a0d;box-shadow:inset 0 2px 0 #fff2,0 5px 14px #0009}
.top:after{content:'';position:absolute;left:0;right:0;bottom:4px;height:5px;background:repeating-linear-gradient(90deg,#c39a3e 0 10px,#8f2a22 10px 14px,#c39a3e 14px 24px,#24446e 24px 28px);opacity:.9}
.tuch{background:linear-gradient(90deg,#0004,#0000 15% 80%,#0004),linear-gradient(135deg,#8c231d 50%,#27497a 50%);color:#f6e5b8;clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%)}
.pan{background:url(a/perg.jpg);background-size:100% 100%;color:#3a2415;box-shadow:0 14px 34px #000a;clip-path:polygon(0 .6%,12% 0,30% .5%,55% 0,80% .6%,100% 0,99.400% 20%,100% 45%,99.300% 70%,100% 100%,70% 99.500%,45% 100%,20% 99.400%,0 100%,.7% 60%,0 30%)}
.pan h1{color:#7e1d17;font-weight:700;margin-top:20px!important;margin-bottom:9px!important}.pan h1:first-letter{font-size:1.45em;line-height:.9;color:#f3d88e;background:#27497a;box-shadow:0 0 0 2px #c39a3e;padding:0 6px;margin-right:5px}
.kopfbild{box-shadow:0 0 0 2px #3a2415,0 0 0 6px #c9a14a,0 0 0 8px #3a2415}
.rolle .b{background:#e8c66d linear-gradient(135deg,#f3dc92,#cf9f3f 60%,#e9cc7c);box-shadow:0 0 0 1.500px #3a2415}
.rolle:nth-child(2) .b{background:#27497a repeating-conic-gradient(#27497a 0 25%,#2f568c 0 50%) 0 0/14px 14px}.rolle:nth-child(3) .b{background:#8c231d repeating-conic-gradient(#8c231d 0 25%,#9c2f26 0 50%) 0 0/14px 14px}
.rolle.an .b{box-shadow:0 0 0 1.500px #3a2415,0 0 0 5px #c9a14a,0 0 0 6.500px #3a2415}
.gut{color:#2e5a35}
.kn{background:radial-gradient(ellipse at 50% 20%,#a8352b,#7e1d17);color:#f8e6bd;border-radius:3px;box-shadow:inset 0 0 0 2px #5e120e,inset 0 0 0 3px #d8ae55,0 4px 9px #0006;font-weight:700}
.trenn{height:14px;background:radial-gradient(circle at 50% 50%,#8c231d 0 3px,#0000 3.500px) 0 0/28px 14px,radial-gradient(ellipse at 50% 50%,#2e5a35 0 4px,#0000 4.500px) 14px 0/28px 14px,linear-gradient(#0000 6px,#3a2415 6px 7px,#0000 7px)}
.heer{background:url(a/eiche.jpg);color:#f0dfb8;box-shadow:inset 0 0 0 3px #2a1a0d,inset 0 0 0 5px #b98f3d,0 10px 30px #000a}
.karte{background:url(a/perg.jpg);background-size:100% 100%;box-shadow:0 2px 6px #000a}.karte .m{background:#7e1d17;color:#f8e6bd}.karte .n{color:#3a2415}
.port{box-shadow:0 0 0 2px #2a1a0d,0 0 0 5px #c9a14a}
.med{background:radial-gradient(circle at 38% 30%,#b5382e,#8c231d 55%,#5e120e);color:#f3d9a4;box-shadow:inset 0 0 0 5px #8c231d,inset 0 2px 7px 5px #0006,0 4px 9px #0009;border-radius:48% 52% 50% 50%/52% 49% 51% 48%!important}
.schild{background:url(a/perg.jpg);background-size:100% 100%;color:#3a2415;box-shadow:0 2px 4px #0008}
.runde{background:radial-gradient(circle,#27497a 0 56%,#c9a14a 57% 60%,#8c231d 61%);color:#f6e5b8;box-shadow:0 0 0 3px #c9a14a,0 0 0 5px #2a1a0d,0 8px 20px #000a}
""",
4:"""
.top{background:linear-gradient(#0001,#0004),url(a/mahagoni.jpg);color:#efe6d0;border-bottom:2px solid #c2a25c;box-shadow:inset 0 2px 0 #fff3,0 5px 14px #0009}
.tuch{background:linear-gradient(90deg,#0004,#0000 15% 80%,#0004),linear-gradient(#24477f 0 50%,#ece5d3 50%);color:#fff;clip-path:polygon(0 0,100% 0,100% 100%,50% 86%,0 100%)}.tuch small{color:#24324e!important}
.pan{background:url(a/buetten.jpg);color:#22201f;box-shadow:0 0 0 1px #6a604c,0 14px 34px #000a}
.pan:before{content:'';position:absolute;inset:9px;border:3px double #8a6a2e;pointer-events:none}.pan:after{content:'';position:absolute;inset:16px;border:1px solid #22201f;pointer-events:none;opacity:.6}
.pan h1{font-weight:500;letter-spacing:.01em;color:#24427a}.kopfbild{filter:none;box-shadow:0 0 0 1px #22201f}
.rolle .b{background:none;box-shadow:0 0 0 1px #22201f}.rolle.an .b{box-shadow:0 0 0 1px #22201f,0 0 0 4px #ece0c2,0 0 0 6px #a5382b}
.gut{color:#8a2d22}
.kn{background:url(a/tuch_blau.jpg);color:#f3ead2;box-shadow:inset 0 0 0 3px #263a66,inset 0 0 0 4px #c2a25c,0 3px 8px #0006;font-weight:500}
.trenn{height:9px;background:linear-gradient(90deg,#24427a 33.3%,#efe4c8 0 66.6%,#24427a 0);box-shadow:0 0 0 1px #8a6a2e;height:5px}
.heer{background:url(a/tuch_blau.jpg);color:#f0e6cc;box-shadow:0 0 0 2px #c2a25c,0 0 0 5px #1d2a48,0 0 0 6px #c2a25c,0 10px 30px #000a}
.karte{background:url(a/buetten.jpg);background-size:500px;box-shadow:0 2px 5px #0009}.karte .m{background:#8f3026;color:#f8ecd0}.karte .n{color:#22201f}
.port{box-shadow:0 0 0 1px #22201f,0 0 0 4px #c2a25c;background:#e8e0cb}
.med{background:radial-gradient(circle at 35% 28%,#f0d894,#c2a25c 45%,#8c6d31);color:#2b2113;box-shadow:inset 0 0 0 2px #8c6d31,inset 0 0 0 3px #f0d894,0 4px 9px #0009}
.schild{background:url(a/buetten.jpg);color:#22201f;box-shadow:0 2px 4px #0008}
.runde{background:radial-gradient(circle,#f4eedd 0 60%,#c2a25c 61% 64%,#f0d894 66%,#8c6d31);color:#22201f;box-shadow:0 0 0 1px #4a3a1a,0 8px 20px #000a}
"""}
for e,d in S.items():
    css=CSS[e].replace('#cbbf a5','#cbbfa5').replace('%MA_D%',maeander('#4a3622')).replace('%MA_L%',maeander('#7b2a1f'))
    ik=ikon(e);rail=''.join(f'<div class="rk"><div class="med"><span style="-webkit-mask:url(a/i_{b}.png) center/contain no-repeat"></span></div><div class="schild">{n}</div></div>' for n,b in [('Reich','reich'),('Verträge','export'),('Schatz','laden'),('Hof','hof'),('Wissen','forschung'),('Chronik','chronik'),('Menü','menu')])
    roll=''.join(f'<div class="rolle{" an" if i==0 else ""}"><div class="b"><img src="a/{b}.png"></div><b>{n}</b><i class="gut">{w}</i></div>' for i,(b,n,w) in enumerate(d['rollen']))
    kart=''.join(f'<div class="karte"><img src="a/{b}.png"><div class="n">{n}</div><div class="m">{m}</div></div>' for b,n,m in d['u'])
    ff=''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(f/{p}/files/{p}-latin-{w}-normal.woff2)}}" for fam,p,ws in [('Cinzel','cinzel',(500,700)),('Almendra','almendra',(400,700)),('Bodoni Moda','bodoni-moda',(500,700)),('Alegreya','alegreya',(400,500,700))] for w in ws)+"@font-face{font-family:'Alegreya';font-style:italic;font-weight:400;src:url(f/alegreya/files/alegreya-latin-400-italic.woff2)}"
    html=f"""<!doctype html><meta charset=utf-8><style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1180px;height:820px;overflow:hidden;position:relative;font:400 17px/1.32 Alegreya;font-variant-numeric:lining-nums;background:url({d['kar']}.png)}}
h1,h2,.kn,.reich,.jahr,.rundet{{font-family:{d['font']},serif}}
.top{{position:absolute;left:0;right:0;top:0;height:50px;z-index:3}}.tuch{{position:absolute;left:26px;top:0;width:190px;height:98px;z-index:4;text-align:center;padding-top:12px;filter:drop-shadow(0 6px 6px #0008)}}.reich{{font-size:{'25px' if e==0 else '17px'};font-weight:700;line-height:1.05;letter-spacing:{'.12em' if e==0 else '0'}}}.tuch small{{font:italic 400 14px Alegreya;display:block;margin-top:{'5px' if e<4 else '12px'}}}
.gold{{position:absolute;left:246px;top:11px;font-size:21px;font-weight:700;z-index:5;display:flex;gap:8px;align-items:center}}.gold i{{font-weight:400;font-size:17px}}.mz{{width:23px;height:23px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f7e3a0,#cf9f3f 60%,#8a6320);box-shadow:inset 0 0 0 2px #a87d2c,0 1px 2px #0008}}
.jahr{{position:absolute;left:0;right:0;top:9px;text-align:center;font-size:24px;font-weight:{500 if e==4 else 700};z-index:5}}.jahr i{{font:italic 400 16px Alegreya;margin-left:10px}}
.pan{{position:absolute;left:28px;top:128px;width:322px;padding:24px 26px 24px;z-index:2}}.pan h1{{font-size:{'31px' if e==0 else '34px'};line-height:1.05;margin:14px 0 4px}}.land{{font-style:italic;font-size:17px;opacity:.92}}.satz{{margin:8px 0 11px}}
.kopfbild{{height:104px;background-size:cover;background-position:50% 56%}}.trenn{{margin:0 0 10px}}.frage{{font-weight:700;margin-bottom:10px}}
.rollen{{display:flex;gap:12px}}.rolle{{flex:1 1 0;min-width:0;text-align:center;font-size:14.500px;line-height:1.15}}.rolle .b{{height:76px;margin-bottom:8px;display:grid;place-items:center;overflow:hidden}}.rolle img{{width:86px;height:86px;object-fit:contain}}.rolle b{{display:block;font-size:14px;margin:0 -5px}}.rolle i{{font-size:14px}}
.kn{{margin-top:15px;height:46px;display:grid;place-items:center;font-size:17px}}
.heer{{position:absolute;left:392px;bottom:22px;height:158px;width:610px;padding:14px;display:flex;gap:12px;z-index:2}}.port{{width:92px;height:92px;overflow:hidden;margin:3px 3px 6px}}.port img{{width:100%;display:block}}.gen{{width:122px;line-height:1.1;font-size:15px}}.gen i{{font-size:13.500px}}.karten{{display:flex;gap:8px;flex:1}}
.karte{{flex:1;position:relative;height:130px;overflow:hidden;text-align:center}}.karte img{{width:112%;margin:-2px -6% 0;height:92px;object-fit:contain;display:block}}.karte .n{{font-size:14px;font-weight:700;line-height:1;position:absolute;left:0;right:0;bottom:23px}}.karte .m{{position:absolute;left:0;right:0;bottom:0;height:19px;line-height:19px;font-size:14.500px;font-weight:700}}
.rail{{position:absolute;right:20px;top:74px;z-index:2;display:flex;flex-direction:column;gap:7px}}.rk{{text-align:center;width:72px}}.med{{width:52px;height:52px;border-radius:50%;margin:0 auto -5px;display:grid;place-items:center}}.med span{{width:33px;height:33px;background:currentColor;display:block}}.schild{{position:relative;font-size:14px;font-weight:700;line-height:18px;padding:0 4px;display:inline-block}}
.runde{{position:absolute;right:32px;bottom:26px;width:112px;height:112px;border-radius:50%;display:grid;place-items:center;text-align:center;z-index:2}}.rundet{{font-size:{'15px' if e==0 else '17px'};font-weight:700;line-height:1.1}}
{css}</style><div class=top></div><div class=tuch><div class=reich>{d['reich']}</div><small>{d['titel']}</small></div><div class=gold style="color:{'#3a2a22' if e==0 else '#f0dfb8'}"><span class=mz></span>{d['gold']} <i>{d['plus']} je Runde</i></div><div class=jahr style="color:{'#33251c' if e==0 else '#f0dfb8'}">{d['jahr']}<i>{d['jt']}</i></div>
<div class=pan><div class=kopfbild style="background-image:url({'st%d.png'%e})"></div><h1>{d['stadt']}</h1><div class=land>{d['land']}</div><div class=satz>{d['satz']}</div><div class=trenn></div><div class=frage>{d['frage']}</div><div class=rollen>{roll}</div><div class=kn>{d['knopf']}</div></div>
<div class=heer><div class=gen><div class=port><img src="a/{d['port']}.png"></div><b>{d['gen']}</b><br><i>{d['heer']}</i></div><div class=karten>{kart}</div></div><div class=rail>{rail}</div><div class=runde><div class=rundet>Runde<br>beenden</div></div>"""
    import re;html=re.sub(r'(\d\.\d)00(px|%)',r'\1\2',html)
    open(f'mock{e}.html','w').write(html)
