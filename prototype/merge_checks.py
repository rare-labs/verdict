"""One-time, safe to re-run: merge the finished checks' graph fragments into graph.json BY ID (never duplicates),
and add claimants + claims. Run: python3 merge_checks.py"""
import json,pathlib
H=pathlib.Path(__file__).parent;C=H.parent/'checks'
G=json.load(open(H/'graph.json'))
G.setdefault('claimants',[]);G.setdefault('claims',[])
def add(key,items):
    have={x['id'] for x in G[key]}
    for x in items:
        if x['id'] not in have:G[key].append(x);have.add(x['id'])
for d in ['pwhl-girls','award-streams','streaming-act']:
    f=json.load(open(C/d/'graph-fragment.json'))
    for k in ['themes','stories','questions','causes']:add(k,[{a:b for a,b in x.items() if a not in('en','est','estLabel','status','verdict')} for x in f.get(k,[])])
    for e in f.get('involves',[]):
        if e not in G['involves']:G['involves'].append(e)
for t in G['themes']:
    if t['id'] in('sports','music'):t['hub']=True
    if t['id']=='music':t['blurb']='Awards, streams and laws. What really moves an artist\'s audience, and who gets played and paid.'
# theme order: the five existing, then Sports and Music
order=['environment','money','housing','transport','family','sports','music']
G['themes'].sort(key=lambda t:order.index(t['id']))
# ---- claimants: only people/groups NAMED in the checks' own sources as making the claim. Exact words, never invented. ----
CL=[
 dict(id='bock-cote',name='Mathieu Bock-Côté',kind='commentator',role='Media commentator, Journal de Montréal'),
 dict(id='sergakis',name='Peter Sergakis',kind='voice',role="Property owners' group (Union des payeurs de taxes foncières), as named by Noovo"),
 dict(id='martinez-ferrada',name='Soraya Martinez Ferrada',kind='politician',role='Mayor of Montréal'),
 dict(id='alneus',name='Ericka Alneus',kind='politician',role='Leader of Projet Montréal, as named by La Presse+'),
 dict(id='freeland',name='Chrystia Freeland',kind='politician',role='Federal finance minister when Budget 2021 was tabled'),
 dict(id='canadian-heritage',name='Canadian Heritage',kind='politician',role='Federal government department (briefing note for the minister)'),
 dict(id='darveau',name='Emilie Darveau',kind='voice',role='Bravo Musique, label of Lou-Adriane Cassidy'),
 dict(id='cbc-news',name='CBC News',kind='commentator',role='News outlet (a headline, no named author)'),
]
for c in CL:c['page']='who-'+c['id']+'.html'
add('claimants',CL)
CLM=[
 dict(id='c-families',claimant='bock-cote',question='families',lang='fr',quote="« Évidemment, les familles fuiront vers les banlieues. »",en='"Obviously, families will flee to the suburbs."',source='Journal de Montréal',date='Nov 25, 2026',url='https://www.journaldemontreal.com/2026/11/26/a-partir-dun-certain-seuil-taxer-cest-voler',verdict='Unclear, leaning no (our estimate: 27%)',outcome='open'),
 dict(id='c-shops',claimant='sergakis',question='shops',lang='fr',quote="« Les commerçants déjà fragilisés pourraient être contraints de réduire leurs activités ou de fermer. »",en='"Shops that are already struggling could be forced to cut back or close."',source='Noovo',date='Nov 24, 2026',url='https://www.noovo.info/nouvelles/economie/article/assez-cest-assez-des-citoyens-veulent-voir-montreal-sous-tutelle/',verdict='Open, not tested yet (our estimate: 50%)',outcome='open'),
 dict(id='c-repairs',claimant='martinez-ferrada',question='repairs',lang='fr',quote="« Les années de retard dans l'entretien de nos infrastructures nous rattrapent. »",en='"Years of delay in maintaining our roads and pipes are catching up with us."',source='City of Montréal news release',date='Nov 24, 2026',url='https://presse.refmedia.ca/montreal-budget-responsable-preparer-avenir/',verdict='Open (our estimate: 48%)',outcome='open'),
 dict(id='c-inflation',claimant='alneus',question='inflation',lang='fr',quote="« Trois fois l'inflation, c'est trois fois une promesse brisée. »",en='"Three times inflation is three times a broken promise."',source='La Presse+',date='Nov 2026',url='https://plus.lapresse.ca/screens/5bd6f0ef-4d59-4083-afbb-ba26d5e90c19|_0.html',verdict='Checked as a fact: close to true for the first plan (about 2.9 times), about twice after the cut',outcome='mixed'),
 dict(id='c-daycare',claimant='freeland',question='daycare',lang='en',quote="\"At the time the Québec Educational Childcare Act was instituted in 1997, women's labour force participation rate in Quebec was four percentage points lower than the rest of Canada. Today it is four points higher.\"",source='Federal Budget 2021',date='Apr 19, 2021',url='https://budget.canada.ca/2021/report-rapport/p2-en.html',verdict='Called: yes (our estimate: 91%, a replay of a finished question)',outcome='held'),
 dict(id='c-award-streams',claimant='darveau',question='award-streams',lang='fr',quote="« L'impact est significatif. »",en='"The impact is significant."',source='Journal de Québec',date='Nov 20, 2025',url='https://www.journaldequebec.com/2025/11/20/impact-significatif--plus-de-25-000-nouveaux-auditeurs-pour-lou-adriane-cassidy-sur-spotify-apres-ses-12-felix-a-ladisq',verdict='Unclear, leaning no (our estimate: 25%)',outcome='open'),
 dict(id='c-pwhl-girls',claimant='cbc-news',question='pwhl-girls',lang='en',quote='"Girls hockey in Ontario is at an all-time high, and the PWHL is helping."',source='CBC News headline',date='Jan 29, 2026',url='https://www.cbc.ca/news/canada/windsor/girls-hockey-ontario-popularity-pwhl-windsor-essex-women-9.7064148',verdict='Unclear, leaning a little yes (our estimate: 55%)',outcome='open'),
 dict(id='c-streamact',claimant='canadian-heritage',question='streamact',lang='en',quote='"The Online Streaming Act helps ensure that Canadian stories and music are supported by and showcased on major streaming platforms operating in Canada."',source='Canadian Heritage briefing note for the minister',date='Dec 1, 2025',url='https://www.canada.ca/en/canadian-heritage/corporate/transparency/open-government/standing-committee/appearance-miller-pch-fina-feb2026/hot-items.html',verdict='Unclear: too early to tell (our estimate: 5%)',outcome='open'),
]
add('claims',CLM)
json.dump(G,open(H/'graph.json','w'),ensure_ascii=False,indent=1)
print({k:len(v) for k,v in G.items()})
