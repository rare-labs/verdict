/* ---------- SITE CORE: the graph, links, small shared pieces ---------- */
const GQ=id=>G.questions.find(q=>q.id===id), GS=id=>G.stories.find(s=>s.id===id), GT=id=>G.themes.find(t=>t.id===id), GC=id=>G.causes.find(c=>c.id===id);
const GCL=id=>(G.claimants||[]).find(c=>c.id===id);
const claimsOfQ=qid=>(G.claims||[]).filter(c=>c.question===qid);
const claimsOfClaimant=cid=>(G.claims||[]).filter(c=>c.claimant===cid);
const URL_={q:id=>`q-${id}.html`,s:id=>GS(id).page,t:id=>GT(id).page,c:id=>`cause-${id}.html`,w:id=>GCL(id).page};
const causesOf=qid=>G.involves.filter(e=>e[0]===qid).map(e=>GC(e[1]));
const qsOfCause=cid=>G.involves.filter(e=>e[1]===cid).map(e=>e[0]);
const qsOfStory=sid=>G.questions.filter(q=>q.story===sid).map(q=>q.id);
const storiesOfTheme=tid=>G.stories.filter(s=>s.themes.includes(tid));
const qsOfTheme=tid=>storiesOfTheme(tid).flatMap(s=>qsOfStory(s.id));
const themesOfQ=qid=>GS(GQ(qid).story).themes;
const STATWORD=q=>q.fact?"Checked":q.replay?"Called: yes":q.statusText.replace(", not tested yet","");
const SKEY=q=>q.fact?"checked":q.replay?"called":q.status;
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem("diw:"+k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem("diw:"+k,JSON.stringify(v))}catch(e){}}};
function SITE_ON(kind,id,v){const L=store.get("ladder",{});L[kind]=L[kind]||{};L[kind][id]=v??1;store.set("ladder",L);}
/* tiny line for rows: our estimate over time */
function miniSpark(host,q,W=132,H=40){const s=svgBox(host,W,H,"mini");if(q.fact){[[3.4,C.grey2],[9.8,C.warm],[6.5,C.blue]].forEach(([v,c],i)=>{shape(s,RECT(2,4+i*12,v*9,8),{fill:"#fff",hatch:i?(i==1?"hW":"hB"):"hK",stroke:c,sw:1.4,amp:.3,step:40});});return s;}
 const {f,xMax}=sparkData(q);const X=x=>3+x/xMax*(W-14),Y=v=>3+(1-v/100)*(H-8);
 rp(s,[[3,Y(50)],[W-8,Y(50)]],{amp:.3,step:30},{stroke:C.grey3,"stroke-width":1,"stroke-dasharray":"2 4"});
 const pts=[];for(let i=0;i<=40;i++){const x=xMax*i/40;pts.push([X(x),Y(f(x))]);}
 const col=SCOL(q);rp(s,pts,{dense:true,smooth:true,amp:.35},{stroke:col,"stroke-width":2.4});
 shape(s,CIRC(X(xMax),Y(q.now),3.6,8),{fill:col,stroke:"#fff",sw:1.4,amp:.2});return s;}
/* a question row: spark, %, status word, title, place */
function qRow(id,o={}){const q=qById(id),g=GQ(id);const a=document.createElement("a");a.className="qrow"+(o.cls?" "+o.cls:"");a.href=URL_.q(id);
 a.innerHTML=`<span class="qr-sp"></span><span class="qr-n" style="color:${SCOL(q)}">${q.fact?"✓":q.now+"%"}</span><span class="qr-t"><span class="qr-st" style="color:${SCOL(q)}">${STATWORD(q)}</span><b>${q.title}</b><span class="qr-m">${g.place} · ${GS(g.story).name}${o.extra||""}</span></span>`;
 miniSpark($(".qr-sp",a),q);return a;}
function chips(host,items){host.innerHTML=items.map(([href,label,cls])=>`<a class="chip ${cls||""}" href="${href}">${label}</a>`).join("");}
/* stamp: hand-inked rubber stamp */
function stampSVG(host,word,col,rot=-6,w=210){const s=svgBox(host,w,74);const g=el("g",{transform:`rotate(${rot} ${w/2} 37)`},s);
 shape(g,RECT(8,10,w-16,54),{stroke:col,sw:3.2,amp:1.4,step:26});shape(g,RECT(15,17,w-30,40),{stroke:col,sw:1.3,amp:1,step:30});
 const t=NUM(g,w/2,49,word,26,col,{"text-anchor":"middle","letter-spacing":".08em","font-weight":700});
 for(let i=0;i<26;i++){const r=rng(i*13+w);el("circle",{cx:10+r()*(w-20),cy:12+r()*50,r:.6+r()*1.6,fill:"#fff"},g);}return s;}
