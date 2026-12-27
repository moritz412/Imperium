/tmp/mit.sh node -r /home/claude/wt/schlacht/dev/tests/cloud.js /tmp/lv.js "$1" $2 "$3" $4 $5 2>&1 | grep -v "proxy\|HTTP 403\|Allowed\|If a host\|README" | head -20
[ -n "$5" ] && { touch /tmp/lv_$2.jpg; exit; }
python3 - "$2" "$3" <<'P'
import sys,json;from PIL import Image
n=len(json.loads(sys.argv[2]));w=Image.new('RGB',(1500,423*n))
for i in range(n):
  for j,a in enumerate(('alt','neu')):w.paste(Image.open(f'/tmp/lv_{sys.argv[1]}{i}_{a}.png').convert('RGB').resize((750,423)),(j*750,i*423))
w.save(f'/tmp/lv_{sys.argv[1]}.jpg',quality=88)
P
