import os,re,json,glob
BASE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/content/cases/'
def parse():
    cases=[];cur=None;q=None;mode=None
    for f in sorted(glob.glob(BASE+'*.txt')):
        for ln,raw in enumerate(open(f,encoding='utf-8'),1):
            line=raw.rstrip('\n'); loc=(f[-15:],ln)
            if line.startswith('== '):
                a=[x.strip() for x in line[3:].split('|')]
                assert len(a)==4,loc
                cur={'id':a[0],'g':a[1],'ch':int(a[2]),'brand':a[3],'src':[],'text':[],'qs':[],'more':[]}
                cases.append(cur);q=None;mode=None;continue
            if line.startswith('? '):
                a=[x.strip() for x in line[2:].split('|')]
                q={'id':f"{cur['id']}-{a[0]}",'ch':int(a[1]),'min':int(a[2]),'map':[],'chain':[],'model':[],'rub':[]}
                cur['qs'].append(q);mode=None;continue
            m=re.match(r'(title|from|src|text|q|need|hint|m|x|c|D|M|E|C|v|r|w|more):\s?(.*)$',line)
            if mode=='text' and not (m and m[1] not in ('m','c','v','r','w','x','q','text')) :
                if line.strip(): cur['text'].append(line.strip())
                continue
            if not line.strip(): continue
            assert m,(loc,line[:80])
            k,v=m[1],m[2].strip()
            if k=='title': cur['title']=v
            elif k=='from': cur['from']=v
            elif k=='src':
                p=[x.strip() for x in v.split(' | ')]
                cur['src'].append({'t':p[0],**({'u':p[1]} if len(p)>1 else {})})
            elif k=='text': mode='text'
            elif k=='more':
                p=[x.strip() for x in v.split(' | ')];assert len(p)==2,loc
                cur['more'].append({'q':p[0],'a':p[1]})
            elif k in('q','need','hint','v','w'): q[k]=v
            elif k=='m':
                p=[x.strip() for x in v.split(' => ')];assert len(p)==3,(loc,v)
                q['map'].append(p)
            elif k=='x': q['x']=[x.strip() for x in v.split(';')]
            elif k=='c': q['chain'].append(v)
            elif k in 'DMEC': q['model'].append([k,v])
            elif k=='r': q['rub'].append(v)
    return cases
if __name__=='__main__':
    C=parse();n=0
    for c in C:
        assert c['title'] and c['from'] and c['src'] and c['text'],c['id']
        tw=sum(len(p.split()) for p in c['text'])
        print(c['id'],c['g'],'text words',tw,'qs',len(c['qs']))
        for q in c['qs']:
            n+=1
            for k in('q','need','hint','x','v','w'): assert q.get(k),(q['id'],k)
            assert 4<=len(q['map'])<=6,(q['id'],len(q['map']))
            assert len(q['chain'])==6,(q['id'],len(q['chain']))
            assert [k for k,_ in q['model']]==list('DMEC'),q['id']
            assert len(q['rub'])==5,(q['id'],len(q['rub']))
            con=[m[1].lower() for m in q['map']]
            for x in q['x']: assert x.lower() not in con,(q['id'],x)
            w=sum(len(t.split()) for _,t in q['model'])
            dup=[x for x in set(con) if con.count(x)>1]
            print('  ',q['id'],'model',w,'map',len(q['map']),'dup' if dup else '',dup or '', '<-- LONG' if w>240 else '')
    print('cases',len(C),'questions',n)
