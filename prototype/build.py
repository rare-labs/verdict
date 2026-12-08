"""Build the Did it work? site from graph.json + src/. Run: python3 build.py"""
import json,pathlib,html,re,shutil
H=pathlib.Path(__file__).parent;TR=H.parent/'tracker'/'src';SRC=H/'src';A=H/'assets';A.mkdir(exist_ok=True)
G=json.load(open(H/'graph.json'))
G['involves']=[e for e in G['involves'] if e!=['heatpump','house-prices']]
th={t['id']:t for t in G['themes']};st={s['id']:s for s in G['stories']};qs={q['id']:q for q in G['questions']};cs={c['id']:c for c in G['causes']}
# ---- tracker scripts, patched for site mode ----
app=(TR/'app.js').read_text()
P=[('a.onclick=()=>openQ(q.id)','a.onclick=()=>{location.href="q-"+q.id+".html"}'),
 ('CUR=q;$("#hub").style.display="none";','CUR=q;if($("#hub"))$("#hub").style.display="none";'),
 ('<div class="dtop"><button class="back" id="backbtn">← All questions</button><div class="brand sm"><i></i>DID IT WORK?<span>TRACKER</span></div></div>',''),
 ('$("#backbtn").onclick=goHub;',''),
 ('<form class="fld" id="followform" style="display:none"><input type="email" placeholder="you@email.com" id="femail" required><button class="lnk" type="submit">Follow</button></form>',''),
 ('<div class="fnote">Prototype: nothing is sent or saved.</div>','<div class="fnote">No email needed. Saved on this device only.</div>'),
 ('We will tell you when the line moves. And we will tell you the day we call it.','It goes on your home page. A dot shows when the line moves, and the day we call it.'),
 ('$("#followbtn").onclick=()=>{$("#followform").style.display="flex";$("#followbtn").style.display="none";$("#femail").focus();};','$("#followbtn").onclick=()=>{SITE_ON("follow",q.id);$("#followbtn").outerHTML=`<div class="okline">You follow this question. It shows on your home page.</div>`;$("#preview").classList.add("on");};'),
 ('$("#followform").onsubmit=e=>{e.preventDefault();$("#followform").outerHTML=`<div class="okline">You\'re following. We\'ll tell you when the line moves, and when it\'s called.</div>`;$("#preview").classList.add("on");};',''),
 ('if(v){addProposal(q,v);','if(v){SITE_ON("suggest",q.id,v);addProposal(q,v);'),
 ('gd.dataset.done=1;','gd.dataset.done=1;SITE_ON("vote",q.id,k||"skip");'),
 ('.map(srcLink).join(" · ")}</div>','.map(srcLink).filter(Boolean).join(" · ")}</div>'),
 ('...(q.id==="families"?','...(q.whyKey?[q.whyKey]:[]),...(q.id==="families"?'),
 ('document.addEventListener("DOMContentLoaded",()=>{buildHub();animateHub();});','document.addEventListener("DOMContentLoaded",()=>{if($("#hub")){initDefs();buildHub();animateHub();}});'),
]
for a,b in P:
    assert a in app,('missing',a[:60]);app=app.replace(a,b)
