s=open('pack.py').read();exec(s[:s.index("paket('pk_fu'")])
for n,q in(('pk_fk0','bcul'),('pk_fk1','bcul2_a'),('pk_fk2','bcul2_b'),('pk_fk3','bcul2_c')):
    d=json.load(open(f'/home/claude/imperium/img/{q}.json'));D.update(d);paket(n,list(d),208)
