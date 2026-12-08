/* ---------- PAGES ---------- */
const PAGE={};
/* ===== home ===== */
PAGE.home=()=>{const q=qById("evrebate");
 // question of the week ballot (guess first, then the example split)
 const b=$("#qw-ballot");b.innerHTML=q.guess.opts.map(o=>`<button class="opt" data-k="${o[0]}"><span class="lab">${o[1]}</span><span class="bar"><i class="fill"></i></span><span class="n"></span></button>`).join("");
 {const s=svgBox($("#qw-art"),300,300);iCal(s,150,4,104,110,"JAN","1");halo(CAP(s,150,134,"rebate hits $0",{fill:RED,"font-size":14}));iBallot(s,20,290,200,140);CAP(s,20,312,"",{});}
 $$("#qw-ballot .opt").forEach(btn=>btn.onclick=()=>{if(b.dataset.done)return;b.dataset.done=1;btn.classList.add("picked");SITE_ON("vote","evrebate",btn.dataset.k);
  b.classList.add("done");q.guess.opts.forEach((o,i)=>{const e=$(`.opt[data-k="${o[0]}"]`,b);setTimeout(()=>{$(".fill",e).style.width=o[2]+"%";$(".n",e).textContent=o[2]+"%";},80+i*90);});
  $("#qw-after").classList.add("on");ladder();});
 // just called
 stampSVG($("#st-day"),"CALLED: YES",GRN,-5,250);stampSVG($("#st-inf"),"CHECKED",C.ink,4,190);
 // moving now: the biggest single moves this week, read from the evidence logs
 const wk=["Dec 4","Dec 6"];const mv=[];Q.forEach(q=>{if(q.replay||q.fact)return;q.ev.forEach((e,i)=>{if(i&&wk.includes(e.when)){const d=e.est-q.ev[i-1].est;if(d)mv.push({q,d,why:e.why.split(/(?<=\.)\s/)[0],when:e.when});}});});
 mv.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));{const seen=new Set();for(let i=mv.length-1;i>=0;i--){}const keep=[];mv.forEach(m=>{if(!seen.has(m.q.id)){seen.add(m.q.id);keep.push(m);}});mv.length=0;mv.push(...keep);}const host=$("#moving");
 mv.slice(0,4).forEach(({q,d,why,when})=>{const a=document.createElement("a");a.className="mv";a.href=URL_.q(q.id);const col=d<0?RED:GRN;
  a.innerHTML=`<span class="mv-n" style="color:${C.ink}"><span class="mv-ar"></span>${d>0?"+":"−"}${Math.abs(d)}</span><span class="mv-t"><b>${q.title}</b><span>${when}: ${why}</span></span><span class="mv-sp"></span><span class="mv-now" style="color:${SCOL(q)}">${q.now}%</span>`;
  host.appendChild(a);const s=svgBox($(".mv-ar",a),26,30);rp(s,d<0?[[13,3],[13,26]]:[[13,27],[13,4]],{amp:.3},{stroke:C.ink,"stroke-width":2.6});rp(s,d<0?[[5,18],[13,27],[21,18]]:[[5,12],[13,3],[21,12]],{amp:.2},{stroke:C.ink,"stroke-width":2.6});miniSpark($(".mv-sp",a),q,150,44);});
 nearYou($("#near"));
 // track record (example)
 const tr=$("#track");tr.innerHTML=`<div class="kick">Track record</div><div class="trn"><b data-n="14">0</b><span>calls made</span></div><div class="trn"><b data-n="12" style="color:${GRN}">0</b><span>held up</span></div><div class="trn"><b data-n="2" style="color:${RED}">0</b><span>corrected in public</span></div><div class="exl">Example numbers. This prototype has made no real calls yet.</div>`;
 onSeen(tr,()=>$$("b[data-n]",tr).forEach(n=>countUp(n,+n.dataset.n,900)),.4);
 // themes poster
 const th=$("#themes-row");G.themes.forEach(t=>{const a=document.createElement("a");a.className="th th-"+t.id;a.href=t.page;const nq=qsOfTheme(t.id).length,ns=storiesOfTheme(t.id).length;a.innerHTML=`<span class="th-n">${nq}</span><b>${t.name}</b><span>${ns} stor${ns===1?"y":"ies"} · ${nq} question${nq===1?"":"s"}</span>`;th.appendChild(a);});
 adSlot($("#ad1"),"wide");ladder();};