# questions with no quote: a "why we ask" block instead
old='<blockquote><svg class="qm"'
i=app.index(old);j=app.index('</blockquote></header>`;}',i)+len('</blockquote></header>`;}')
bq=app[i:j-len('</header>`;}')]
app=app[:i]+'${q.quoteEn?`'+bq+'`:`<div class="whyask"><div class="kick">Why we ask</div><p>${q.whyAsk}</p><div class="src">${srcShort(q.whyKey)}</div></div>`}</header>`;}'+app[j:]
ins=(TR/'ins.js').read_text()
a='function buildStrip(q){';assert a in ins;ins=ins.replace(a,a+'if(q.strip.kind==="bars")return buildBars(q);')
a='$("#backbtn").onclick=goHub;';assert a in ins;ins=ins.replace(a,'')
(A/'doodle.js').write_text((TR/'doodle.js').read_text())
(A/'tracker.js').write_text("// Tracker app from ../tracker, patched by build.py for the multi-page site.\n"+app+ins)
graph=dict(G);(A/'data.js').write_text("const G="+json.dumps(graph,ensure_ascii=False)+";\n"+(TR/'data.js').read_text()+(TR/'data2.js').read_text()+(SRC/'env.js').read_text()+(SRC/'data-site.js').read_text())
(A/'site.js').write_text((SRC/'site-core.js').read_text()+(SRC/'site-charts.js').read_text()+(SRC/'site-pages.js').read_text())
(A/'site.css').write_text((TR/'style.css').read_text()+(SRC/'site.css').read_text())
# ---- page shell ----
E=html.escape
def page(fn,title,body,crumbs=None,pg='',pid='',cls='',css='assets/site.css',tail='',narrow=False):
    nav=''.join(f'<a href="{h}"{" class=on" if h==act else ""}>{l}</a>' for h,l,act in [])
    cur={'search':'search.html','map':'map.html','who':'who.html','claimant':'who.html','corrections':'corrections.html'}.get(pg,'themes.html' if pg in('theme','themes','story','cause','question') else '')
    links=''.join(f'<a href="{h}" class="{"on" if h==cur else ""}">{l}</a>' for h,l in [('themes.html','Themes'),('who.html','Who said it'),('search.html','Search'),('map.html','Map'),('corrections.html','Corrections')])
    cr=''
    if crumbs: cr='<nav class="crumbs'+(' narrow' if narrow else '')+'">'+' <span>›</span> '.join(f'<a href="{h}">{E(l)}</a>' if h else f'<b>{E(l)}</b>' for h,l in crumbs)+'</nav>'
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} · Did it work?</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Inter:wght@400;500;600;700;800&family=Oswald:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{css}"></head><body data-page="{pg}" data-id="{pid}" class="{cls}">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="gdefs"></defs></svg><div id="cursor"></div>
<header class="nav"><a class="brand" href="index.html"><i></i>DID IT WORK?</a><div class="navl">{links}</div><form id="navsearch" class="navs"><input placeholder="Search questions, en français aussi" aria-label="Search"></form></header>
{cr}
<main>{body}</main>
<footer class="sfoot"><div class="sf1">No one can sponsor a question.</div><div class="sf2"><a href="corrections.html">Corrections log</a> · <a href="map.html">Map of everything</a> · Prototype, Dec 6, 2026. Votes, followers and the track record are example numbers. Data sources are linked on every chart.</div></footer>
<script src="assets/doodle.js"></script><script src="assets/data.js"></script><script src="assets/tracker.js"></script><script src="assets/site.js"></script>{tail}
</body></html>'''
pages={}
def W(fn,*a,**k): pages[fn]=page(fn,*a,**k)
def tchips(ids): return ''.join(f'<a class="chip theme" href="{th[t]["page"]}">{th[t]["name"]}</a>' for t in ids)
# ---- home ----
def whocard(c):
    cl=[x for x in G['claims'] if x['claimant']==c['id']];n=len(cl)
    return f'<a class="whocard" href="{c["page"]}"><span class="wk">{KIND[c["kind"]][0]}</span><b>{E(c["name"])}</b><span class="wr">{E(c["role"])}</span><span class="wn">{n} claim{"s" if n!=1 else ""} checked so far, score shows at 5</span></a>'
KIND={'politician':('Politician or government','Politicians and governments'),'commentator':('Media commentator or outlet','Media commentators and outlets'),'voice':('Business or advocacy voice','Business and advocacy voices')}
NCL=len(G['claimants']);WHOCARDS=''.join(whocard(cs_) for cs_ in G['claimants'] if cs_['id'] in('bock-cote','martinez-ferrada','sergakis','freeland'))
W('index.html','Home',f'''
<section class="hm-top">
 <div class="qw" id="qw"><div class="kick">Question of the week</div>
  <p class="pre"><b>Québec's car rebate drops to $0 on January 1, 2027.</b> That is 26 days away.</p>
  <h1>Did Québec's rebate cause its electric car boom?</h1>
  <div class="qw-g"><div id="qw-art" class="qw-art"></div><div><div class="ask">Guess first: what got Québec drivers into electric cars?</div><div class="ballot" id="qw-ballot"></div>
  <div class="qw-after" id="qw-after"><p class="exnote on">Example votes, not a poll.</p><a class="lnk" href="q-evrebate.html">See the data and the line →</a></div></div></div>
 </div>
 <aside class="called"><div class="kick">Just called</div>
  <a class="stamp" href="q-daycare.html"><div id="st-day"></div><b>Did $5-a-day daycare get more Québec moms into jobs?</b><span>Yes, about 5 extra moms in 100. A replay of a finished question.</span></a>
  <a class="stamp" href="q-inflation.html"><div id="st-inf"></div><b>Is Montréal's hike three times inflation?</b><span>It was for the first plan. After the cut, about twice.</span></a>
 </aside>
