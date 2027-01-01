"""Ghép nội dung, CSS và JS thành trang web. Chạy: python3 build/build.py"""
import sys,re,json,html,collections
import os; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; sys.path.insert(0,R+'build')
import parse_mcq,parse_cases,english
rd=lambda p:open(R+p,encoding='utf-8').read()
CHS=['8','10','12','14','15']
H1={'8':'Products, services and brands','10':'Pricing','12':'Marketing channels','14':'Integrated marketing communications','15':'Advertising and public relations'}
def lines(rows): return '[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
# 1. dữ liệu
mcq=[];count=collections.Counter()
for c in CHS:
    rows=parse_mcq.parse(c.zfill(2)); en=english.mcq(c); assert len(rows)==len(en),(c,len(rows),len(en))
    for i,(r,n) in enumerate(zip(rows,en),1):
        mcq.append({'id':f'{c}-{i:03d}','t':r['t'],'d':r['d'],'q':r['q'],'o':r['o'],'e':r['e'],'n':n}); count[c]+=1; count[r['t']]+=1
count['all']=len(mcq)
cases=parse_cases.parse(); english.cases(cases); count['case']=sum(len(c['qs']) for c in cases)
terms=[dict(zip('twev',[x.strip() for x in l.split(' | ')])) for l in rd('content/terms.txt').splitlines() if l.strip()]
assert all(len(t)==4 for t in terms)
en=english.terms(); assert len(en)==len(terms)
for t,n in zip(terms,en): t['n']=n
for n,rows in (('mcq',mcq),('cases',cases),('terms',terms)): open(R+f'{n}.json','w',encoding='utf-8').write(lines(rows))
# 2. lý thuyết
TOP={'8':'ABCDEFG','10':'ABCDEFG','12':'ABCDEFG','14':'ABCDEF','15':'ABCDEF'}
plain=lambda s:html.unescape(re.sub(r'<[^>]+>','',s)).strip()
UI={'vi':('Luyện nhận diện lý thuyết','Luyện {} câu phần này','Luyện 10 câu Ch {}','Mục trong chương'),'en':('Practise spotting the theory','Practise {} questions on this part','Practise 10 questions, Ch {}','Sections')}
notes={'vi':[],'en':[]};clue={'vi':[],'en':[]}
for lg,c in [(l,c) for l in ('vi','en') for c in CHS]:
    u=UI[lg];clues=clue[lg]
    s=rd(f'content/notes/{c.zfill(2)}.html').strip()
    if lg=='en': s=english.note(c,s)
    m=re.match(r'<p class="lead">.*?</p>',s,re.S); lead=m[0]; body=s[m.end():].strip()
    toc=[]
    def sec(m):
        a=m[0]; i=re.search(r'id="([^"]+)"',a)[1]; t=re.search(r'data-t="([^"]+)"',a); h=re.search(r'<h2>(.*?)</h2>',a,re.S)[1]
        toc.append(f'<a href="#{i}">{h}</a>')
        a=a.replace('<section id=','<section tabindex="-1" id=',1)
        if i.endswith('-clue'):
            for f,th in re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td></tr>',a,re.S): clues.append([plain(f),plain(th),c])
            add=f'<div class="row"><button class="btn alt sm" id="map-{c}" data-a="map" data-v="{c}">{u[0]}</button></div>'
        elif t: add=f'<div class="row"><a class="btn alt sm" href="#mcq-{t[1].lower()}">{u[1].format(count[t[1]])}</a></div>'
        else: return a
        return a[:a.rindex('</section>')]+add+'\n</section>'
    body=re.sub(r'<section .*?</section>',sec,body,flags=re.S)
    wrap=('<article class="note" id="notes-'+c+'" hidden>','</article>') if lg=='vi' else ('<template id="en-'+c+'">','</template>')
    notes[lg].append(wrap[0]+f'''<div class="wrap"><h1 tabindex="-1">Ch {c}: {H1[c]}</h1>
{lead}
<div class="row"><button class="btn" id="quick-{c}" data-a="quick" data-v="{c}">{u[2].format(c)}</button></div>
<div class="cols"><nav class="toc" aria-label="{u[3]}">{''.join(toc)}</nav><div>
{body}
</div></div></div>'''+wrap[1])
clues=clue['vi']; assert len(clue['en'])==len(clues) and len({a for _,a,_ in clue['en']})==len({a for _,a,_ in clues})
# 3. bài nhận diện lý thuyết: phần liên quan và các đáp án gần nghĩa không được dùng làm đáp án nhiễu
T='8A 8B 8C 8D 8D 8E 8E 8F 8G 8G 10B 10B 10B 10C 10D 10F 10E 12E 12E 12D 12C 12D 12D 12G 14B 14B 14A 14D 14D 14D 14F 14E 14C 14D 15A 15A 15C 15C 15E 15E 15D 15C 15F 15B'.split()
K=['8-1','8-2','8-3','8-4','8-5','8-6','8-7','8-8','8-9','8-10']+[f'10-{i}' for i in range(1,8)]+[f'12-{i}' for i in range(1,8)]+[f'14-{i}' for i in range(1,11)]+[f'15-{i}' for i in range(1,11)]
assert len(clues)==len(T)==len(K)==44,(len(clues),len(T),len(K))
for k,t,(f,a,c) in zip(K,T,clues): assert k.split('-')[0]==c==re.match(r'\d+',t)[0],(k,t,c)
NO='''8-1:8-3 8-8 10-1 8-6 10-3|8-2:12-1 12-2 14-5 10-6|8-3:10-3 8-4 8-9|8-4:8-5 8-9|8-5:8-9 10-1|8-6:8-7 12-5|8-8:15-9 14-6|8-9:8-10|8-10:15-4 14-4 15-8 12-5
10-1:10-3 10-6 10-7|10-2:10-5 14-3|10-3:8-6|10-4:10-7|10-6:10-5
12-1:12-3|12-2:12-5|12-3:12-6 12-4 14-2|12-4:12-5
14-1:14-2 15-3 15-5 14-10|14-2:12-3 15-9 15-6|14-3:14-7|14-4:15-4 14-9 15-7 15-8|14-5:15-1 14-10 14-9|14-6:15-4 15-3|14-8:15-10|14-9:14-10 15-1|14-10:15-3
15-1:15-10|15-2:10-5|15-3:15-4 15-5|15-4:15-8|15-6:15-10 14-10|15-7:15-9 15-8'''
bad=collections.defaultdict(set)
for g in re.split(r'[|\n]',NO):
    a,b=g.split(':')
    for x in b.split(): bad[a].add(x);bad[x].add(a)
