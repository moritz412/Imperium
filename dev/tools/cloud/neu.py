# neu.py <n> "<changelog>" "<backlog>"
import sys,re
n=int(sys.argv[1]);D='/home/claude/imperium/dev/'
s=open(D+'imperium.html').read();i=s.index(f"// v{n-1} (");j=s.index("\n",i)
s=s[:j]+f"\n// v{n} (24.12.): "+sys.argv[2]+s[j:];open(D+'imperium.html','w').write(s)
b=open(D+'BACKLOG.md').read();k=b.index(f"- **v{n-1} (erledigt):**")
b=b[:k]+f"- **v{n} (erledigt):** "+sys.argv[3]+"\n"+b[k:];open(D+'BACKLOG.md','w').write(b)