</section>
<section class="hm-move"><div class="sec-h"><h2>Moving now</h2><p>The biggest moves of our estimate this week, and the one-line reason for each.</p></div><div id="moving"></div></section>
<section class="hm-near"><div class="nearL"><div class="sec-h"><h2>Near you</h2><p>Tap a pin or a question.</p></div><div id="near"></div></div>
 <div class="nearR"><div id="track" class="track"></div><div id="ladder" class="ladder"></div></div></section>
<section class="hm-th"><div class="sec-h"><h2>Themes</h2><p>Every story belongs to one or more themes. <a href="map.html">See how it all connects →</a></p></div><div id="themes-row" class="themes-row"></div></section>
<section class="hm-who"><div class="sec-h"><h2>Who said it</h2><p>Every question starts from something someone said. Each person or group gets one page, with their exact words and our verdict. <a href="who.html">All {NCL} people and groups →</a></p></div><div class="whocards">{WHOCARDS}</div></section>
<div id="ad1"></div>
''',pg='home')
TT={}
for src in [(TR/'data.js').read_text(),(SRC/'data-site.js').read_text()]:
    for m in re.finditer(r'id:"([\w-]+)"(.{0,900}?)title:"([^"]+)"',src,re.S):
        TT.setdefault(m.group(1),m.group(3))
for m in re.finditer(r'id:"([\w-]+)",std:true.{0,600}?title:"([^"]+)"',(SRC/'data-site.js').read_text(),re.S):TT[m.group(1)]=m.group(2)
# ---- themes index ----
W('themes.html','Themes','<section class="thx"><h1>Themes</h1><p class="lede">Big subjects. Each holds stories, and each story holds questions we test.</p>'+''.join(
 f'<a class="thx-r" href="{t["page"]}"><span class="thx-n">{len([q for q in G["questions"] if t["id"] in st[q["story"]]["themes"]])}</span><span><b>{t["name"]}</b> <em>{t["fr"]}</em><br><span class="small">{t["blurb"]}</span><span class="thx-s">{" · ".join(s["name"] for s in G["stories"] if t["id"] in s["themes"])}</span></span></a>' for t in G['themes'])+'</section>',
 crumbs=[('index.html','Home'),(None,'Themes')],pg='themes')
# ---- theme pages ----
def storycards(tid,hub=False):
    def extra(s):
        if not hub: return ''
        qq=[q for q in G['questions'] if q['story']==s['id']]
        return f'<div class="hubq">'+''.join(f'<span>{E(TT.get(q["id"],q["id"]))}</span>' for q in qq)+f'</div><div class="qs-line" data-s="{s["id"]}"></div>'
    return '<div class="scards'+(' hub' if hub else '')+'">'+''.join(f'<a class="scard" href="{s["page"]}"><div class="sart" data-s="{s["id"]}"></div><div><div class="kick">{s["place"]}</div><h3>{s["name"]}</h3><p>{s["blurb"]}</p>{extra(s)}<div class="also">{"Also in: "+", ".join(th[x]["name"] for x in s["themes"] if x!=tid) if len(s["themes"])>1 else ""}</div></div></a>' for s in G['stories'] if tid in s['themes'])+'</div>'
ENV=f'''
<section class="env env-a"><div class="sec-h"><div class="kick">A. Climate goals</div><h2>Every province against the goal it set for itself.</h2><p>We draw a straight path from each province's starting year to its goal. Where does that path say it should be in 2024, and where is it really? The path is our yardstick, not an official one.</p></div>
 <div id="dist"></div>
 <p class="chartnote">Emissions in 2024 as a share of each province's own starting year (100). Source: National Inventory Report 2026, all provinces measured the same way. Provinces publish their own counts too, and those can differ. Québec moved its goal from 2030 to 2035 in January 2026. Alberta, Saskatchewan and Manitoba: we found no province-wide 2030 goal in law or plan. <a href="story-climate-targets.html">The full story →</a></p></section>
