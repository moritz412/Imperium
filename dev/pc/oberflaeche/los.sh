curl -s localhost:8790/ >/dev/null || (setsid nohup python3 -m http.server 8790 >/dev/null 2>&1 &); sleep 1
python3 mock2.py; node ms.js 2>&1 | grep -v proxy; python3 -c "
from PIL import Image
W=Image.new('RGB',(1180,2460))
for i,e in enumerate((0,2,4)):W.paste(Image.open(f'm{e}.png').convert('RGB').resize((1180,820),1),(0,i*820))
W.save('zwei.jpg',quality=92)"