/* engagement ladder: vote > follow > suggest a cause > email digest. Email field only on the last rung. */
function ladder(){const host=$("#ladder");if(!host)return;const L=store.get("ladder",{});const done=[!!L.vote,!!L.follow,!!L.suggest,!!L.digest];
 const steps=[["Vote","Guess before you see the data.",`<a class="lnk" href="#qw">Vote on this week's question</a>`],
  ["Follow","Keep a question on your home page. No email needed.",`<button class="lnk" id="ld-follow">Follow this week's question</button>`],
  ["Suggest a cause","Name something we missed. It joins the picture as \"waiting to be tested.\"",`<form class="fld" id="ld-sug"><input id="ld-sin" placeholder="e.g. Gas prices" maxlength="40" required><button class="lnk">Suggest</button></form>`],
  ["Get the weekly email","One email on Sundays: lines that moved, and questions we called.",`<form class="fld" id="ld-mail"><input type="email" placeholder="you@email.com" required><button class="lnk">Sign up</button></form><div class="fnote">Prototype: nothing is sent or saved.</div>`]];
 host.innerHTML=`<div class="kick">Four ways in. Each one asks a little more.</div>`+steps.map((s,i)=>`<div class="rung ${done[i]?"done":""}"><span class="rn">${done[i]?"✓":i+1}</span><div><h4>${s[0]}</h4><p>${s[1]}</p>${done[i]?`<div class="okline">${["You voted.","You follow it. It shows up here.","Thanks. It is waiting to be tested.","You're on the list (example)."][i]}</div>`:s[2]}</div></div>`).join("");
 const f=$("#ld-follow");if(f)f.onclick=()=>{SITE_ON("follow","evrebate");ladder();};
 const sg=$("#ld-sug");if(sg)sg.onsubmit=e=>{e.preventDefault();SITE_ON("suggest","evrebate",$("#ld-sin").value);ladder();};
 const m=$("#ld-mail");if(m)m.onsubmit=e=>{e.preventDefault();SITE_ON("digest","home");ladder();};}