<section class="env env-b"><div class="sec-h"><div class="kick">B. What people buy</div><h2>In 2024, Québec had the highest share of electric cars in Canada. Then the rebates shrank.</h2></div>
 <div class="evgrid"><div id="evl"></div><div><div id="evp"></div><p class="chartnote">Electric means battery electric plus plug-in hybrid, as a share of all new vehicles registered. Newfoundland and Labrador and Alberta: Statistics Canada does not publish these numbers, so we leave them blank. Source: Statistics Canada, table 20-10-0025-01, latest quarter April to June 2026.</p></div></div>
 <div class="sec-h" style="margin-top:46px"><h2>Heat pumps: the Maritimes lead.</h2><p>Share of homes where a heat pump is the main heating, 2023.</p></div>
 <div id="hpc"></div><p class="chartnote">* Use with caution (Statistics Canada flag). Manitoba, Saskatchewan and Alberta: too unreliable to publish. In 2023 the survey started counting mini-split heat pumps as their own type, so 2023 is not fully comparable with earlier years. Source: Statistics Canada, table 38-10-0286-01. Solar: no province-by-province count of home panels that we could fetch, so we left it out.</p></section>
<section class="env env-c"><div class="sec-h"><div class="kick">C. Did it work?</div><h2>Questions we are testing</h2><p>Each starts at 50%, which means we don't know yet. The percent is our estimate.</p></div><div id="tq"></div></section>'''
for t in G['themes']:
    tid=t['id']
    if t.get('hub'):
        body=f'''<section class="th-hero"><div><div class="kick">Theme · {t["fr"]}</div><h1>{t["name"]}</h1><p class="lede">{t["blurb"]}</p><p class="hubnote">This page is a short guide. Open a story to see the full charts and the verdict.</p></div><div id="mg" class="mg"></div></section>
<div class="ad" data-shape="wide"></div>
<section class="th-s"><div class="sec-h"><h2>Stories in {t["name"].lower()}</h2></div>{storycards(tid,True)}</section>'''
        W(t['page'],t['name'],body,crumbs=[('index.html','Home'),('themes.html','Themes'),(None,t['name'])],pg='theme',pid=tid,cls='theme-'+tid+' hub')
        continue
    stub=tid in('housing','transport','family')
    body=f'''<section class="th-hero"><div><div class="kick">Theme · {t["fr"]}</div><h1>{t["name"]}</h1><p class="lede">{t["blurb"]}</p>
 {'<p class="stubnote">This theme is just starting. It holds the stories below, which also live in other themes.</p>' if stub else ''}<div class="sm-h">Causes that show up here</div><div id="tcauses" class="chips"></div></div><div id="mg" class="mg"></div></section>
{ENV if tid=="environment" else f'<section class="th-q"><div class="sec-h"><h2>Questions we are testing</h2><p>The percent is our estimate. 50% means we don\'t know yet.</p></div><div id="tq"></div></section>'}
<div class="ad" data-shape="wide"></div>
<section class="th-s"><div class="sec-h"><h2>Stories in {t["name"].lower()}</h2></div>{storycards(tid)}</section>'''
    W(t['page'],t['name'],body,crumbs=[('index.html','Home'),('themes.html','Themes'),(None,t['name'])],pg='theme',pid=tid,cls='theme-'+tid)
# ---- story pages ----
TAXHUB='''<div id="hub">
 <section class="hero">
  <div class="heroL"><div class="kick">Montréal · 2027 budget</div>
   <h1>The tax hike is coming. What will it <u>really</u> do?</h1>
   <p class="lede">People are making cause-and-effect claims about it. We follow each one like an election night tracker. A line shows how sure we are. It moves when new data lands. When it is clear enough, we call it.</p></div>
  <div class="heroR" id="heroArt"></div></section>
 <section class="howline"><div class="hl-h">How a question works</div><div id="howArt"></div></section>
 <section class="qs"><div class="qs-h"><h2>The questions</h2><p>Each percent is <b>our estimate</b>, set by judgement from the evidence. The last one is a finished question from another story, replayed so you can see a call.</p></div>
  <div class="poster" id="tiles"></div></section></div>'''