/* ad slot (home and theme pages only) */
function adSlot(host,shape_="wide"){host.className="ad ad-"+shape_;host.innerHTML=`<div class="adl">Ad · example slot</div><div class="adb">Ads never appear on a question page or next to a verdict. No one can sponsor a question.</div>`;}
/* the knowledge graph of one theme, drawn as a little doodle constellation */
function miniGraph(host,tid,W=640,H=460){const s=svgBox(host,W,H,"mg");const cx=W*.5,cy=H*.5;const st=storiesOfTheme(tid);const T=GT(tid);
 const lines=el("g",{},s),nodes=el("g",{},s);const n=st.length;
 st.forEach((S_,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/n+(n===1?.6:n===2?-.75:0);const k=n<=2?.2:.27;const x=cx+Math.cos(a)*W*k,y=cy+Math.sin(a)*H*.3;
  rp(lines,[[cx,cy],[x,y]],{amp:.8},{stroke:C.grey2,"stroke-width":1.8});
  const qs=qsOfStory(S_.id);qs.forEach((qid,j)=>{const b=a+(j-(qs.length-1)/2)*.5;const rr=qs.length>2?135:112;let qx=x+Math.cos(b)*rr,qy=y+Math.sin(b)*rr*.72;qx=Math.max(22,Math.min(W-22,qx));qy=Math.max(22,Math.min(H-22,qy));const q=qById(qid);
   rp(lines,[[x,y],[qx,qy]],{amp:.6},{stroke:C.grey3,"stroke-width":1.4});
   const lk=el("a",{href:URL_.q(qid)},nodes);const c=SCOL(q);shape(lk,CIRC(qx,qy,19,10),{fill:"#fff",stroke:c,sw:2.2,amp:.5});
   NUM(lk,qx,qy+6,q.fact?"✓":q.now+"%",14,c,{"text-anchor":"middle"});el("title",{},lk).textContent=q.title;});
  const lk=el("a",{href:S_.page},nodes);const lab=S_.name;const w=Math.min(250,lab.length*7.3+26);
  shape(lk,RECT(x-w/2,y-19,w,38),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:1.8,amp:.8,step:30});
  halo(txt(lk,x,y+5,lab,{"text-anchor":"middle","font-size":13,"font-weight":600}),"#fff",4);});
 const hub=el("a",{href:T.page},nodes);shape(hub,CIRC(cx,cy,62,14),{fill:"#E8EEFC",hatch:"hB",stroke:C.blue,sw:2.6,amp:1.4});
 halo(NUM(hub,cx,cy+8,T.name.split(" ")[0].toUpperCase(),T.name.length>9?18:22,C.blue,{"text-anchor":"middle","letter-spacing":".04em"}),"#fff",5);
 [$$("path",lines),$$("a",nodes)].forEach((L,k)=>L.forEach((e,i)=>k?pop(e,300+i*60,420):drawOn(e,600,i*40)));
 return s;}
/* one shared cause in the middle, every question it touches around it, each tied to its story */
function causeGraph(host,cid,W=640,H=420){const s=svgBox(host,W,H,"cg");const c=GC(cid);const cx=W/2,cy=H/2;const qs=qsOfCause(cid);const lines=el("g",{},s),nodes=el("g",{},s);
 qs.forEach((qid,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/qs.length+(qs.length===2?.5:0);const x=cx+Math.cos(a)*W*.3,y=cy+Math.sin(a)*H*.26;const q=qById(qid),S_=GS(GQ(qid).story);
  rp(lines,[[cx,cy],[x,y]],{amp:.7},{stroke:C.gold,"stroke-width":1.8,"stroke-dasharray":"6 5"});
  const sx=x,sy=y+(y>=cy-1?66:-66);rp(lines,[[x,y],[sx,sy]],{amp:.5},{stroke:C.grey2,"stroke-width":1.4});
  const sl=el("a",{href:S_.page},nodes);const w=Math.min(210,S_.name.length*6.6+20);shape(sl,RECT(Math.max(4,Math.min(W-w-4,sx-w/2)),sy-15,w,30),{fill:"#fff",hatch:"hK",stroke:C.ink,sw:1.5,amp:.6,step:30});halo(txt(sl,Math.max(4+w/2,Math.min(W-w/2-4,sx)),sy+5,S_.name,{"text-anchor":"middle","font-size":12,"font-weight":600}),"#fff",3);
  const ql=el("a",{href:URL_.q(qid)},nodes);const col=SCOL(q);shape(ql,CIRC(x,y,22,10),{fill:"#fff",stroke:col,sw:2.2,amp:.5});NUM(ql,x,y+6,q.fact?"✓":q.now+"%",15,col,{"text-anchor":"middle"});el("title",{},ql).textContent=q.title;});
 const w=c.name.length*9+50;const g=el("g",{},nodes);shape(g,[[cx-w/2,cy],[cx-w/2+18,cy-26],[cx+w/2-18,cy-26],[cx+w/2,cy],[cx+w/2-18,cy+26],[cx-w/2+18,cy+26]],{fill:"#FFF6E8",stroke:C.gold,sw:2.2,dash:"7 5",amp:.8});
 halo(NUM(g,cx,cy+7,c.name.toUpperCase(),19,"#7A4A00",{"text-anchor":"middle","letter-spacing":".04em"}),"#FFF6E8",3);
 $$("path",lines).forEach((e,i)=>drawOn(e,600,i*60));$$("a",nodes).forEach((e,i)=>pop(e,300+i*60));return s;}
