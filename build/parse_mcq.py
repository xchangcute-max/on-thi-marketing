import os,re,sys,json,collections
base=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/content/'
def parse(ch):
    recs=[];cur=None
    for ln,line in enumerate(open(f'{base}mcq{ch}.txt',encoding='utf-8'),1):
        line=line.rstrip('\n')
        if not line.strip():
            continue
        if line.startswith('#'):
            m=re.fullmatch(r'#(\d+[A-G])\|([123])',line.strip())
            assert m,(ch,ln,line)
            cur={'t':m[1],'d':int(m[2]),'q':None,'o':[],'e':None,'ln':ln,'ok':0}
            recs.append(cur)
        elif line.startswith('Q: '): 
            assert cur['q'] is None,(ch,ln); cur['q']=line[3:].strip()
        elif line.startswith('= '):
            assert not cur['o'],(ch,ln,'correct must be first'); cur['o'].append(line[2:].strip()); cur['ok']+=1
        elif line.startswith('- '): cur['o'].append(line[2:].strip())
        elif line.startswith('> '): 
            assert cur['e'] is None,(ch,ln); cur['e']=line[2:].strip()
        else: raise SystemExit((ch,ln,line))
    return recs
if __name__=='__main__':
    allq=collections.defaultdict(list)
    tot=0
    for ch in ['08','10','12','14','15']:
        R=parse(ch); tot+=len(R)
        longest=0;flag=[];short=0
        for r in R:
            assert r['q'] and r['e'] and len(r['o'])==4 and r['ok']==1,(ch,r['ln'])
            low=[o.lower() for o in r['o']]
            assert len(set(low))==4,(ch,r['ln'],'dup option')
            allq[re.sub(r'\W+',' ',r['q'].lower()).strip()].append((ch,r['ln']))
            c=len(r['o'][0]);w=[len(x) for x in r['o'][1:]]
            if c>max(w): longest+=1
            if c<min(w): short+=1
            if c>max(w)*1.25 and c-max(w)>=6: flag.append((r['ln'],c,max(w),r['o'][0]))
            if c<min(w)*0.7 and min(w)-c>=8: flag.append((r['ln'],c,min(w),'SHORT '+r['o'][0]))
            for o in r['o']:
                if re.search(r'all of the above|none of the above',o,re.I): print('AOTA',ch,r['ln'])
        d=collections.Counter(r['d'] for r in R)
        print(ch,len(R),'longest%',round(100*longest/len(R)),'shortest%',round(100*short/len(R)),'diff',dict(d))
        for f in flag: print('   len',f)
    print('total',tot)
    for k,v in allq.items():
        if len(v)>1: print('DUPQ',v,k[:80])