SB={'climate-targets':'<section class="env"><div id="dist"></div><p class="chartnote">Source: National Inventory Report 2026. The straight path is our yardstick. Québec goal year: 2035 since January 2026.</p></section>',
 'electric-cars':'<section class="env"><div class="evgrid"><div id="evl"></div><div><div id="evp"></div></div></div><p class="chartnote">Source: Statistics Canada, table 20-10-0025-01. Rebate amounts: Gouvernement du Québec, Roulez vert page. Federal pause: Transport Canada, January 2025.</p></section>',
 'daycare':'<section class="env"><div class="sec-h"><div class="kick">Picture it as 20 moms</div><h2>One lights up: about 5 extra moms in 100 had a job.</h2><p>Our best count. Fair range: 3 to 7. Full-day kindergarten came the same year, so it shares the credit.</p></div><div id="insb-dots"></div></section><section class="env"><div class="sec-h"><div class="kick">A fair test: the lineup</div><h2>Does Québec stand out?</h2><p>We pretended every other province got $5 daycare in 1997 and measured it the same way. Québec is 4th of 10.</p></div><div id="insb-lineup"></div><p class="chartnote">Source: our comparison using Statistics Canada, table 14-10-0120-01. Full method on the question page.</p></section>',
 'heat-pumps':'<section class="env"><div id="hpc"></div><p class="chartnote">* Use with caution. Source: Statistics Canada, table 38-10-0286-01.</p></section>'}
for s in G['stories']:
    sid=s['id'];t0=s['themes'][0]
    head=f'<section class="st-hero"><div><div class="kick">Story · {s["place"]}</div><h1>{s["name"]}</h1><p class="lede">{s["blurb"]}</p><div class="sm-h">Part of</div><div class="chips">{tchips(s["themes"])}</div><div class="sm-h">Causes involved</div><div id="scauses" class="chips"></div></div><div id="sart" class="sart big"></div></section>'
    if sid=='tax-hike':
        body=f'<div class="st-bar"><span class="kick">Part of</span>{tchips(s["themes"])}<span class="kick" style="margin-left:18px">Causes</span><span id="scauses" class="chips inl"></span></div>'+TAXHUB
    else:
        body=head+SB.get(sid,'')+f'<section class="st-q"><div class="sec-h"><h2>{"The question" if len([q for q in G["questions"] if q["story"]==sid])==1 else "The questions"}</h2></div><div id="sq-list"></div></section>'
    W(s['page'],s['name'],body,crumbs=[('index.html','Home'),(th[t0]['page'],th[t0]['name']),(None,s['name'])],pg='story',pid=sid,cls='story-'+sid)
# ---- merged checks (standalone pages brought into the site shell) ----
CK=H.parent/'checks'
STD={'pwhl-girls':'pwhl-girls','award-streams':'award-streams','streamact':'streaming-act'}
def scope_css(css,sc):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    def blocks(t):
        out=[];i=0
        while i<len(t):
            j=t.find('{',i)
            if j<0:break
            d=1;k=j+1
            while d and k<len(t):
                d+= (t[k]=='{')-(t[k]=='}');k+=1
            out.append((t[i:j].strip(),t[j+1:k-1]));i=k
        return out
    def one(sel):
        sel=sel.strip()
        if re.match(r'^(header|footer|main|nav)\b|^\.(nav|navl|brand|crumbs|foot)\b',sel):return None
        if sel in(':root','html','body'):return sc
        if sel.startswith('body '):return sc+sel[4:]
        return sc+' '+sel
    res=[]
    for sel,body in blocks(css):
        if sel.startswith('@media'):res.append(sel+'{'+scope_css(body,sc)+'}');continue
        if sel.startswith('@'):res.append(sel+'{'+body+'}');continue
        ss=[x for x in (one(x) for x in sel.split(',')) if x]
        if ss:res.append(','.join(ss)+'{'+body+'}')
    return '\n'.join(res)