/* ===== search ===== */
const SYN={taxe:"tax",taxes:"tax",impot:"tax",impots:"tax",fonciere:"tax",garderie:"daycare",garderies:"daycare",cpe:"daycare",voiture:"car",voitures:"car",electrique:"electric",electriques:"electric",vehicule:"vehicle",vehicules:"vehicle",ve:"ev",velo:"bike",velos:"bike",cyclable:"bike",cyclables:"bike",piste:"lane",pistes:"lane",loyer:"rent",loyers:"rent",thermopompe:"heat pump",thermopompes:"heat pump",ges:"emissions",emission:"emissions",carbone:"carbon",familles:"families",famille:"families",banlieue:"suburbs",banlieues:"suburbs",commerces:"shops",commerce:"shops",magasin:"shops",magasins:"shops",boutiques:"shops",meres:"moms",mothers:"moms",mamans:"moms",subvention:"rebate",subventions:"rebate",rabais:"rebate",subsidy:"rebate",incentive:"rebate",ev:"electric car",evs:"electric car",prix:"prices",maison:"house",maisons:"house",logement:"housing",climat:"climate",pandemie:"pandemic",covid:"pandemic",teletravail:"remote work",entretien:"repairs",infrastructures:"repairs",infrastructure:"repairs",bc:"british columbia",cb:"british columbia",pei:"prince edward island",ipe:"prince edward island",quebec:"quebec",montreal:"montreal",emploi:"jobs",travail:"work"};
const STOP=new Set("the a an of to in on at for and or is it its did do does will would be was were has have what why how did by with from le la les l d de des du un une et ou est ce que qui au aux en a-t-elle ont il elle sur pour par plus".split(" "));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9$ -]/g," ");
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const m=a.length,n=b.length;let p=Array(n+1).fill(0).map((_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
function toks(s){return norm(s).split(/[\s-]+/).filter(w=>w&&!STOP.has(w)).flatMap(w=>norm(SYN[w]||w).split(" "));}
let DOCS=null;
function docs(){if(DOCS)return DOCS;DOCS=G.questions.map(g=>{const q=qById(g.id),S_=GS(g.story);const text=[q.title,g.fr,g.kw,S_.name,S_.fr,g.place,...S_.themes.map(t=>GT(t).name+" "+GT(t).fr),...causesOf(g.id).map(c=>c.name+" "+c.fr),...claimsOfQ(g.id).map(c=>GCL(c.claimant).name+" "+GCL(c.claimant).role)].join(" ");return {id:g.id,words:[...new Set(toks(text))]};});return DOCS;}
function searchQ(qs){const T=toks(qs);if(!T.length)return docs().map(d=>({id:d.id,sc:0}));
 return docs().map(d=>{let sc=0,hit=0;T.forEach(t=>{let best=0;d.words.forEach(w=>{if(w===t)best=Math.max(best,3);else if(t.length>=3&&w.startsWith(t))best=Math.max(best,2);else if(t.length>=4&&lev(t,w)<=1)best=Math.max(best,1.5);});if(best)hit++;sc+=best;});return {id:d.id,sc,ok:hit>=Math.ceil(T.length*.6)};}).filter(r=>r.ok&&r.sc>0).sort((a,b)=>b.sc-a.sc);}
PAGE.search=()=>{const inp=$("#sq"),fp=$("#f-place"),ft=$("#f-theme"),fs=$("#f-status");
 const places=[...new Set(G.questions.map(q=>q.place))];fp.innerHTML=`<option value="">Anywhere</option>`+places.map(p=>`<option>${p}</option>`).join("");
 ft.innerHTML=`<option value="">Any theme</option>`+G.themes.map(t=>`<option value="${t.id}">${t.name}</option>`).join("");
 fs.innerHTML=`<option value="">Any status</option>`+[["open","Open"],["leaning","Leaning"],["called","Called"],["checked","Checked"]].map(([k,l])=>`<option value="${k}">${l}</option>`).join("");
 const u=new URLSearchParams(location.search);if(u.get("q"))inp.value=u.get("q");
 const run=()=>{const r=searchQ(inp.value).filter(r=>{const g=GQ(r.id),q=qById(r.id);return(!fp.value||g.place===fp.value)&&(!ft.value||themesOfQ(r.id).includes(ft.value))&&(!fs.value||SKEY(q)===fs.value);});
  const host=$("#results");host.innerHTML="";$("#rcount").textContent=inp.value.trim()?`${r.length} question${r.length===1?"":"s"} match`:`All ${r.length} questions`;
  r.forEach(x=>host.appendChild(qRow(x.id)));
  {const T=toks(inp.value);const w=$("#whoRes");const hit=T.length?(G.claimants||[]).filter(c=>{const W=toks(c.name+" "+c.role);return T.every(t=>W.some(x=>x.startsWith(t)||(t.length>=4&&lev(t,x)<=1)));}):[];
   w.innerHTML=hit.length?`<div class="kick">Who said it</div>`+hit.map(c=>`<a class="whohit" href="${c.page}"><b>${c.name}</b><span>${c.role} · ${claimsOfClaimant(c.id).length} claim${claimsOfClaimant(c.id).length===1?"":"s"} checked so far</span></a>`).join(""):"";}$("#ask").classList.toggle("on",!r.length);if(!r.length)$("#ask-t").value=inp.value;};
 [inp,fp,ft,fs].forEach(e=>e.addEventListener("input",run));run();
 // the queue: questions people want tested (example seeds, plus yours saved on this device)
 const SEED=[["Did the REM train raise rents near its stations?",41],["Did Montréal's snow-removal changes cut complaints?",27],["Does banning gas furnaces in new homes raise house prices?",19]];
 const draw=()=>{const mine=store.get("asks",[]);const ups=store.get("ups",{});const all=[...mine.map(t=>[t,1,1]),...SEED.map(([t,n])=>[t,n,0])].map(([t,n,m])=>[t,n+(ups[t]?1:0),m]).sort((a,b)=>b[1]-a[1]);
  $("#queue").innerHTML=all.map(([t,n,m])=>`<li><button class="up ${ups[t]?"on":""}" data-t="${t.replace(/"/g,"&quot;")}">▲<b>${n}</b></button><span>${t}${m?' <em>yours</em>':""}</span></li>`).join("");
  $$("#queue .up").forEach(b=>b.onclick=()=>{const u=store.get("ups",{});u[b.dataset.t]=!u[b.dataset.t];store.set("ups",u);draw();});};
 $("#askf").onsubmit=e=>{e.preventDefault();const v=$("#ask-t").value.trim();if(!v)return;const m=store.get("asks",[]);if(!m.includes(v))m.unshift(v);store.set("asks",m);$("#ask-ok").classList.add("on");draw();};draw();};

/* ===== map: the whole graph ===== */
PAGE.map=()=>{const W=1600,H=1180;const host=$("#gmap");const s=svgBox(host,W,H,"gm");
 const N=[];const add=(id,kind,label,href,extra={})=>N.push(Object.assign({id,kind,label,href},extra));
 G.themes.forEach(t=>add("t:"+t.id,"theme",t.name,t.page));G.stories.forEach(st=>add("s:"+st.id,"story",st.name,st.page));
 G.questions.forEach(g=>{const q=qById(g.id);add("q:"+g.id,"q",q.short||q.title,URL_.q(g.id),{q});});G.causes.forEach(c=>add("c:"+c.id,"cause",c.name,URL_.c(c.id)));(G.claimants||[]).forEach(c=>add("w:"+c.id,"claimant",c.name,c.page));
 const E=[];G.stories.forEach(st=>st.themes.forEach(t=>E.push(["s:"+st.id,"t:"+t,"belongs"])));G.questions.forEach(g=>E.push(["q:"+g.id,"s:"+g.story,"belongs"]));G.involves.forEach(([q,c])=>E.push(["q:"+q,"c:"+c,"involves"]));(G.claims||[]).forEach(c=>E.push(["w:"+c.claimant,"q:"+c.question,"claimed"]));
 const by=Object.fromEntries(N.map(n=>[n.id,n]));const r=rng(7);
 // seed positions: themes spread out, stories between their themes, questions by their story, causes on the rim
 const tp={environment:[260,300],transport:[700,200],money:[760,560],housing:[330,700],family:[1180,620],sports:[1180,250],music:[760,830]};Object.values(tp).forEach(p=>{p[0]*=W/1400;p[1]*=H/920;});
 N.forEach(n=>{n.vx=0;n.vy=0;if(n.kind==="theme"){[n.x,n.y]=tp[n.id.slice(2)];}});
 N.filter(n=>n.kind==="story").forEach(n=>{const T=GS(n.id.slice(2)).themes.map(t=>tp[t]);n.x=T.reduce((a,p)=>a+p[0],0)/T.length+(r()-.5)*80;n.y=T.reduce((a,p)=>a+p[1],0)/T.length+(r()-.5)*80;});
 N.filter(n=>n.kind==="q").forEach(n=>{const S_=by["s:"+GQ(n.id.slice(2)).story];n.x=S_.x+(r()-.5)*120;n.y=S_.y+(r()-.5)*120;});
 N.filter(n=>n.kind==="cause").forEach(n=>{const qq=qsOfCause(n.id.slice(2)).map(q=>by["q:"+q]);n.x=qq.reduce((a,p)=>a+p.x,0)/qq.length+(r()-.5)*60;n.y=qq.reduce((a,p)=>a+p.y,0)/qq.length+(r()-.5)*60;});
 N.filter(n=>n.kind==="claimant").forEach(n=>{const qq=claimsOfClaimant(n.id.slice(2)).map(c=>by["q:"+c.question]);n.x=qq.reduce((a,p)=>a+p.x,0)/qq.length+70+(r()-.5)*40;n.y=qq.reduce((a,p)=>a+p.y,0)/qq.length-60+(r()-.5)*40;});
 const R=n=>n.kind==="theme"?72:n.kind==="story"?78:n.kind==="cause"?Math.max(46,n.label.length*3.9+20):n.kind==="claimant"?58:34;
 for(let it=0;it<900;it++){const k=Math.max(.05,1-it/900);
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const min=R(a)+R(b)+18;if(d<min*1.6){const f=(min*1.6-d)/d*.05;a.vx-=dx*f;a.vy-=dy*f;b.vx+=dx*f;b.vy+=dy*f;}}
  E.forEach(([a,b,t])=>{a=by[a];b=by[b];if(a.kind==="theme"||b.kind==="theme"){}const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const L=t==="involves"?150:t==="claimed"?105:a.kind==="q"?110:170;const st=t==="involves"?.01:.05;const f=(d-L)/d*st;const ta=a.kind==="theme"?.2:1,tb=b.kind==="theme"?.2:1;a.vx+=dx*f*ta;a.vy+=dy*f*ta;b.vx-=dx*f*tb;b.vy-=dy*f*tb;});
  N.forEach(n=>{n.vx+=(W/2-n.x)*.0008;n.vy+=(H/2-n.y)*.001;n.x+=n.vx*k;n.y+=n.vy*k;n.vx*=.6;n.vy*=.6;const m=R(n)*.8+14;n.x=Math.max(m,Math.min(W-m,n.x));n.y=Math.max(m+10,Math.min(H-m,n.y));});}
 const eg=el("g",{},s),ng=el("g",{},s);const EL=[];
 E.forEach(([a,b,t])=>{const A=by[a],B=by[b];const mx=(A.x+B.x)/2+(A.y-B.y)*.08,my=(A.y+B.y)/2+(B.x-A.x)*.08;const p=rp(eg,[[A.x,A.y],[mx,my],[B.x,B.y]],{amp:.7,smooth:true},{stroke:t==="involves"?C.gold:t==="claimed"?C.ink:C.grey2,"stroke-width":t==="involves"?1.6:t==="claimed"?1.5:2.2,"stroke-dasharray":t==="involves"?"5 5":t==="claimed"?"1 6":null});p.classList.add(t==="involves"?"e-inv":t==="claimed"?"e-clm":"e-bel");EL.push({a,b,p});});
 const NG={};
 const RANK={cause:0,claimant:1,story:2,q:3,theme:4};[...N].sort((a,b)=>RANK[a.kind]-RANK[b.kind]).forEach(n=>{const a=el("a",{href:n.href,class:"gn gn-"+n.kind,"data-id":n.id},ng);NG[n.id]=a;
  if(n.kind==="theme"){shape(a,CIRC(n.x,n.y,R(n),16),{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:3,amp:1.6});halo(NUM(a,n.x,n.y+9,n.label.toUpperCase(),n.label.length>10?19:26,C.blue,{"text-anchor":"middle","letter-spacing":".05em"}),"#fff",5);}
  else if(n.kind==="story"){const w=Math.max(130,n.label.length*7.4+24);const lines=n.label.length>24?[n.label.slice(0,n.label.lastIndexOf(" ",22)),n.label.slice(n.label.lastIndexOf(" ",22)+1)]:[n.label];const h=lines.length>1?52:38;const ww=lines.length>1?Math.max(...lines.map(l=>l.length))*7.6+28:w;
   shape(a,RECT(n.x-ww/2,n.y-h/2,ww,h),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:2,amp:1,step:26});lines.forEach((l,i)=>halo(txt(a,n.x,n.y+5+(i-(lines.length-1)/2)*16,l,{"text-anchor":"middle","font-size":13.5,"font-weight":700,fill:"#0F1B3D"}),"#fff",4));}
  else if(n.kind==="q"){const c=SCOL(n.q);shape(a,CIRC(n.x,n.y,R(n),12),{fill:"#fff",stroke:c,sw:2.4,amp:.6});NUM(a,n.x,n.y+7,n.q.fact?"✓":n.q.now+"%",n.q.fact?22:17,c,{"text-anchor":"middle"});halo(txt(a,n.x,n.y+R(n)+16,n.label,{"text-anchor":"middle","font-size":12.5,fill:C.ink}),"#fff",4);}
  else if(n.kind==="claimant"){const w=Math.max(96,n.label.length*7.2+26);const h=34;shape(a,[[n.x-w/2,n.y-h/2],[n.x+w/2,n.y-h/2],[n.x+w/2,n.y+h/2],[n.x-w/2+22,n.y+h/2],[n.x-w/2+10,n.y+h/2+11],[n.x-w/2+12,n.y+h/2],[n.x-w/2,n.y+h/2]],{fill:"#FFF3F1",hatch:"hW",stroke:"#B3392F",sw:1.9,amp:.7,step:22});halo(txt(a,n.x,n.y+5,n.label,{"text-anchor":"middle","font-size":12.5,"font-weight":700,fill:"#7B1F18"}),"#FFF3F1",3);}
  else{const w=n.label.length*7.6+30;shape(a,[[n.x-w/2,n.y],[n.x-w/2+14,n.y-18],[n.x+w/2-14,n.y-18],[n.x+w/2,n.y],[n.x+w/2-14,n.y+18],[n.x-w/2+14,n.y+18]],{fill:"#FFF6E8",stroke:C.gold,sw:1.8,dash:"6 4",amp:.7});halo(txt(a,n.x,n.y+5,n.label,{"text-anchor":"middle","font-size":13,"font-weight":600,fill:"#7A4A00"}),"#FFF6E8",3);}
  el("title",{},a).textContent=n.kind==="q"?n.q.title:n.label;
  a.addEventListener("mouseenter",()=>{const nb=new Set([n.id]);EL.forEach(e=>{if(e.a===n.id||e.b===n.id){nb.add(e.a);nb.add(e.b);}});s.classList.add("hl");N.forEach(m=>NG[m.id].classList.toggle("on",nb.has(m.id)));EL.forEach(e=>e.p.classList.toggle("on",e.a===n.id||e.b===n.id));});
  a.addEventListener("mouseleave",()=>s.classList.remove("hl"));});
 $$(".mp-tog button").forEach(b=>b.onclick=()=>{b.classList.toggle("on");host.classList.toggle("hide-"+b.dataset.k,!b.classList.contains("on"));});
 // draw-on intro
 $$("path",eg).forEach((p,i)=>drawOn(p,700,200+i*14));$$(".gn",ng).forEach((g,i)=>pop(g,i*30,420));};

