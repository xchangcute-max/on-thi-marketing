"""Bản tiếng Anh: đọc content/en và ghép với nội dung tiếng Việt. Thiếu hoặc thừa dòng nào là dừng build."""
import os,re
BASE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/content/en/'
rd=lambda p:open(BASE+p,encoding='utf-8').read()
VN=re.compile('[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]',re.I)
NAMES=('Đắk Lắk','Đà Lạt','Ông Thọ','Lạc trôi','Sơn Tùng','Hoàng Sơn','Tết','Đi để trở về','Nhà Đầu Tư','Café','Sương','bélo','Cao Bằng','Bến Tre','Hưng Yên')
def clean(s,loc):
    t=s
    for n in NAMES: t=t.replace(n,'')
    assert not VN.search(t),(loc,s)
    assert s.strip(),loc
    return s.strip()
def numbered(path,start):
    out=[]
    for i,l in enumerate(rd(path).splitlines(),start):
        n,t=l.split(' ',1); assert int(n)==i,(path,i,l[:40]); out.append(clean(t,(path,i)))
    return out
# giải thích MCQ, theo đúng thứ tự câu
mcq=lambda ch:numbered(f'mcq/{ch.zfill(2)}.txt',1)
terms=lambda:[clean(l,('terms',i)) for i,l in enumerate(rd('terms.txt').splitlines(),1)]
# lý thuyết: thay từng đoạn tiếng Việt, giữ nguyên khung HTML
def units(h):
    out=[(m.start(1),m.end(1)) for m in re.finditer(r'aria-label="([^"]*)"',h) if VN.search(m[1])]; last=0
    for t in re.finditer(r'<[^>]+>',h):
        if re.fullmatch(r'</?(b|i|em|strong|br)( [^>]*)?/?>',t[0]): continue
        s=h[last:t.start()]
        if VN.search(re.sub(r'<[^>]+>','',s)): a=last+len(s)-len(s.lstrip()); out.append((a,a+len(s.strip())))
        last=t.end()
    return sorted(out)
def note(ch,h):
    u=units(h); new=numbered(f'notes/{ch.zfill(2)}.txt',0); assert len(u)==len(new),(ch,len(u),len(new))
    for (a,b),t in reversed(list(zip(u,new))):
        assert sorted(re.findall(r'</?\w+>',t))==sorted(re.findall(r'</?\w+>',t)) and t.count('<b>')==t.count('</b>'),t
        h=h[:a]+t+h[b:]
    return h
def cases(rows):
    cs={c['id']:c for c in rows}; qs={q['id']:q for c in rows for q in c['qs']}; seen=set(); c=q=None
    for ln,l in enumerate(rd('cases.txt').splitlines(),1):
        k,t=l.split(' ',1); loc=('cases',ln)
        if k=='##':
            i,fr,src=[x.strip() for x in t.split(' | ')]; c=cs[i]; src=[clean(x,loc) for x in src.split(' ; ')]
            assert len(src)==len(c['src']),(i,len(src),len(c['src'])); c['n']={'from':clean(fr,loc),'src':src,'more':[]}
        elif k=='@': q=qs[t]; assert q['id'].startswith(c['id']+'-'); seen.add(t); q['n']={'map':[],'rub':[]}
        elif k in 'mr': q['n'][{'m':'map','r':'rub'}[k]].append(clean(t,loc))
        elif k in 'hvw': q['n'][{'h':'hint'}.get(k,k)]=clean(t,loc)
        elif k=='a': c['n']['more'].append(clean(t,loc))
        else: raise SystemExit(loc)
    assert seen==set(qs)
    for c in rows: assert len(c['n']['more'])==len(c['more']),(c['id'],len(c['n']['more']),len(c['more']))
    for q in qs.values():
        n=q['n']; assert len(n['map'])==len(q['map']) and len(n['rub'])==len(q['rub']) and n['hint'] and n['v'] and n['w'],q['id']
        for x in [q['q'],q['need'],*q['x'],*[m[0] for m in q['map']],*[m[1] for m in q['map']]]: clean(x,q['id'])