def merge_std(qid,d):
    h=(CK/d/'index.html').read_text()
    css=re.search(r'<style>(.*?)</style>',h,re.S).group(1)
    main=re.search(r'<main>(.*?)</main>',h,re.S).group(1)
    main=re.sub(r'^\s*<div class="(qctx|chips)">.*?</div>\n','',main,count=1,flags=re.S)
    foot=re.search(r'<footer[^>]*>(.*?)</footer>',h,re.S).group(1)
    foot=re.sub(r'<div class="f1">.*?</div>','',foot).replace('No one can sponsor a question.','').replace(' · Prototype',' Prototype').strip()
    scripts=[m for m in re.findall(r'<script(?: src="[^"]*")?>(.*?)</script>',h,re.S) if m.strip()]
    if (CK/d/'charts.js').exists() and 'src="charts.js"' in h:scripts.append((CK/d/'charts.js').read_text())
    js='/* check "%s", brought in by build.py. Wrapped so its names cannot clash with the site. */\n(function(){\n'%qid+'\n'.join(scripts)+'\n})();\n'
    (A/f'chk-{qid}.js').write_text(js)
    sc='.chk-'+qid
    (A/f'chk-{qid}.css').write_text(scope_css(css,sc)+'\n'+sc+'{max-width:none}\n')
    shutil.copy(CK/d/'NOTES.md',H/'notes'/f'{qid}.md')
    link=f'<a href="notes/{qid}.md">NOTES.md</a>'
    main=main.replace('NOTES.md',link);foot=foot.replace('NOTES.md',link)
    main=main.replace('The code that makes them is in data/.','The analysis code is kept with the check, not in this prototype.')
    return f'<div class="chk chk-{qid}">{main}<p class="chk-foot">{foot}</p></div>',f'<link rel="stylesheet" href="assets/chk-{qid}.css">',f'<script src="assets/chk-{qid}.js"></script>'
(H/'notes').mkdir(exist_ok=True)
# shell stylesheet: only the page frame parts of site.css, so a merged check keeps its own look
def shell_css():
    t=re.sub(r'/\*.*?\*/','',(A/'site.css').read_text(),flags=re.S);keep=[]
    ok=re.compile(r'^(:root|\*|body|h1|h2|h3|h4|a|\.kick|\.small|\.nav|\.navl|\.navs|\.brand|\.crumbs|\.chip|\.chips|\.sfoot|\.sf1|\.sf2|\.qrow|\.qr-[\w-]*|\.qctx|\.sm-h|\.qrel|main|\.whohit|\.chkw|#cursor)(?![\w-])(?!\[)')
    i=0
    while i<len(t):
        j=t.find('{',i)
        if j<0:break
        d=1;k=j+1
        while d and k<len(t):
            d+=(t[k]=='{')-(t[k]=='}');k+=1
        sel=t[i:j].strip()
        if not sel.startswith('@') and all(ok.match(x.strip()) for x in sel.split(',')) and not re.search(r'data-page',sel):keep.append(t[i:k].strip())
        i=k
    return '\n'.join(keep)
cl={c['id']:c for c in G['claimants']}
# ---- question pages ----
def claimchips(qid):
    return ''.join(f'<span class="kick">Claim made by</span><a class="chip who" href="{cl[x["claimant"]]["page"]}">{E(cl[x["claimant"]]["name"])}</a>' for x in G['claims'] if x['question']==qid)
for q in G['questions']:
    s=st[q['story']];t0=s['themes'][0]
    cz=[cs[c] for x,c in G['involves'] if x==q['id']]
    ctx=f'<div class="qctx"><span class="kick">Story</span><a class="chip story" href="{s["page"]}">{s["name"]}</a><span class="kick">Themes</span>{tchips(s["themes"])}<span class="kick">Place</span><span class="chip plain">{q["place"]}</span>{claimchips(q["id"])}</div>'
    after=f'<section class="qrel"><div class="sec-h"><h2>Connected</h2><p>Causes in this question, and other questions that share them.</p></div><div class="chips">{"".join(f"<a class=\'chip cause\' href=\'cause-{c["id"]}.html\'>{c["name"]}</a>" for c in cz)}</div><div id="related"></div></section>'
    crumbs=[('index.html','Home'),(th[t0]['page'],th[t0]['name']),(s['page'],s['name']),(None,'Question')]
    if q['id'] in STD:
        inner,cssl,jsl=merge_std(q['id'],STD[q['id']])
        W(f'q-{q["id"]}.html',TT.get(q['id'],q['id']),f'<div class="chkw">{ctx}{inner}{after}</div>',crumbs=crumbs,pg='question',pid=q['id'],css='assets/shell.css',tail=jsl,narrow=True)
        pages[f'q-{q["id"]}.html']=pages[f'q-{q["id"]}.html'].replace('</head>',cssl+'</head>',1)
    else:
        W(f'q-{q["id"]}.html',TT.get(q['id'],q['id']),ctx+'<div id="detail"></div>'+after,crumbs=crumbs,pg='question',pid=q['id'])