/* ===== theme, story, cause, question ===== */
PAGE.theme=id=>{miniGraph($("#mg"),id);const h=$("#tq");if(h)qsOfTheme(id).forEach(q=>h.appendChild(qRow(q)));
 const cs=[...new Set(qsOfTheme(id).flatMap(q=>causesOf(q).map(c=>c.id)))];if($("#tcauses"))chips($("#tcauses"),cs.map(c=>[URL_.c(c),GC(c).name,"cause"]));
 $$(".ad").forEach(a=>adSlot(a,a.dataset.shape||"wide"));
 if($("#dist"))distChart($("#dist"));if($("#evl"))evLine($("#evl"));if($("#evp"))evProv($("#evp"));if($("#hpc"))hpChart($("#hpc"));
 $$(".sart").forEach(a=>storyArt(a,a.dataset.s));
 $$(".qs-line").forEach(h=>{h.innerHTML=qsOfStory(h.dataset.s).map(id=>{const q=qById(id);return `<span style="color:${SCOL(q)}"><b>${q.fact?"✓":q.now+"%"}</b> ${STATWORD(q)}</span>`;}).join(" · ");});};
PAGE.story=id=>{const h=$("#sq-list");if(h)qsOfStory(id).forEach(q=>h.appendChild(qRow(q,{cls:"big"})));
 const cs=[...new Set(qsOfStory(id).flatMap(q=>causesOf(q).map(c=>c.id)))];if($("#scauses"))chips($("#scauses"),cs.map(c=>[URL_.c(c),GC(c).name,"cause"]));
 if($("#mg"))miniGraph($("#mg"),GS(id).themes[0]);
 if($("#dist"))distChart($("#dist"));if($("#evl"))evLine($("#evl"));if($("#evp"))evProv($("#evp"));if($("#hpc"))hpChart($("#hpc"));if($("#sart"))storyArt($("#sart"),id);
 if(id==="daycare"){const q=qById("daycare");[["dots",buildMoms],["lineup",buildLineup]].forEach(([k,fn])=>{const h=$("#insb-"+k);if(h){const run=fn(h,q);onSeen(h,()=>setTimeout(run,250),.4);}});}};