CL=[[f,a,t,sorted(K.index(x) for x in bad[k]),fe,ae] for k,t,(f,a,c),(fe,ae,_) in zip(K,T,clues,clue['en'])]
for x in CL: assert 44-len(x[3])>10
data='const COUNT = '+json.dumps(count)+';\nconst CLUES = '+lines(CL).strip().replace('</','<\\/')+';\n'
# 4. trang
js=data+'\n'.join(rd(f'web/{n}.js') for n in ('packs','app1','app2','app3','app4'))
assert '</script' not in js
two=lambda s:re.sub(r'⟦([^|⟧]*)\|([^⟧]*)⟧',lambda m:f'<span data-en="{html.escape(m[2])}">{m[1]}</span>',s)
page=two(rd('web/page.html')).replace('/*CSS*/',rd('web/style.css').strip()).replace('<!--NOTES-->','\n'.join(notes['vi'])).replace('<!--NOTES-EN-->','\n'.join(notes['en'])).replace('/*JS*/',js.strip())
ic=dict(re.findall(r"(\w+): '(<.*?)'",rd('web/packs.js').split('const ICON')[1]))
page=re.sub(r'<!--I:(\w+)-->',lambda m:f'<svg viewBox="0 0 24 24" aria-hidden="true">{ic[m[1]]}</svg>',page)
# kiểm tra id trùng và liên kết trong trang
ids=re.findall(r'\sid="([^"$]+)"',re.sub(r'<template.*?</template>','',page.split('<script>')[0],flags=re.S)); d=[k for k,v in collections.Counter(ids).items() if v>1]; assert not d,d
for h in re.findall(r'href="#(n\d+-[a-z]+)"',page): assert h in ids,h
for i in re.findall(r"'(n\d+-[a-z]+)'\]",js): assert i in ids,i
open(R+'index.html','w',encoding='utf-8').write(page)
print('mcq',len(mcq),'cases',len(cases),'questions',count['case'],'terms',len(terms),'clues',len(CL),'html',len(page.encode()))