# ---- claimant pages and the Who said it index ----
def score_block(cid):
    cc=[x for x in G['claims'] if x['claimant']==cid];n=len(cc)
    if n<5:
        return f'<p class="cl-n"><b>{n} claim{"s" if n!=1 else ""} checked so far, score shows at 5.</b></p><p class="small">We wait for five checked claims so one call never defines anyone.</p>'
    held=sum(x['outcome']=='held' for x in cc);missed=sum(x['outcome']=='missed' for x in cc);openn=n-held-missed
    return f'<p class="cl-n"><b>{held} of {held+missed} called claims held up.</b></p><p class="small">{n} claims checked. {openn} still open or mixed, not counted.</p>'
RULES='<ul class="rules"><li>We only check words that can be tested.</li><li>We quote them exactly and link where they were said.</li><li>Every question starts at 50%. The same method is used whoever said it.</li><li>A claim counts as <b>held up</b> when we call it yes (our estimate reaches 90%) and as <b>missed</b> when we call it no (10% or less). Open questions are listed but not counted.</li><li>A score only shows after 5 checked claims.</li></ul>'
REPLY='<section class="cl-reply"><div class="cl-rbox"><div class="kick">Right of reply</div><p>If you are named here, you can answer. We would put your reply, in your own words, next to the check on this page and on the question page. If we got something wrong, we fix it and say so in the <a href="corrections.html">corrections log</a>. The same rules apply to everyone, whatever their side.</p><p class="small">Prototype: the reply form is not live yet.</p></div></section>'
for c in G['claimants']:
    cc=[x for x in G['claims'] if x['claimant']==c['id']]
    cards=''
    for x in cc:
        q=qs[x['question']];sy=st[q['story']]
        tr=f'<p class="clm-tr">Our translation: {E(x["en"])}</p>' if x.get('en') else ''
        cards+=f'''<article class="clm"><div class="clm-q"><div class="kick">Exact words{" (in French)" if x["lang"]=="fr" else ""}</div><blockquote>{E(x["quote"])}</blockquote>{tr}
<div class="clm-src"><span class="kick">Said in</span> <a href="{E(x["url"])}" target="_blank" rel="noopener">{E(x["source"])}</a>, {E(x["date"])}</div></div>
<div class="clm-v"><div class="kick">Our verdict</div><p class="clm-vt">{E(x["verdict"])}</p><div class="kick">The check</div><a class="clm-link" href="q-{q["id"]}.html">{E(TT.get(q["id"],q["id"]))} →</a><div class="chips" style="margin-top:10px"><a class="chip story" href="{sy["page"]}">{E(sy["name"])}</a>{tchips(sy["themes"])}</div></div></article>'''
    body=f'''<section class="cl-hero"><div><div class="kick">{KIND[c["kind"]][0]} · Who said it</div><h1>{E(c["name"])}</h1><p class="lede">{E(c["role"])}</p>
<div class="cl-rec"><div class="kick">Track record</div><div id="cprog"></div>{score_block(c["id"])}</div></div>
<aside class="cl-rules"><div class="kick">Same rules for everyone</div>{RULES}</aside></section>
<section class="cl-claims"><div class="sec-h"><h2>Claims we checked</h2><p>Only words this person or group said, as named in our checks. Nothing here is paraphrased as a quote.</p></div>{cards}</section>
{REPLY}'''
    W(c['page'],c['name'],body,crumbs=[('index.html','Home'),('who.html','Who said it'),(None,c['name'])],pg='claimant',pid=c['id'])
groups=''
for k,(lab,glab) in KIND.items():
    mem=[c for c in G['claimants'] if c['kind']==k]
    if mem:groups+=f'<section class="wh-g"><div class="sec-h"><h2>{glab}</h2></div><div class="whocards">{"".join(whocard(c) for c in mem)}</div></section>'