PAGE.claimant=id=>{const n=claimsOfClaimant(id).length;const s=svgBox($("#cprog"),340,92,"cp");
 for(let i=0;i<5;i++){const x=32+i*64;const on=i<n;shape(s,CIRC(x,34,22,12),{fill:on?"#E8EEFC":"#fff",hatch:on?"hB":null,stroke:on?C.blue:C.grey2,sw:2.2,amp:.6,dash:on?null:"4 5"});if(on)NUM(s,x,43,String(i+1),24,C.blue,{"text-anchor":"middle"});}
 CAP(s,10,84,n+" of 5 checked claims needed for a score",{});};
PAGE.cause=id=>{causeGraph($("#cgr"),id);const h=$("#cq");qsOfCause(id).forEach(q=>h.appendChild(qRow(q,{cls:"big"})));};
PAGE.question=id=>{initDefs();if(!qById(id).std)openQ(id);const h=$("#related");if(h){const mine=new Set(causesOf(id).map(c=>c.id));const rel=G.questions.filter(g=>g.id!==id&&causesOf(g.id).some(c=>mine.has(c.id))).map(g=>g.id);
  rel.forEach(r=>{const shared=causesOf(r).filter(c=>mine.has(c.id)).map(c=>c.name.toLowerCase()).join(", ");h.appendChild(qRow(r,{extra:` · shares: ${shared}`}));});if(!rel.length)h.innerHTML=`<p class="small">No other question shares a cause yet.</p>`;}};
