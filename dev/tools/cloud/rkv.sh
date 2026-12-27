/tmp/mit.sh node -r /home/claude/wt/schlacht/dev/tests/cloud.js /tmp/rk.js "$1" $2 "$3" 2>&1 | grep -v "proxy\|HTTP 403\|Allowed\|If a host\|README" | head -8
python3 - "$2" "$3" <<'P'
import sys,json;from PIL import Image
n=len(json.loads(sys.argv[2]));a=[Image.open(f'/tmp/rg_{sys.argv[1]}{i}.png').convert('RGB') for i in range(n)]
w=Image.new('RGB',(1100,620*n))
for i,x in enumerate(a):w.paste(x,(0,i*620))
w.save(f'/tmp/rg_{sys.argv[1]}.jpg',quality=85)
P