W('who.html','Who said it',f'''<section class="wh-hero"><h1>Who said it</h1><p class="lede">Every check starts from something someone said. Here is each person or group, their exact words, and our verdict. We score the claim, not the character.</p>
<div class="wh-rules"><div class="kick">Same rules for everyone</div>{RULES}</div></section>{groups}
<section class="wh-note"><p class="small">This list only holds people and groups named in our existing checks as the source of the claim. Nobody has five checked claims yet, so no score shows. Right of reply: anyone named can answer, and we add it next to the check.</p></section>''',crumbs=[('index.html','Home'),(None,'Who said it')],pg='who')
# ---- cause pages ----
for c in G['causes']:
    qq=[x for x,y in G['involves'] if y==c['id']];stz=sorted({qs[x]['story'] for x in qq});thz=sorted({t for x in stz for t in st[x]['themes']})
    body=f'<section class="ca-hero"><div class="ca-l"><div class="kick">Shared cause · {c["fr"]}</div><h1>{c["name"]}</h1><p class="lede">{c["blurb"]} It shows up in {len(qq)} question{"s" if len(qq)!=1 else ""}, across {len(stz)} stor{"ies" if len(stz)!=1 else "y"}.</p><div class="sm-h">Themes it touches</div><div class="chips">{tchips(thz)}</div><div class="sm-h">Stories</div><div class="chips">{"".join(f"<a class=\'chip story\' href=\'{st[x]["page"]}\'>{st[x]["name"]}</a>" for x in stz)}</div></div><div id="cgr"></div></section><section class="ca-q"><div class="sec-h"><h2>Every question it appears in</h2></div><div id="cq"></div></section>'
    W(f'cause-{c["id"]}.html',c['name'],body,crumbs=[('index.html','Home'),('map.html','Map'),(None,c['name'])],pg='cause',pid=c['id'])
# ---- search ----
W('search.html','Search','''<section class="se"><h1>Search</h1><p class="lede">In English or French. Try "garderie", "thermopompe", "voiture électrique" or "bike".</p>
<div class="se-bar"><input id="sq" placeholder="What do you want to know? / Que voulez-vous savoir?" autofocus><select id="f-place"></select><select id="f-theme"></select><select id="f-status"></select></div>
<div class="small" id="rcount"></div><div id="whoRes" class="whores"></div><div id="results"></div>
<div id="ask" class="askbox"><div class="ask-l"><div class="kick">Nothing matches yet</div><h3>Ask this question</h3><p>We read every one. The most wanted get tested first.</p>
<form id="askf" class="fld"><input id="ask-t" maxlength="120" required><button class="lnk">Ask this question</button></form><div class="okline" id="ask-ok">Added to the list below. Saved on this device only.</div></div></div>
<div class="queue"><div class="sec-h"><h2>Questions people want tested</h2><p>Example list for this prototype. Upvotes are saved on your device only.</p></div><ol id="queue"></ol></div></section>''',crumbs=[('index.html','Home'),(None,'Search')],pg='search')
W('map.html','Map','''<section class="mp"><div class="mp-h"><div><h1>How it all connects</h1><p class="lede">Big circles are themes. Boxes are stories. Small circles are questions, with our estimate. Dashed shapes are causes that show up in more than one place. Red speech bubbles are the people and groups who made a claim. Hover to see the links, click to open.</p></div>
<div class="mp-key"><span><i class="k-t"></i>Theme</span><span><i class="k-s"></i>Story</span><span><i class="k-q"></i>Question</span><span><i class="k-c"></i>Shared cause</span><span><i class="k-w"></i>Who said it</span><span><i class="k-l"></i>belongs to</span><span><i class="k-d"></i>involves</span><span><i class="k-m"></i>made the claim</span></div></div><div class="mp-tog"><span class="kick">Show</span><button class="on" data-k="cause">Shared causes</button><button class="on" data-k="claimant">Who said it</button></div><div id="gmap"></div></section>''',crumbs=[('index.html','Home'),(None,'Map')],pg='map')
W('corrections.html','Corrections','''<section class="co"><h1>Corrections log</h1><p class="lede">When we get something wrong, or the facts change, we say so here. Newest first.</p>
<ol class="colog">
<li><b>Dec 6, 2026</b><span>Electric car numbers: Statistics Canada retired table 20-10-0024-01 (it ends in late 2024). We now use its replacement, 20-10-0025-01, which runs to June 2026.</span></li>
<li><b>Dec 6, 2026</b><span>Québec's climate goal: we first drew the deadline as 2030. Québec moved it to 2035 on January 22, 2026. The chart now uses 2035. <a href="https://www.quebec.ca/nouvelles/actualites/details/cible-de-reduction-des-ges-quebec-maintient-une-cible-ambitieuse-mais-realiste-68116">source</a></span></li>
</ol></section>''',crumbs=[('index.html','Home'),(None,'Corrections')],pg='corrections')
(A/'shell.css').write_text(shell_css()+'\n'+(SRC/'shell-extra.css').read_text())
for fn,t in pages.items():(H/fn).write_text(t)
print(len(pages),'pages')
