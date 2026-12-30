"""Komponierte Kartenstuecke ins Spiel: python3 einbau.py <ordner mit wav> schluessel=Datei ...   (Lautheit wie die uebrigen Stuecke, -22,6 LUFS; danach OFF_MAN-Groesse, OFF_VER und PKV)"""
import sys,re,json,base64,subprocess,os
W=os.path.abspath(__file__+'/../../../..');PK=dict(rom_ant='eu',gri_ant='eu',kelt='eu',byz_ma='eu',eu_ma='eu',eu_nz='eu',eu_nap='eu',orient_ma='or',osman='or',afrika='or',habescha='or',indien='or',china='as',japan='as',suedost='as',steppe='as',meso='as',anden='as',nordam='as')
for a in sys.argv[2:]:
    k,n=a.split('=');q=f'{sys.argv[1]}/{n}.wav';z=f'{W}/audio/m_{PK[k]}.json'
    r=subprocess.run(['ffmpeg','-hide_banner','-i',q,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;l=float(re.findall(r'I:\s+(-[\d.]+) LUFS',r)[-1])
    subprocess.run(['ffmpeg','-v','error','-y','-i',q,'-af',f'volume={-22.6-l:.2f}dB','-c:a','libmp3lame','-b:a','96k','/tmp/_e.mp3'],check=True)
    d=json.load(open(z));alt=len(d[k]);d[k]=base64.b64encode(open('/tmp/_e.mp3','rb').read()).decode();json.dump(d,open(z,'w'));print(k,l,alt,'->',len(d[k]),os.path.getsize(z))