/* small doodle per story, for cards */
function storyArt(host,id){const s=svgBox(host,240,150);
 if(id==="tax-hike"){iHouse(s,10,140,110,120);NUM(s,132,62,"+6.5%",36,RED);CAP(s,134,82,"on homes",{});}
 else if(id==="daycare"){[0,1,2,3,4].forEach(i=>iPerson(s,30+i*42,70,1,i+2,{lit:i===2}));CAP(s,20,148,"1 in 20 lit: the effect",{});}
 else if(id==="bike-lanes"){iShop(s,120,140,100,110);rp(s,[[10,142],[230,142]],{amp:.6},{"stroke-width":2});[[40,124],[88,124]].forEach(([x,y])=>shape(s,CIRC(x,y,15,10),{stroke:C.ink,sw:2,amp:.4}));rp(s,[[40,124],[60,104],[88,124],[64,124],[52,104]],{amp:.4},{"stroke-width":2});}
 else if(id==="climate-targets"){rp(s,[[20,40],[210,110]],{amp:.6},{stroke:C.ink,"stroke-width":1.6,"stroke-dasharray":"3 5"});rp(s,[[20,40],[80,50],[140,48],[200,64]],{amp:.8,smooth:true},{stroke:RED,"stroke-width":3.4});rp(s,[[210,110],[210,70]],{amp:.3},{"stroke-width":2});shape(s,[[210,70],[188,76],[210,83]],{fill:GRN,stroke:"#0B6B35",sw:1.4,amp:.3});CAP(s,20,140,"actual vs a steady path",{});}
 else if(id==="electric-cars"){shape(s,[[20,110],[40,80],[80,70],[150,70],[190,86],[215,92],[215,112],[20,112]],{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:2.2,amp:.8});[[60,114],[175,114]].forEach(([x,y])=>shape(s,CIRC(x,y,14,10),{fill:"#fff",stroke:C.ink,sw:2,amp:.4}));NUM(s,100,48,"30.9→16.8",26,RED,{"text-anchor":"middle"});}
 else if(id==="pwhl-girls"){[[23,C.blue,"hB","provinces with a team"],[10,"#5B6478","hK","the others"]].forEach(([v,c,h,l],i)=>{const w=v*4.6,y=40+i*54;CAP(s,24,y-8,l,{});shape(s,RECT(24,y,w,26),{fill:"#fff",hatch:h,stroke:c,sw:2.2,amp:.7});NUM(s,24+w+10,y+24,"+"+v+"%",28,c);});CAP(s,24,148,"girls signed up, 2 seasons",{});}
 else if(id==="music-awards"){const pts=[[24,120],[70,118],[100,40],[125,76],[165,104],[215,106]];rp(s,pts,{amp:.8,smooth:true},{stroke:C.blue,"stroke-width":3.2});rp(s,[[24,122],[215,114]],{amp:.6},{stroke:C.grey2,"stroke-width":2.4,"stroke-dasharray":"3 5"});shape(s,[[90,22],[110,22],[108,36],[92,36]],{fill:"#F1D58A",hatch:"hCard",stroke:C.gold,sw:1.8,amp:.4});CAP(s,24,146,"a spike, then it fades",{});}
 else if(id==="streaming-law"){NUM(s,14,66,"10.2%",34,C.ink);rp(s,[[104,52],[130,52]],{amp:.3},{"stroke-width":2.4});rp(s,[[122,45],[130,52],[122,59]],{amp:.2},{"stroke-width":2.4});NUM(s,138,66,"8.1%",34,RED);CAP(s,14,92,"Canadian songs' share of plays",{});CAP(s,14,146,"2023 to early 2025",{});}
 else if(id==="heat-pumps"){shape(s,RECT(40,50,150,80),{fill:"#E3F4EA",hatch:"hJ",stroke:GRN,sw:2.2,amp:.8});shape(s,CIRC(115,90,28,12),{stroke:C.ink,sw:2,amp:.5});[0,60,120,180,240,300].forEach(a=>{const r=a*Math.PI/180;rp(s,[[115,90],[115+Math.cos(r)*24,90+Math.sin(r)*24]],{amp:.2},{"stroke-width":1.4});});NUM(s,40,38,"36% PEI",24,GRN);}
 return s;}
document.addEventListener("DOMContentLoaded",()=>{initDefs();const b=document.body;const p=b.dataset.page,id=b.dataset.id;if(PAGE[p])PAGE[p](id);
 const f=$("#navsearch");if(f)f.onsubmit=e=>{e.preventDefault();location.href="search.html?q="+encodeURIComponent($("input",f).value);};});
